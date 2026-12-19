// Disposable server-side adapter for Playwright only. No Supabase or Mux client.
const prefix='/__v11_rehearsal_publish/';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const fixtureId=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
const actorBySession=new Map([['fixture-library-operator',fixtureId(1)],['fixture-review-operator',fixtureId(2)]]);
const reviewer=fixtureId(2);
const sizes={description:600,rating:20,age:40,runtime:30,director:100,cast:240,genres:140,tags:140,trailer:240,poster:20,channel:30,playlist:30,collection:30};
const choices={poster:['','harbour','orchard','rose'],channel:['','spotlight','shorts'],playlist:['','evening'],collection:['','weekend']};
export function makeFixtureAdapter(db, origin){
 const read=(sql,args=[])=>db.query(sql,args).then(x=>x.rows);
 const reply=(status,payload)=>({status,headers:{'content-type':'application/json','cache-control':'no-store'},body:JSON.stringify(payload)});
 return async function serve({url,method,headers,body}){
  const target=new URL(url);
  if(target.origin!==origin||!target.pathname.startsWith(prefix))return reply(404,{message:'Unavailable.'});
  const actor=actorBySession.get((headers.cookie??'').match(/(?:^|;\s*)v11_fixture_session=([^;]*)/)?.[1]);
  if(!actor)return reply(403,{message:'The rehearsal server did not authorise this viewer.'});
  const lane=target.pathname.slice(prefix.length);
  if(!['media','review','media-save','media-link'].includes(lane)||(lane==='review'&&actor!==reviewer))return reply(403,{message:'This rehearsal path is not available to this viewer.'});
  const enabled=(await read('select active from sb_v11_publish_rehearsal.publishers where id=$1',[actor]))[0]?.active;
  if(!enabled)return reply(403,{message:'The rehearsal server did not authorise this viewer.'});
  if(method==='GET'&&['media','review'].includes(lane)){
   let items;
   if(lane==='media'){
    items=await read(`select d.id,d.title,d.release_year,d.revision,d.source_ready, coalesce(m.fields,'{}'::jsonb) as fields,
      exists(select 1 from sb_v11_publish_rehearsal.publication_receipt p where p.draft_id=d.id) as was_published,
      case when c.id is null then 'draft' else 'in catalogue' end as state
      from sb_v11_publish_rehearsal.draft d
      left join sb_v11_publish_rehearsal.catalogue c on c.verified_source=d.verified_source
      left join sb_v11_publish_rehearsal.draft_details m on m.draft_id=d.id and m.revision=d.revision
      where d.editor=$1 and d.origin in ('mux-upload','existing-source') order by d.id`,[actor]);
    const linked=await read(`select p.draft_id,l.kind
      from sb_v11_publish_rehearsal.publication_receipt p
      join sb_v11_publish_rehearsal.catalogue_link l on l.catalogue_id=p.catalogue_id
      where p.verified_actor=$1 and p.source_origin in ('mux-upload','existing-source')`,[actor]);
    for(const item of items)item.linked=linked.filter(l=>l.draft_id===item.id).map(l=>l.kind);
   }else{
    items=await read(`select i.id,d.title,d.release_year,d.revision,d.source_ready,i.review_state as state
      from sb_v11_publish_rehearsal.review_item i join sb_v11_publish_rehearsal.draft d on d.id=i.draft_id
      where i.reviewer_id=$1 and d.editor=$1 and d.ingestion_ref=i.id::text order by i.id`,[actor]);
   }
   return reply(200,{items});
  }
  if(method!=='POST')return reply(405,{message:'Unsupported action.'});
  if(headers.origin!==origin||!headers['content-type']?.startsWith('application/json'))return reply(403,{message:'The request was not accepted.'});
  let data;
  try{if(!body||body.length>(lane==='media-save'?7500:1920))throw Error();data=JSON.parse(body);}catch{return reply(400,{message:'Invalid rehearsal request.'});}
  if(lane==='media-link'){
   if(!data||Object.keys(data).some(k=>!['id','kind'].includes(k))||!uuid.test(data.id??'')||!['channel','playlist','collection'].includes(data.kind))
    return reply(400,{message:'Invalid destination request.'});
   try{
    const [{outcome}]=await read('select sb_v11_publish_rehearsal.apply_catalogue_link($1,$2,$3) outcome',[actor,data.id,data.kind]);
    return reply(outcome==='linked'?200:409,{outcome});
   }catch(e){
    if(e.code==='42501')return reply(403,{message:'The published editor item is unavailable.'});
    throw e;
   }
  }
  if(lane==='media-save'){
   if(!data||Object.keys(data).some(k=>!['id','rev','fields'].includes(k))||!uuid.test(data.id??'')||!Number.isSafeInteger(data.rev)||data.rev<1||
      !data.fields||typeof data.fields!=='object'||Array.isArray(data.fields)||Object.keys(data.fields).some(k=>!(Object.hasOwn(sizes,k)||k==='title'||k==='year')))
    return reply(400,{message:'Invalid test editor data.'});
   const {title,year,...details}=data.fields;
   if(typeof title!=='string'||!title.trim()||title.length>80||typeof year!=='string'||!/^\d{4}$/.test(year)||Number(year)<1888||Number(year)>2200||
    Object.entries(details).some(([k,v])=>typeof v!=='string'||v.length>sizes[k]||(choices[k]&&!choices[k].includes(v))))
     return reply(400,{message:'Check the title, year and sample field values.'});
   try{
    const row=(await read('select sb_v11_publish_rehearsal.save_library_details($1,$2,$3,$4,$5,$6::jsonb) revision',
     [actor,data.id,data.rev,title.trim(),Number(year),JSON.stringify(details)]))[0];
    return reply(200,{revision:row.revision,title:title.trim(),year:Number(year)});
   }catch(e){
    if(e.code==='42501')return reply(403,{message:'The editor is unavailable.'});
    if(e.code==='22023')return reply(409,{message:'Someone saved a newer revision or this item was published. Reload it.'});
    throw e;
   }
  }
  const keys=lane==='review'?['id','request','rev','decision']:['id','request','rev'];
  if(!data||Object.keys(data).some(k=>!keys.includes(k))||!uuid.test(data.id??'')||!uuid.test(data.request??'')||!Number.isSafeInteger(data.rev)||data.rev<1)
   return reply(400,{message:'Invalid rehearsal request.'});
  if(lane==='review'&&!['approve-only','approve-publish'].includes(data.decision))return reply(400,{message:'Choose a review decision.'});
  try{
   const sql=lane==='media'?'select sb_v11_publish_rehearsal.publish_library($1,$2,$3,$4) as result':'select sb_v11_publish_rehearsal.review_decide($1,$2,$3,$4,$5) as result';
   const args=[actor,data.request,data.id,data.rev];if(lane==='review')args.push(data.decision);
   return reply(200,{result:(await read(sql,args))[0].result});
  }catch(e){
   if(e.code==='42501')return reply(403,{message:'This item is not available to this viewer.'});
   if(e.code==='22023')return reply(409,{message:'The item changed or is not ready. Reopen it before publishing.'});
   throw e;
  }
 };
}
export async function seedFixture(db){
 const rows=(s,args)=>db.query(s,args);
 await rows('insert into sb_v11_publish_rehearsal.publishers(id) values($1),($2)',[fixtureId(1),fixtureId(2)]);
 await rows(`insert into sb_v11_publish_rehearsal.link_target(kind,target_key,owner_id,available)
  values('channel','spotlight',$1,true),('channel','shorts',$1,true),('playlist','evening',$1,false),('collection','weekend',$1,true)`,[fixtureId(1)]);
 await rows('insert into sb_v11_publish_rehearsal.reviewer(id) values($1)',[fixtureId(2)]);
 const draft=(id,actor,origin,proof,source,title)=>rows(`insert into sb_v11_publish_rehearsal.draft
 (id,editor,revision,origin,ingestion_ref,verified_source,source_ready,title,release_year) values($1,$2,1,$3,$4,$5,true,$6,2026)`,
 [fixtureId(id),fixtureId(actor),origin,proof,source,title]);
 await draft(11,1,'mux-upload','fixture-ingestion','mux:sample-ocean','Ocean Test Film');
 await draft(12,2,'review-queue',fixtureId(21),'mux:sample-ocean','Ocean Test Film');
 await draft(13,2,'review-queue',fixtureId(22),'mux:sample-different','Ocean Test Film');
 await rows("insert into sb_v11_publish_rehearsal.draft_details(draft_id,revision,fields) select id,revision,'{}'::jsonb from sb_v11_publish_rehearsal.draft",[]);
 await rows('insert into sb_v11_publish_rehearsal.review_item(id,draft_id,reviewer_id) values($1,$2,$3),($4,$5,$3)',
 [fixtureId(21),fixtureId(12),fixtureId(2),fixtureId(22),fixtureId(13)]);
}
