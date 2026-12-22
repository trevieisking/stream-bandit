# Private upload card controls

Details, Watchlist, Like and Favourite reuse the connected private routes and per-account data. The exact saved upload remains a private draft and is excluded from public listings and published queues. Reversible removal disables these paths. Existing published saves kept. Three endpoint test groups; four route checks and 18 unaffected routes compared.

```text
--- a/saves.mjs
+++ b/saves.mjs
@@ -38,8 +38,16 @@
   try{
    const first=await verify();if(first.status!==200)return reply(first.status,{ok:false});
    const ids=read?body.movieIds:[body.movieId];
-   const movies=await get('sb_movies',{select:'id',status:'eq.published',id:'in.('+ids.join(',')+')',limit:String(ids.length+1)});
-   if(movies.length!==ids.length||new Set(movies.map(m=>m.id)).size!==ids.length||movies.some(m=>!ids.includes(m.id)))return reply(404,{ok:false});
+   const movieFilter={id:'in.('+ids.join(',')+')',limit:String(ids.length+1)};
+   const eligible=async()=>{
+    const publicRows=await get('sb_movies',{...movieFilter,select:'id',status:'eq.published'});
+    if(publicRows.length>ids.length||publicRows.some(m=>!ids.includes(m.id)))return false;
+    const missing=ids.filter(id=>!publicRows.some(m=>m.id===id));
+    if(!missing.length)return new Set(publicRows.map(m=>m.id)).size===ids.length;
+    const privateRows=await get('sb_movies',{select:'id,owner_id,status,source_type,tags,video_url,mux_playback_url',id:'in.('+missing.join(',')+')',limit:String(missing.length+1),owner_id:'eq.'+first.uid,status:'eq.draft',source_type:'eq.mux',tags:'cs.{__sb_v11_owner_upload_v1}'});
+    return privateRows.length===missing.length&&new Set(privateRows.map(m=>m.id)).size===missing.length&&privateRows.every(m=>missing.includes(m.id)&&m.owner_id===first.uid&&m.status==='draft'&&m.source_type==='mux'&&Array.isArray(m.tags)&&m.tags.includes('__sb_v11_owner_upload_v1')&&!m.tags.includes('__sb_v11_private_removed_v1')&&m.video_url===m.mux_playback_url&&/^https:\/\/stream\.mux\.com\/[\w-]{5,128}\.m3u8$/.test(m.video_url??''));
+   };
+   if(!await eligible())return reply(404,{ok:false});
    const readStates=async()=>Object.fromEntries(await Promise.all(Object.entries(TABLES).map(async([k,t])=>{
     const rows=await get(t,{select:'movie_id',user_id:'eq.'+first.uid,movie_id:'in.('+ids.join(',')+')',limit:String(ids.length+1)});
     if(rows.length>ids.length||rows.some(x=>!ids.includes(x.movie_id)))throw Error('scope');
@@ -47,6 +55,7 @@
    })));
    if(set){
     const check=await verify();if(check.status!==200||check.uid!==first.uid)return reply(check.status===200?403:check.status,{ok:false});
+    if(!await eligible())return reply(404,{ok:false});
     const table=TABLES[body.kind];
     attempted=true;
     // Desired state, not a toggle: repeating the same request cannot invert the result.
@@ -58,6 +67,7 @@
    const saved=await readStates();
    const final=await verify();
    if(final.status!==200||final.uid!==first.uid)return reply(final.status===200?403:final.status,{ok:false,...(attempted?{refresh:true}:{})});
+   if(!await eligible())return reply(404,{ok:false,...(attempted?{refresh:true}:{})});
    if(set&&saved[body.kind].includes(body.movieId)!==body.selected)throw Error('confirmation');
    return reply(200,{ok:true,saved});
   }catch{return reply(503,{ok:false,...(attempted?{refresh:true}:{})});}
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {Script} from 'node:vm';
const root='../site/.sites-checkout/dist/server/',cp='account-script.mjs',bp='owner-upload-browse.mjs';
const {accountScript:A,browseScript:B}=await import(root+cp);
const {uploadBrowseScript:M}=await import(root+bp);
const oldHelper=readFileSync('private-cards.js','utf8');
const helper=oldHelper
.replace("function makePrivateCard(m,onEdit=null,full=false)","function makePrivateCard(m,chips=null,from='library')")
.replace("editor=url('media-library',{edit:m.id});","details=url('details',{id:m.id,source:'owner-upload',from});")
.replace("h.append(el(m.title,'',player));","h.append(el(m.title,'',details));")
.replace(/  const edit=onEdit[\s\S]*?  body.append\(h,meta,controls\);/,String.raw`  actions.append(el('Details','button',details),el('Play','button primary',player));controls.append(actions);
  if(chips)controls.append(chips(m));
  const privateNote=make('span','Private upload','tag');privateNote.style.cssText='position:absolute;top:.5rem;left:.5rem';
  poster.removeAttribute('aria-hidden');poster.append(privateNote);poster.style.position='relative';
  body.append(h,meta,controls);`);
assert(helper.includes("actions.append(el('Details'")&&!helper.includes('onEdit'));
const once=(s,from,to)=>{assert.equal(s.split(from).length,2,from.slice(0,150));return s.replace(from,()=>to);};
let lib=once(A,oldHelper,helper);
const install=String.raw`
 function privateChips(m){
  const saves=make('div','','saves');
  for(const [k,label] of saveKinds){
   const selected=!!m.saved?.[k],b=button(label,'save',()=>void changeSave(m,k));
   cardSaveLabel(b,label,selected);b.disabled=!m.saved||saving;b.setAttribute('aria-pressed',String(selected));saves.append(b);
  }
  return saves;
 }
