# Snapshot 218: upload audience

Private default; public after approved publication is an intent only. Existing Mux signing, draft status, ownership, release guard and playback entitlement are unchanged. Neither choice publishes. Existing draft and published rows untouched. Real writes using a signed-in account are not independently tested.

## Migration 20261224193325

```sql
-- Nullable for every legacy row. This is private creator intent, never effective access.
alter table public.sb_movies add column v11_visibility_intent text;
alter table public.sb_movies add constraint sb_movies_v11_visibility_intent_check
check (v11_visibility_intent is null or v11_visibility_intent in ('private','public'));
comment on column public.sb_movies.v11_visibility_intent is 'V11 requested audience; pending/draft uploads remain private and Mux signed. Not a publication or entitlement flag.';

```

## Edge v5 to v6 exact source patch

```diff
--- owner-upload-original.mjs	2026-12-24 19:30:14.553949910 +0000
+++ owner-upload.mjs	2026-12-24 19:30:45.768551044 +0000
@@ -29,7 +29,7 @@
 const reply=(status,body,allow=true)=>Response.json(body,{status,headers:{...common,...(allow?cors:{})}});
 const reject=(status,stage)=>reply(status,{ok:false,stage});
 const marker=id=>'stream-bandit-v11-owner-upload:'+id;
-const fields='id,owner_id,title,description,year,genres,tags,status,source_type,video_url,mux_playback_url,duration_seconds';
+const fields='id,owner_id,title,description,year,genres,tags,status,source_type,video_url,mux_playback_url,duration_seconds,v11_visibility_intent';
 const ownRow=(r,id,uid)=>r&&r.id===id&&r.owner_id===uid&&r.source_type==='mux'&&Array.isArray(r.tags)&&r.tags.includes(MARK)&&['pending','draft'].includes(r.status);
 const validTitle=v=>typeof v==='string'&&v===v.trim()&&v.length>0&&v.length<=120&&!/[\x00-\x1f\x7f]/.test(v);
 const validUploadId=v=>typeof v==='string'&&ID.test(v);
@@ -59,6 +59,9 @@
  if(!validTitle(b.title)||typeof b.description!=='string'||b.description.length>3000||typeof b.year!=='string'||!/^\d{0,4}$/.test(b.year)||!Array.isArray(b.genres)||b.genres.length>12||!b.genres.every(g=>typeof g==='string'&&g===g.trim()&&g.length>0&&g.length<=60&&!/[\x00-\x1f\x7f]/.test(g)))return null;
  return {title:b.title,description:b.description,year:b.year,genres:[...new Set(b.genres)]};
 }
+const visibilityIntent=b=>!Object.hasOwn(b,'visibilityIntent')||['private','public'].includes(b.visibilityIntent);
+const visibilityFields=(b,keys)=>visibilityIntent(b)&&sameFields(b,keys+(Object.hasOwn(b,'visibilityIntent')?',visibilityIntent':''));
+const requestedAudience=m=>m.v11_visibility_intent==='public'?'public':'private';
 function sameFields(b,keys){return Object.keys(b).sort().join(',')===keys.split(',').sort().join(',');}
 function validFile(b){return typeof b.fingerprint==='string'&&DIGEST.test(b.fingerprint)&&Number.isSafeInteger(b.size)&&b.size>0&&b.size<=maxBytes;}
 function scopeSettings(upload,id){
@@ -92,11 +95,11 @@
   if(!(simple||byId||fileAction||saving||manage))return reject(400,'request');
   if(simple&&!sameFields(b,'action')||byId&&(!UUID.test(b.id??'')||!sameFields(b,a==='status'&&Object.hasOwn(b,'uploadId')?'action,id,uploadId':'action,id'))||
    a==='status'&&Object.hasOwn(b,'uploadId')&&!validUploadId(b.uploadId)||
-   fileAction&&(!validFile(b)||!sameFields(b,a==='create'?'action,fingerprint,size,title,description,year,genres,rights,consent':'action,fingerprint,size')||a==='create'&&(!metadata(b)||b.rights!==true||b.consent!==true))||
-   saving&&(!UUID.test(b.id??'')||!validUploadId(b.uploadId)||!sameFields(b,a==='save-details'?'action,id,uploadId,title,description,year,genres,director,cast,ageRating,cover':'action,id,uploadId,title,description,year,genres')||!metadata(b)||a==='save-details'&&(!detailText(b.director,160)||!detailText(b.cast,2400)||!detailText(b.ageRating,32)||!cover(b.cover))))return reject(400,'request');
+   fileAction&&(!validFile(b)||!(a==='create'?visibilityFields(b,'action,fingerprint,size,title,description,year,genres,rights,consent'):sameFields(b,'action,fingerprint,size'))||a==='create'&&(!metadata(b)||b.rights!==true||b.consent!==true))||
+   saving&&(!UUID.test(b.id??'')||!validUploadId(b.uploadId)||!visibilityFields(b,a==='save-details'?'action,id,uploadId,title,description,year,genres,director,cast,ageRating,cover':'action,id,uploadId,title,description,year,genres')||!metadata(b)||a==='save-details'&&(!detailText(b.director,160)||!detailText(b.cast,2400)||!detailText(b.ageRating,32)||!cover(b.cover))))return reject(400,'request');
   if(manage&&(!UUID.test(b.id??'')||
     (a==='read-private'?!sameFields(b,'action,id'):!revision(b.revision))||
-    (a==='edit-private'?(!sameFields(b,'action,id,revision,title,description,year,genres,director,cast,ageRating,cover')||!metadata(b)||!detailText(b.director,160)||!detailText(b.cast,2400)||!detailText(b.ageRating,32)||!(b.cover==='keep'||cover(b.cover))):a!=='read-private'&&!sameFields(b,'action,id,revision'))))return reject(400,'request');
+    (a==='edit-private'?(!visibilityFields(b,'action,id,revision,title,description,year,genres,director,cast,ageRating,cover')||!metadata(b)||!detailText(b.director,160)||!detailText(b.cast,2400)||!detailText(b.ageRating,32)||!(b.cover==='keep'||cover(b.cover))):a!=='read-private'&&!sameFields(b,'action,id,revision'))))return reject(400,'request');
   const headers={apikey:anonKey,authorization:auth,accept:'application/json','cache-control':'no-store'};
   const get=(url,options={})=>fetcher(url,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000),...options});
   const sb=(path,options={})=>get(PROJECT+path,{headers,...options});
@@ -115,7 +118,7 @@
    const r=await sb('/rest/v1/sb_movies?'+new URLSearchParams({select:editor?fields+','+editorFields:fields,id:'eq.'+id,owner_id:'eq.'+uid,limit:'2'}));if(!r.ok)throw Error('row');const rows=await r.json();
    return Array.isArray(rows)&&rows.length===1&&ownRow(rows[0],id,uid)?rows[0]:null;
   };
-  const summary=m=>({id:m.id,title:m.title,description:m.description??'',year:m.year??'',genres:Array.isArray(m.genres)?m.genres:[],state:removed(m)?'removed':m.status==='draft'?'saved':'pending',duration:m.status==='draft'?Number(m.duration_seconds):0});
+  const summary=m=>({id:m.id,title:m.title,description:m.description??'',year:m.year??'',genres:Array.isArray(m.genres)?m.genres:[],visibilityIntent:requestedAudience(m),state:removed(m)?'removed':m.status==='draft'?'saved':'pending',duration:m.status==='draft'?Number(m.duration_seconds):0});
   let stage='authorization',uid;
   const recheck=async()=>{const x=await verify();return x.status===200&&x.uid===uid?200:x.status===200?403:x.status;};
   async function production(){
@@ -179,7 +182,7 @@
     if(a==='read-private')return reply(200,{ok:true,item:details(row)});
     if(row.updated_at!==b.revision)return reject(409,'draft-changed');
     if((a==='restore-private')!==removed(row))return reject(409,'draft-changed');
-    const patch=a==='edit-private'?{...metadata(b),director:b.director,cast_text:b.cast,age_rating:b.ageRating,...(b.cover==='keep'?{}:{thumbnail_url:b.cover})}:{tags:a==='remove-private'?[...row.tags,REMOVED]:row.tags.filter(t=>t!==REMOVED)};
+    const patch=a==='edit-private'?{...metadata(b),...(Object.hasOwn(b,'visibilityIntent')?{v11_visibility_intent:b.visibilityIntent}:{}),director:b.director,cast_text:b.cast,age_rating:b.ageRating,...(b.cover==='keep'?{}:{thumbnail_url:b.cover})}:{tags:a==='remove-private'?[...row.tags,REMOVED]:row.tags.filter(t=>t!==REMOVED)};
     patch.updated_at=new Date(Math.max(clock(),Date.parse(row.updated_at)+1)).toISOString();
     const q=new URLSearchParams({id:'eq.'+b.id,owner_id:'eq.'+uid,status:'eq.draft',source_type:'eq.mux',tags:'cs.{'+MARK+'}',updated_at:'eq.'+row.updated_at,select:fields+','+editorFields});
     const changed=await sb('/rest/v1/sb_movies?'+q,{method:'PATCH',headers:{...headers,'content-type':'application/json',prefer:'return=representation'},body:JSON.stringify(patch)});
@@ -194,7 +197,7 @@
    if(a==='create'){
     if(m)return reply(409,{ok:false,stage:'already-reserved',id,state:m.status==='draft'?'saved':'pending'});
     const check=await recheck();if(check!==200)return reject(check,'authorization');
-    const row={id,owner_id:uid,...metadata(b),tags:[MARK],source_type:'mux',status:'pending',video_url:null,mux_playback_url:null,duration_seconds:0};
+    const row={id,owner_id:uid,...metadata(b),v11_visibility_intent:b.visibilityIntent??'private',tags:[MARK],source_type:'mux',status:'pending',video_url:null,mux_playback_url:null,duration_seconds:0};
     // The primary-key insert is the durable, one-reservation fence. Never retry a Mux POST after an uncertain response.
     const made=await sb('/rest/v1/sb_movies?select='+fields,{method:'POST',headers:{...headers,'content-type':'application/json',prefer:'return=representation'},body:JSON.stringify(row)});
     if(made.status===409)return reply(409,{ok:false,stage:'already-reserved',id});
@@ -233,7 +236,7 @@
    const last=await recheck();if(last!==200)return reject(last,'authorization');
    const bare='https://stream.mux.com/'+v.signed+'.m3u8';
    stage='save-private-library';const q=new URLSearchParams({id:'eq.'+id,owner_id:'eq.'+uid,status:'eq.pending',source_type:'eq.mux',tags:'cs.{'+MARK+'}',video_url:'is.null',mux_playback_url:'is.null',select:a==='save-details'?fields+',thumbnail_url':fields});
-   const r=await sb('/rest/v1/sb_movies?'+q,{method:'PATCH',headers:{...headers,'content-type':'application/json',prefer:'return=representation'},body:JSON.stringify({...metadata(b),...(a==='save-details'?{director:b.director,cast_text:b.cast,age_rating:b.ageRating,thumbnail_url:b.cover}:{}),status:'draft',video_url:bare,mux_playback_url:bare,duration_seconds:v.asset.duration})});
+   const r=await sb('/rest/v1/sb_movies?'+q,{method:'PATCH',headers:{...headers,'content-type':'application/json',prefer:'return=representation'},body:JSON.stringify({...metadata(b),...(Object.hasOwn(b,'visibilityIntent')?{v11_visibility_intent:b.visibilityIntent}:{}),...(a==='save-details'?{director:b.director,cast_text:b.cast,age_rating:b.ageRating,thumbnail_url:b.cover}:{}),status:'draft',video_url:bare,mux_playback_url:bare,duration_seconds:v.asset.duration})});
    if(!r.ok)throw Error('save');const rows=await r.json();if(!Array.isArray(rows)||rows.length!==1||!ownRow(rows[0],id,uid)||playbackId(rows[0])!==v.signed)return reject(409,'reservation-changed');
    return reply(200,{ok:true,id,state:'saved',item:{...summary(rows[0]),...(a==='save-details'?{cover:rows[0].thumbnail_url??null}:{})}});
   }catch{return reject(503,stage);}

```

216 automated worker checks; 4 mocked exact Edge tests; 4 fictional PGlite assertions; actual constraint and unchanged aggregate counts; unsigned Edge denied 401. Fictional Chromium: upload selector default private, Edit public choice saved, refreshed/reopened, returned to private, status remained unpublished. 45 routes checked; 44 exact, only Upload Video changed; 33 API denials. Snapshot 218 source b82646d781024f2718157f38fc15867e6e68887f. Rollback snapshot 217 with existing Edge v6 retained; do not remove column or overwrite saved intent. No real uploads or access changes.
