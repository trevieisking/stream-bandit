# V11 owner Library cards

Private upload source remains an owner-authorized read of the original sb_movies draft rows. Main Library and Media Library mix them visually with the published cards; publish state is unchanged. Existing published queue remains separate. Twenty routes unchanged; both Library routes preserve owner-only responses and CSP. Twenty-three Edge cases and two card fixture checks pass.

```text
 function privateCardRows(raw){
  if(!Array.isArray(raw)||raw.length>100)return [];
  return raw.filter(m=>m?.state==='saved'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(m.id??'')&&typeof m.title==='string'&&m.title.length<=120).map(m=>({
   id:m.id,title:m.title,description:typeof m.description==='string'?m.description:'',year:typeof m.year==='string'?m.year:'',
   genres:Array.isArray(m.genres)?m.genres.filter(g=>typeof g==='string'):[],
   rating:typeof m.ageRating==='string'?m.ageRating:'',duration:Number.isFinite(m.duration)&&m.duration>0?m.duration:0,
   createdAt:typeof m.createdAt==='string'?m.createdAt:'',
   cover:typeof m.cover==='string'&&m.cover.length<=98000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(m.cover)?m.cover:null
  }));
 }
 function makePrivateCard(m,onEdit=null,full=false){
  const suffix='-v11.0.001-build-018-test.html',url=(page,params)=>'stream-bandit-'+page+suffix+'?'+new URLSearchParams(params);
  const player=url('player',{id:m.id,source:'owner-upload',play:'1'}),editor=url('media-library',{edit:m.id});
  const el=(label,cls,href)=>{const a=make('a',label,cls);a.href=href;return a;};
  const c=make('article','','card v11-aligned-card'),body=make('div','','cardbody'),h=make('h3','','v11-card-title'),poster=make('div','','poster');
  if(m.cover){const image=make('img');image.src=m.cover;image.alt='Cover for '+m.title;image.loading='lazy';image.decoding='async';poster.append(image);}
  else poster.setAttribute('aria-hidden','true');
  h.append(el(m.title,'',player));
  const meta=make('p','','muted small v11-card-meta'), mins=Math.floor(m.duration/60);
  const runtime=mins?(mins>=60?Math.floor(mins/60)+'h '+mins%60+'m':mins+'m'):'';
  for(const [label,value] of [['Year',m.year],['Runtime',runtime],['Age rating',m.rating]]){const slot=make('span',value);if(value)slot.title=label+': '+value;else slot.setAttribute('aria-hidden','true');meta.append(slot);}
  const controls=make('div','','v11-card-controls'),actions=make('div','','actions');
  const edit=onEdit?make('button','Edit','button'):el('Edit','button',editor);
  if(onEdit){edit.type='button';edit.addEventListener('click',()=>onEdit(m.id));}
  edit.setAttribute('aria-label','Edit details or cover for '+m.title);
  actions.append(edit,el('Play','button primary',player));controls.append(actions);
  if(full){const privateNote=make('div','','saves');privateNote.append(make('span','Private upload','tag'));controls.append(privateNote);}
  else{const privateNote=make('span','Private upload','tag');privateNote.style.cssText='position:absolute;top:.5rem;left:.5rem';poster.setAttribute('aria-hidden','false');poster.append(privateNote);poster.style.position='relative';}
  body.append(h,meta,controls);c.append(poster,body);return c;
 }
--- a/owner-upload.mjs
+++ b/owner-upload.mjs
@@ -88,7 +88,7 @@
   if(projectUrl!==PROJECT||!anonKey||!enabled)return reject(503,'configuration');
   let b;try{if(new URL(req.url).search||!/^application\/json(?:;|$)/.test(req.headers.get('content-type')??''))return reject(400,'request');const raw=await req.text();if(raw.length>110000)return reject(400,'request');b=JSON.parse(raw);if(raw.length>6500&&!['edit-private','save-details'].includes(b?.action))return reject(400,'request');}catch{return reject(400,'request');}
   if(!b||typeof b!=='object'||Array.isArray(b))return reject(400,'request');
-  const a=b.action,manage=['edit-private','read-private','remove-private','restore-private'].includes(a), simple=['check','list'].includes(a), byId=['status','info','play'].includes(a), fileAction=['create','resume'].includes(a),saving=a==='save'||a==='save-details';
+  const a=b.action,manage=['edit-private','read-private','remove-private','restore-private'].includes(a), simple=['check','list','list-private-cards'].includes(a), byId=['status','info','play'].includes(a), fileAction=['create','resume'].includes(a),saving=a==='save'||a==='save-details';
   if(!(simple||byId||fileAction||saving||manage))return reject(400,'request');
   if(simple&&!sameFields(b,'action')||byId&&(!UUID.test(b.id??'')||!sameFields(b,a==='status'&&Object.hasOwn(b,'uploadId')?'action,id,uploadId':'action,id'))||
    a==='status'&&Object.hasOwn(b,'uploadId')&&!validUploadId(b.uploadId)||
@@ -166,10 +166,10 @@
   }
   try{
    const first=await verify();if(first.status!==200)return reject(first.status,stage);uid=first.uid;
-   if(a==='list'){
-    stage='catalogue-list';const q=new URLSearchParams({select:fields,owner_id:'eq.'+uid,status:'in.(pending,draft)',source_type:'eq.mux',tags:'cs.{'+MARK+'}',order:'created_at.desc',limit:'100'});
+   if(a==='list'||a==='list-private-cards'){
+    stage='catalogue-list';const q=new URLSearchParams({select:a==='list-private-cards'?fields+',thumbnail_url,age_rating,created_at':fields,owner_id:'eq.'+uid,status:'in.(pending,draft)',source_type:'eq.mux',tags:'cs.{'+MARK+'}',order:'created_at.desc',limit:'100'});
     const r=await sb('/rest/v1/sb_movies?'+q);if(!r.ok)throw Error('list');const rows=await r.json();if(!Array.isArray(rows)||rows.some(m=>!ownRow(m,m.id,uid)))throw Error('row');
-    const last=await recheck();if(last!==200)return reject(last,'authorization');return reply(200,{ok:true,items:rows.map(summary)});
+    const last=await recheck();if(last!==200)return reject(last,'authorization');return reply(200,{ok:true,items:rows.map(m=>{const out=summary(m);return a==='list-private-cards'&&out.state==='saved'?{...out,cover:typeof m.thumbnail_url==='string'&&cover(m.thumbnail_url)?m.thumbnail_url:null,ageRating:m.age_rating??'',createdAt:m.created_at??null}:out;})});
    }
    if(manage){
     stage='private-editor';const row=await readRow(b.id,uid,true);

```
