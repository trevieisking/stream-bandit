import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {writeFileSync} from 'node:fs';import {join} from 'node:path';import {pathToFileURL} from 'node:url';
import {createPrivatePlaylistClient,playlistField,addAfterVideoSave} from './client.mjs';
// Pass a fresh archived candidate, never the live checkout.
const server=process.argv[2];
assert(server&&!server.includes('.sites-checkout'));
const sha=x=>"'sha256-"+createHash('sha256').update(x).digest('base64')+"'";
const path=(x)=>join(server,x);
const load=x=>import(pathToFileURL(path(x)).href);
const swap=(s,a,b)=>{assert.equal(s.split(a).length,2,a);return s.replace(a,()=>b);};
const helper=[createPrivatePlaylistClient,playlistField,addAfterVideoSave].map(x=>x.toString()).join('\n');
const anchor=" const uuid="; // inject declarations before existing function definitions, using assembled scripts instead of imports.
const prefix="(()=>{";
let {uploadBrowseScript:u}=await load('owner-upload-browse.mjs');
function addHelpers(script,which){const start=script.indexOf(prefix);assert(start>=0);const strict=script.indexOf("'use strict';",start);return strict>=0?script.slice(0,strict+13)+'\n'+which+'\n'+script.slice(strict+13):script.slice(0,start+prefix.length)+'\n'+which+'\n'+script.slice(start+prefix.length);}
u=addHelpers(u,helper);
u=swap(u,"  const call=async body=>{","  const placementClient=createPrivatePlaylistClient({project,key,readSession,active}),uploadPlacement=playlistField({client:placementClient,make});\n  const call=async body=>{");
u=swap(u,"   let coverChoice='keep',coverVersion=0;","   const editPlacement=playlistField({movieId:id,client:placementClient,make});void editPlacement.fill();\n   let coverChoice='keep',coverVersion=0;");
u=swap(u,"    editor.close();\n    const r=await call({action:'edit-private'","    const destination=editPlacement.selected();editor.close();\n    const r=await call({action:'edit-private'");
u=swap(u,"    await list();showResult(r.item);report('Private details saved. Nothing was published.');","    const placement=await addAfterVideoSave({saved:r,selected:destination,client:placementClient});\n    await list();showResult(r.item);showPlacement(placement,'Private details saved.');");
u=swap(u,"showEditor('Edit private upload',[grid,row(clearCover,saveChange),remove]);","showEditor('Edit private upload',[grid,editPlacement.label,row(clearCover,saveChange),remove]);");
u=swap(u,"  const showEditor=(title,parts)=>{","  const showPlacement=(p,base)=>{if(p.placement==='added'){report(base+' Added to '+p.name+' privately.');result.append(link('Open private playlist',page('playlists',{id:p.playlistId}),'button'));}else report(base+(p.placement==='unconfirmed'?' Playlist addition was not confirmed. Reopen Edit to check or retry.':' Nothing was published.'));};\n  const showEditor=(title,parts)=>{");
u=swap(u,"   dialog.close();\n   const d=await call({action:'save-details'","   const destination=uploadPlacement.selected();dialog.close();\n   const d=await call({action:'save-details'");
u=swap(u,"selected.state='saved';report('Saved to your private Library. Your video has not been publicly published.');drawSelected();await list();showResult(d.item);clearRich();detailsFor=null;","selected.state='saved';const placement=await addAfterVideoSave({saved:d,selected:destination,client:placementClient});drawSelected();await list();showResult(d.item);showPlacement(placement,'Saved to your private Library.');clearRich();detailsFor=null;");
u=swap(u,"   if(!dialog.open)dialog.showModal();(isReview?title:file).focus();","   void uploadPlacement.fill();if(!dialog.open)dialog.showModal();(isReview?title:file).focus();");
u=swap(u,"uploadBody.append(uploadFields,confirmation,uploadControls,saveControls);","uploadBody.append(uploadFields,uploadPlacement.label,confirmation,uploadControls,saveControls);");
new Function(u);
writeFileSync(path('owner-upload-browse.mjs'),'export const uploadBrowseScript='+JSON.stringify(u)+';\nexport const uploadBrowseHash='+JSON.stringify(sha(u))+';\n');

let {playlistFocus:q,playlistFocusHash:oldHash,channelsFocus,channelsFocusHash}=await load('group-focus.mjs');
q=addHelpers(q,createPrivatePlaylistClient.toString());
q=swap(q,"   detail.append(groupTitleFilter(g,kind,byId,current.get('id')===g.id?insideFilter(current):''));",`   detail.append(groupTitleFilter(g,kind,byId,current.get('id')===g.id?insideFilter(current):''));
   if(!isChannel&&g.own&&g.public===false){
    const currentGeneration=generation,session=readSession(),target=make('section','','sidefield');
    target.hidden=true;detail.append(target);
    const active=()=>!document.hidden&&generation===currentGeneration&&chosen===g.id&&target.isConnected&&readSession()?.token===session?.token;
    const client=createPrivatePlaylistClient({project,key,readSession,active});
    void client.items(g.id).then(data=>{if(!active()||!data?.items.length)return;
     const list=make('ol');for(const item of data.items){const li=make('li');li.append(make('span',item.title+' '),link('Play',page('player',{id:item.id,source:'owner-upload',play:'1'}),'button'));list.append(li);}
     target.append(make('h3','Private uploads'),make('p','Visible only to you. These videos play separately from Play All.','muted small'),list);target.hidden=false;
    }).catch(()=>{});
   }`);
new Function(q);
writeFileSync(path('group-focus.mjs'),'export const playlistFocus='+JSON.stringify(q)+';\nexport const playlistFocusHash='+JSON.stringify(sha(q))+';\nexport const channelsFocus='+JSON.stringify(channelsFocus)+';\nexport const channelsFocusHash='+JSON.stringify(channelsFocusHash)+';\n');