`;
lib=once(lib," function cardMetadata(m){",install+" function cardMetadata(m){");
lib=lib.replaceAll("makePrivateCard(m,null,true)","makePrivateCard(m,privateChips,'library')");
lib=once(lib,"privateItems=privateCardRows(d.items);",String.raw`{
    const rows=privateCardRows(d.items),ids=rows.map(m=>m.id);
    if(ids.length){
     try{const sr=await saveCall({action:'read',movieIds:ids},access,timeout(10000));if(sr.ok){const sv=parseSaved(await sr.json(),ids);for(const m of rows)setMovieState(m,sv);}}catch{}
    }
    if(current===generation&&access===token&&!document.hidden)privateItems=rows;
   }`);
const privateFetcher=String.raw`
 async function privateOwnerCall(body,session,signal){
  if(!session)throw Error('session');
  return fetch(project+'/functions/v1/sb-v11-owner-upload',{method:'POST',headers:{apikey:key,authorization:'Bearer '+session.token,'content-type':'application/json'},body:JSON.stringify(body),credentials:'omit',cache:'no-store',redirect:'error',signal});
 }
 async function privateSavedStates(items,session){
  if(!items.length)return {};const ids=items.map(m=>m.id);
  try{const r=await saveCall({action:'read',movieIds:ids},session.token,AbortSignal.timeout(10000));if(!r.ok)return {};const st=parseSaved(await r.json(),ids);for(const m of items)setMovieState(m,st);return st;}catch{return {};}
 }
 async function paintPrivateDetails(session,gen){
  const params=new URLSearchParams(location.search),id=params.get('id'),back=['saved','media-library'].includes(params.get('from'))?params.get('from'):'library';
  if(!uuid.test(id??'')){showMessage('Private title unavailable.');return;}
  const still=()=>gen===generation&&!document.hidden&&readSession()?.token===session.token;
  try{
   const r=await privateOwnerCall({action:'read-private',id},session,AbortSignal.any([controller.signal,AbortSignal.timeout(10000)]));
   if(!still())return;if(!r.ok)throw Error('private');
   const m=(await r.json()).item;
   if(!still())return;if(!m||m.id!==id||m.state!=='saved')throw Error('private');
   const item=privateCardRows([m])[0];if(!item)throw Error('private');
   await privateSavedStates([item],session);if(!still())return;
   const text=panel(make('h3','About this video'),make('p',item.description||'No description yet.','muted'),cardMetadata({...item,runtime:item.duration>0?Math.floor(item.duration/60)+' min':''}));
   for(const [label,value] of [['Director',m.director],['Cast',m.cast],['Genres',item.genres.join(', ')]])if(value)text.append(make('h3',label),make('p',value,'muted'));
   const media=make('div','','poster');if(item.cover){const img=make('img');img.src=item.cover;img.alt='Cover for '+item.title;media.append(img);}
   const controls=row(link('Play',page('player',{id,source:'owner-upload',play:'1'}),'button primary'),link('Edit details or cover',page('media-library',{edit:id})));
   root.replaceChildren(link('Back to '+(back==='saved'?'Saved':back==='media-library'?'Media Library':'Library'),page(back)),intro('Watch / Details',item.title,'Private upload · owner access'),media,text,controls,stateChips(item,null,true));
  }catch{if(still())showMessage('This private upload is unavailable. Open Library to return.');}
 }
 async function attachPrivateSaved(data,session,gen){
  try{const r=await privateOwnerCall({action:'list-private-cards'},session,AbortSignal.timeout(6500));if(!r.ok)return;
   const rows=privateCardRows((await r.json()).items).filter(m=>!data.movies.some(x=>x.id===m.id));
   const states=await privateSavedStates(rows,session);if(gen!==generation||document.hidden||readSession()?.token!==session.token)return;
   data.privateItems=rows;data.saved=Object.fromEntries(saveKinds.map(([k])=>[k,[...new Set([...(data.saved[k]||[]),...(states[k]||[])])]]));
  }catch{}
 }
