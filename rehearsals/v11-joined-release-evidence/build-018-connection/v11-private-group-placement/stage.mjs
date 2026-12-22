import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {writeFileSync} from 'node:fs';import {join} from 'node:path';import {pathToFileURL} from 'node:url';
import {createPlacementClient,placementField,savePlacementAfterVideo,showPrivateGroup} from './client.mjs';
// Pass a fresh archived candidate, never the live checkout.
const server=process.argv[2];
assert(server&&!server.includes('.sites-checkout'));
const sha=x=>"'sha256-"+createHash('sha256').update(x).digest('base64')+"'";
const path=(x)=>join(server,x);
const load=x=>import(pathToFileURL(path(x)).href);
const swap=(s,a,b)=>{assert.equal(s.split(a).length,2,a);return s.replace(a,()=>b);};
const helper=[createPlacementClient,placementField,savePlacementAfterVideo].map(x=>x.toString()).join('\n');
const anchor=" const uuid="; // inject declarations before existing function definitions, using assembled scripts instead of imports.
const prefix="(()=>{";
let {uploadBrowseScript:u}=await load('owner-upload-browse.mjs');
function addHelpers(script,which){const start=script.indexOf(prefix);assert(start>=0);const strict=script.indexOf("'use strict';",start);return strict>=0?script.slice(0,strict+13)+'\n'+which+'\n'+script.slice(strict+13):script.slice(0,start+prefix.length)+'\n'+which+'\n'+script.slice(start+prefix.length);}
u=addHelpers(u,helper);
u=swap(u,"  const call=async body=>{","  const placementClient=createPlacementClient({project,key,readSession,active}),uploadPlacement=placementField({client:placementClient,make});\n  const call=async body=>{");
u=swap(u,"   let coverChoice='keep',coverVersion=0;","   const editPlacement=placementField({movieId:id,client:placementClient,make});void editPlacement.fill();\n   let coverChoice='keep',coverVersion=0;");
u=swap(u,"    editor.close();\n    const r=await call({action:'edit-private'","    const destination=editPlacement.selected();editor.close();\n    const r=await call({action:'edit-private'");
u=swap(u,"    await list();showResult(r.item);report('Private details saved. Nothing was published.');","    const placement=await savePlacementAfterVideo({saved:r,changes:destination,client:placementClient});\n    await list();showResult(r.item);showPlacement(placement,'Private details saved.');");
u=swap(u,"showEditor('Edit private upload',[grid,row(clearCover,saveChange),remove]);","showEditor('Edit private upload',[grid,editPlacement.label,row(clearCover,saveChange),remove]);");
u=swap(u,"  const showEditor=(title,parts)=>{","  const showPlacement=(p,base)=>report(base+(p==='saved'?' Private destinations saved. Nothing was published.':p==='unconfirmed'?' Destination changes were not confirmed. Reopen Edit to check or retry.':' Nothing was published.'));\n  const showEditor=(title,parts)=>{");
u=swap(u,"   dialog.close();\n   const d=await call({action:'save-details'","   const destination=uploadPlacement.selected();dialog.close();\n   const d=await call({action:'save-details'");
u=swap(u,"selected.state='saved';report('Saved to your private Library. Your video has not been publicly published.');drawSelected();await list();showResult(d.item);clearRich();detailsFor=null;","selected.state='saved';const placement=await savePlacementAfterVideo({saved:d,changes:destination,client:placementClient});drawSelected();await list();showResult(d.item);showPlacement(placement,'Saved to your private Library.');uploadPlacement.reset();clearRich();detailsFor=null;");
u=swap(u,"   if(!dialog.open)dialog.showModal();(isReview?title:file).focus();","   void uploadPlacement.fill();if(!dialog.open)dialog.showModal();(isReview?title:file).focus();");
u=swap(u,"uploadBody.append(uploadFields,confirmation,uploadControls,saveControls);","uploadBody.append(uploadFields,uploadPlacement.label,confirmation,uploadControls,saveControls);");
u=swap(u,"   if(detailsFor!==id)clearRich();","   if(detailsFor!==id){clearRich();uploadPlacement.reset();}");
new Function(u);
writeFileSync(path('owner-upload-browse.mjs'),'export const uploadBrowseScript='+JSON.stringify(u)+';\nexport const uploadBrowseHash='+JSON.stringify(sha(u))+';\n');


const groupHelper=[createPlacementClient,showPrivateGroup].map(fn=>fn.toString()).join('\n');
function putPrivate(script,kind){
 const my=kind==='my-channel';
 const anchor=my?"count,out));draw();":"main.append(hero,tracks);paint();";
 const current=my?'null':'chosen.id',parent=my?'root':'main';
 return swap(addHelpers(script,groupHelper),anchor,anchor+
  `\n ${my?'':'if(chosen.own'+(kind==='playlists'?'&&chosen.public===false':'')+')'}{
   const gen=generation,session=readSession(),target=make('section','','panel');
   target.hidden=true;${parent}.append(target);
   const active=()=>!document.hidden&&generation===gen&&target.isConnected&&readSession()?.token===session?.token;
   const client=createPlacementClient({project,key,readSession,active});
   void showPrivateGroup({client,kind:'${kind}',id:${current},active,make,link,page,target});
  }`);
}
for(const [file,entries] of [['group-focus.mjs',[['playlistFocus','playlistFocusHash','playlists'],['channelsFocus','channelsFocusHash','channels']]],['collections-polish.mjs',[['collectionsScript','collectionsHash','collections']]],['full-my-channel.mjs',[['channelScript','channelHash','my-channel']]]]){
 const data={...await load(file)};
 for(const [script,hash,kind] of entries){data[script]=putPrivate(data[script],kind);new Function(data[script]);data[hash]=sha(data[script]);}
 writeFileSync(path(file),Object.entries(data).map(([key,value])=>'export const '+key+'='+JSON.stringify(value)+';').join('\n')+'\n');
}