`;
let browse=once(B," function readSession(){",helper+privateFetcher+" function readSession(){");
browse=once(browse,"out.replaceChildren(cards(list.filter(m=>s[tab].includes(m.id)),s));",String.raw`const grid=cards(list.filter(m=>s[tab].includes(m.id)),s),privateMatches=(data.privateItems||[]).filter(m=>s[tab].includes(m.id));if(privateMatches.length&&!list.some(m=>s[tab].includes(m.id)))grid.replaceChildren();for(const m of privateMatches)grid.append(makePrivateCard(m,v=>stateChips(v,null,true),'saved'));out.replaceChildren(grid);`);
browse=once(browse,"  if(scope==='queue'&&queueSource==='library'", "  if(scope==='details'&&new URLSearchParams(location.search).get('source')==='owner-upload'){await paintPrivateDetails(session,gen);return;}\n  if(scope==='queue'&&queueSource==='library'");
browse=once(browse,"   painters[scope](data);","   if(scope==='saved')await attachPrivateSaved(data,session,gen);if(gen!==generation||document.hidden)return;\n   painters[scope](data);");
let media=once(M,oldHelper,helper);
media=once(media,"const d=await call({action:'list-private-cards'});","const d=await call({action:'list-private-cards'});");
media=once(media,"if(onPrivate)onPrivate(d.items,id=>void run(()=>manage(id)));",String.raw`if(onPrivate){const rows=privateCardRows(d.items),ids=rows.map(m=>m.id);if(ids.length){
     try{const sr=await saveCall({action:'read',movieIds:ids},session.token,AbortSignal.timeout(10000));if(sr.ok){const st=parseSaved(await sr.json(),ids);for(const m of rows)setMovieState(m,st);}}catch{}
    }if(active())onPrivate(rows);}`);
media=once(media,"makePrivateCard(m,edit)","makePrivateCard(m,v=>stateChips(v,null,true),'media-library')");
media=once(media,"owned=privateCardRows(results);edit=handler;","owned=results;edit=handler;");
for(const s of [lib,browse,media])new Script(s);
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
let bundle=readFileSync(root+cp,'utf8');
for(const [key,s] of [['account',lib],['browse',browse]]){
 bundle=bundle.replace(new RegExp('^export const '+key+'Hash=.*;$','m'),()=> 'export const '+key+'Hash='+JSON.stringify(hash(s))+';');
 bundle=bundle.replace(new RegExp('^export const '+key+'Script=.*;$','m'),()=> 'export const '+key+'Script='+JSON.stringify(s)+';');
}
writeFileSync(root+cp,bundle);
writeFileSync(root+bp,'export const uploadBrowseScript='+JSON.stringify(media)+';\nexport const uploadBrowseHash='+JSON.stringify(hash(media))+';\n');

```
