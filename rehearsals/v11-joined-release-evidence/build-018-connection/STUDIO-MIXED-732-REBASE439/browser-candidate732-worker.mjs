import fs from 'node:fs';import http from 'node:http';import {spawn} from 'node:child_process';import pg from '../../shared-group-native-races-20261226/node_modules/pg/lib/index.js';import assert from 'node:assert/strict';
import {makeExternalDraftHandler,mountExternalDraft713,externalDraftPath as api} from '../studio-mixed-candidate732-rebase439/dist/server/private-external-draft713.mjs';
const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html',id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),A=id(1),B=id(2),SA=id(11),SB=id(12),actor=t=>t==='Bearer a.b.c'?A:t==='Bearer d.e.f'?B:null;
import {makeExternalGroupHandler,mountExternalGroup717} from '../studio-mixed-candidate732-rebase439/dist/server/private-external-group-assignment717.mjs';
const pool=new pg.Pool({host:'127.0.0.1',port:55442,user:'buddy_fixture',database:'postgres',password:fs.readFileSync('fixture-pw','utf8').trim()});
for(const f of ['fixture.sql','private-external-drafts.sql','private-external-group-association.sql','reverse-group-links.sql','private-mixed-group-order720.sql','private-mixed-group-queue721.sql','private-studio-mixed-binding722.sql','private-studio-mixed-play722.sql','private-studio-mixed-summary722.sql'])await pool.query(fs.readFileSync(f,'utf8'));
await pool.query('alter table public.sb_movies add column v11_visibility_intent text,add column duration_seconds integer');await pool.query(fs.readFileSync('private-studio-mixed-release-review724.sql','utf8'));await pool.query(fs.readFileSync('../studio-mixed-review724/candidate/supabase-migrations/20261225192428_sb_v11_video_rights_declarations.sql','utf8'));await pool.query(fs.readFileSync('private-studio-mixed-rights-review725.sql','utf8'));

await pool.query(`alter table public.sb_profiles add column role text,add column admin_level text;
 alter table public.sb_movies add column channel_id uuid;
 create table public.sb_playlists(id uuid primary key,owner_id uuid,name text,is_public boolean);
 create table public.sb_playlist_movies(playlist_id uuid references public.sb_playlists(id),movie_id uuid references public.sb_movies(id),sort_order int);
 create table public.sb_channels(id uuid primary key,owner_id uuid,name text,is_official boolean);
 create table public.sb_collections(id uuid primary key,created_by uuid,name text);
 create table public.sb_collection_movies(collection_id uuid references public.sb_collections(id),movie_id uuid references public.sb_movies(id),sort_order int);
 alter table public.sb_movies add foreign key(channel_id) references public.sb_channels(id);
 alter table public.sb_v11_creator_groups add unique(id,owner_id);
 alter table public.sb_v11_creator_group_titles add foreign key(group_id,owner_id) references public.sb_v11_creator_groups(id,owner_id);`);
for(const f of ['fixture-real-v1-builder727.sql','fixture-real-v1-candidate729.sql','private-studio-mixed-candidate-bundle732.sql'])await pool.query(fs.readFileSync(f,'utf8'));
for(const [u,s,email] of [[A,SA,'a@example.invalid'],[B,SB,'b@example.invalid']]){await pool.query('insert into auth.users(id,email,email_confirmed_at)values($1,$2,now())',[u,email]);await pool.query('insert into auth.sessions values($1,$2,null)',[s,u]);await pool.query("insert into sb_profiles(id,account_status,owner,role,admin_level) values($1,'active',true,'admin','owner')",[u]);}

import {makeGroupLinksHandler,mountExternalGroupLinks719,externalGroupLinksPath} from '../studio-mixed-candidate732-rebase439/dist/server/private-external-group-links719.mjs';
let denied=false,launch=null;const site=id(900),page=id(901),block=id(902),page2=id(910),block2=id(911);const source=id(20),g=id(101),h=id(102),pl=id(103),foreign=id(105),ids={channel:g,collection:h,playlist:pl};
async function seed(){await pool.query("delete from sb_v11_external_private.studio_mixed_bindings;delete from public.sb_v11_release_candidates;delete from public.sb_v11_group_placements;delete from public.sb_v11_private_playlist_placements;delete from public.sb_site_pages;delete from sb_v11_external_private.mixed_group_orders;delete from public.sb_v11_creator_group_titles;delete from public.sb_movies where id in('00000000-0000-4000-8000-000000000301','00000000-0000-4000-8000-000000000302');delete from sb_v11_external_private.group_assignments;delete from sb_v11_external_private.drafts;delete from public.sb_v11_creator_groups;delete from public.sb_v11_private_playlist_drafts");await pool.query("insert into public.sb_v11_creator_groups(id,owner_id,kind,name) values($1,$2,'channel','Own channel'),($3,$2,'collection','Own collection'),($4,$5,'channel','Foreign group')",[g,A,h,foreign,B]);await pool.query("insert into public.sb_v11_private_playlist_drafts(id,owner_id,legacy_playlist_id,standalone_name,revision,base_ids,ordered_ids)values($1,$2,null,'Own playlist',1,array[]::uuid[],array['00000000-0000-4000-8000-000000000301','00000000-0000-4000-8000-000000000302']::uuid[])",[pl,A]);await pool.query("insert into sb_v11_external_private.drafts values($1,$2,1,true,'youtube','AbCdEfGhI_0','Fictional YouTube link','Fixture',now(),now(),now(),$3,$3,$4)",[source,A,id(30),'1'.repeat(64)]);
await pool.query("insert into sb_v11_external_private.drafts values($1,$2,1,true,'vimeo','12345678901','Fictional Vimeo link','Fixture',now(),now(),now(),$3,$3,$4)",[id(21),A,id(31),'3'.repeat(64)]);
await pool.query("insert into public.sb_movies(id,owner_id,status,title,v11_visibility_intent)values($1,$2,'published','Fictional silent A','private'),($3,$2,'published','Fictional silent B','public')",[id(301),A,id(302)]);await pool.query("update public.sb_movies set status='draft',v11_visibility_intent='public',tags=array['__sb_v11_owner_upload_v1'],video_url='https://stream.mux.com/fictional_source.m3u8',mux_playback_url='https://stream.mux.com/fictional_source.m3u8',duration_seconds=31 where id=$1",[id(301)]);await pool.query("insert into public.sb_v11_creator_group_titles values($1,$2,$3,0),($4,$2,$3,0),($1,$2,$5,1),($4,$2,$5,1)",[g,A,id(301),h,id(302)]);
const refs=(await pool.query("select jsonb_build_object('kind',g.kind,'id',g.id,'fingerprint',sb_v11_external_private.destination_fingerprint(g.kind,g.id,g.owner_id,g.created_at,g.name,g.description,null,g.xmin,g.ctid,pg_current_xact_id())) ref from public.sb_v11_creator_groups g where g.owner_id=$1 union all select jsonb_build_object('kind','playlist','id',g.id,'fingerprint',sb_v11_external_private.destination_fingerprint('playlist',g.id,g.owner_id,g.created_at,g.standalone_name,g.standalone_description,g.revision,g.xmin,g.ctid,pg_current_xact_id())) from public.sb_v11_private_playlist_drafts g where g.owner_id=$1",[A])).rows.map(x=>x.ref);await pool.query("insert into sb_v11_external_private.group_assignments values($1,$2,1,1,$3,$4,$5)",[A,source,JSON.stringify(refs),id(33),'2'.repeat(64)]);await pool.query("insert into sb_v11_external_private.group_assignments values($1,$2,1,1,$3,$4,$5)",[A,id(21),JSON.stringify(refs),id(34),'4'.repeat(64)]);}
const keys=['p_action','p_kind','p_group','p_fingerprint','p_source','p_source_revision','p_assignment_revision','p_confirm'];
const fetcher=async(u,x)=>{const fn=u.split('/').at(-1);assert.ok(['sb_v11_private_external_group_links','sb_v11_private_mixed_group_order','sb_v11_private_mixed_group_queue','sb_v11_private_studio_mixed_binding','sb_v11_private_studio_mixed_play','sb_v11_private_studio_mixed_summary','sb_v11_private_studio_mixed_release_review','sb_v11_private_studio_mixed_rights_review','sb_v11_video_rights_draft','sb_v11_capture_studio_mixed_candidate','sb_v11_read_studio_mixed_candidate'].includes(fn));const params=fn==='sb_v11_capture_studio_mixed_candidate'?['p_site','p_revision','p_review_stamp','p_candidate','p_confirm']:fn==='sb_v11_read_studio_mixed_candidate'?['p_action','p_site','p_candidate']:fn==='sb_v11_video_rights_draft'?['p_action','p_movie','p_revision','p_source','p_confirm']:fn.endsWith('studio_mixed_release_review')||fn.endsWith('studio_mixed_rights_review')?['p_site','p_revision','p_review_stamp']:fn.endsWith('studio_mixed_summary')?['p_site','p_site_revision']:fn.endsWith('studio_mixed_binding')?['p_action','p_site','p_page','p_block','p_site_revision','p_site_stamp','p_expected','p_group_scope','p_group_revision','p_request','p_confirm']:fn.endsWith('studio_mixed_play')?['p_action','p_site','p_page','p_block','p_site_revision','p_site_stamp','p_binding_revision','p_kind','p_group','p_group_scope','p_group_revision','p_index','p_ref','p_confirm']:fn.endsWith('mixed_group_order')?['p_action','p_kind','p_group','p_scope','p_expected','p_order','p_request','p_confirm']:fn.endsWith('mixed_group_queue')?['p_action','p_kind','p_group','p_scope','p_revision','p_index','p_ref','p_confirm']:keys;const a=actor(x.headers.authorization),args=JSON.parse(x.body);assert.equal(Object.keys(args).length,params.length);const db=await pool.connect();try{await db.query('begin');await db.query("select set_config('test.actor',$1,true),set_config('test.session',$2,true),set_config('test.email',$3,true),set_config('test.role','authenticated',true)",[a,a===A?SA:SB,a===A?'a@example.invalid':'b@example.invalid']);await db.query('set local role authenticated');const r=await db.query('select public.'+fn+'('+params.map((_,i)=>'$'+(i+1)).join(',')+')',params.map(k=>['p_order','p_ref'].includes(k)&&args[k]!==null?JSON.stringify(args[k]):args[k]));await db.query('commit');return Response.json(Object.values(r.rows[0])[0]);}catch(e){await db.query('rollback');return new Response('',{status:e.code==='42501'?403:e.code==='23505'?409:400});}finally{db.release();}};
import {makeMixedOrderHandler,mountMixedGroupOrder720} from '../studio-mixed-candidate732-rebase439/dist/server/private-mixed-group-order720.mjs';
import {makeMixedQueueHandler} from '../studio-mixed-candidate732-rebase439/dist/server/private-mixed-group-queue721.mjs';
import {mountMixedPlayer721} from '../studio-mixed-candidate732-rebase439/dist/server/mixed-player-721.mjs';
import {mountStudioMixed722} from '../studio-mixed-candidate732-rebase439/dist/server/studio-mixed-player-722.mjs';
import {makeStudioMixedHandler,studioMixedBindingPath,studioMixedPlayPath} from '../studio-mixed-candidate732-rebase439/dist/server/private-studio-mixed-722.mjs';

import {mountStudioMixedSummary722,makeStudioMixedSummaryHandler,studioMixedSummaryPath} from '../studio-mixed-candidate732-rebase439/dist/server/studio-mixed-summary-722.mjs';
import {mountStudioMixedEditor722} from '../studio-mixed-candidate732-rebase439/dist/server/studio-mixed-editor-722.mjs';
const {default:exactWorker,beforeStudioMixed722:prior}=await import('../studio-mixed-candidate732-rebase439/dist/server/index.js');
import {makeStudioMixedRightsReviewHandler,mountStudioMixedRightsReview725} from '../studio-mixed-candidate732-rebase439/dist/server/studio-mixed-rights-review-725.mjs';
const handler=makeStudioMixedHandler({fetcher,verifyActor:async auth=>denied?null:actor(auth)}),baseWorker=mountStudioMixedSummary722(mountStudioMixed722(prior,{handler}),{handler:makeStudioMixedSummaryHandler({fetcher,verifyActor:async auth=>denied?null:actor(auth)})});
const worker=mountStudioMixedRightsReview725(baseWorker,{handler:makeStudioMixedRightsReviewHandler({fetcher,verifyActor:async auth=>denied?null:actor(auth)})});
const env={V11_PLAYLIST_DB:{prepare(){throw Error('no DB')}}};
const rpc=async(fn,args)=>{const r=await fetcher('https://xzxqfrvqdgkzwujbkdbk.supabase.co/rest/v1/rpc/'+fn,{headers:{authorization:'Bearer a.b.c'},body:JSON.stringify(args)});assert.equal(r.status,200);return r.json();};
const ref=x=>x.kind==='video'?{kind:x.kind,id:x.id,stamp:x.stamp}:{kind:x.kind,id:x.id,sourceRevision:x.sourceRevision,assignmentRevision:x.assignmentRevision};
let count=0,drop=false,commands=[],arm=false,summaryFail=false,candidateCalls=[],lostCapture=false;
async function prepare(kind){
 const gid=ids[kind],initial=await rpc('sb_v11_private_mixed_group_order',{p_action:'read',p_kind:kind,p_group:gid,p_scope:null,p_expected:null,p_order:null,p_request:null,p_confirm:false});
 const order=[ref(initial.orderedNative[0]),ref(initial.external[0]),ref(initial.external[1]),ref(initial.orderedNative[1])];const saved=await rpc('sb_v11_private_mixed_group_order',{p_action:'save',p_kind:kind,p_group:gid,p_scope:initial.scope,p_expected:0,p_order:order,p_request:id(905),p_confirm:true});assert.equal(saved.state,'saved');
 const doc={design:{title:'Fixture saved website',description:'Private draft',nav:'top',theme:{background:'#ffffff',menu:'#ededed',menuText:'#111111',text:'#111111'},brand:{header:'Fixture header',footer:'Fixture footer',logo:''}},forms:[],pages:[{id:page,title:'Saved video page',mode:'video',inMenu:true,placed:[],blocks:[{id:block,type:'draft-'+kind,sourceId:gid}]},{id:page2,title:'Second video page',mode:'video',inMenu:true,placed:[],blocks:[{id:block2,type:'draft-'+kind,sourceId:gid}]}]};
 const other={forms:[],pages:[{id:id(921),title:'Separate account page',mode:'website',inMenu:true,placed:[],blocks:[]}]};
 await pool.query("insert into public.sb_site_pages(id,owner_id,slug,page_type,status,v11_revision,settings_json)values($1,$2,$3,'v11_account_draft','draft',1,$4::jsonb),($5,$6,$7,'v11_account_draft','draft',1,$8::jsonb)",[site,A,'v11-account-draft-'+A,JSON.stringify(doc),id(920),B,'v11-account-draft-'+B,JSON.stringify(other)]);await pool.query('select sb_v11_group_guard.record_refs($1,$2,$3,$4::jsonb)',['draft',site,A,JSON.stringify(doc)]);if(kind==='playlist')await pool.query('insert into public.sb_v11_private_playlist_placements values($1,$2,$3,$4)',['draft',site,A,gid]);const old=await pool.query('select public.sb_v11_capture_release_candidate($1,$2,1,$3) saved',[A,site,id(990)]);assert.equal(old.rows[0].saved,1);
}
async function bindNow(secondary=false,detach=false){const p=secondary?page2:page,b=secondary?block2:block;
 const z=(await pool.query('select v11_revision from public.sb_site_pages where id=$1',[site])).rows[0],r=await rpc('sb_v11_private_studio_mixed_binding',{p_action:'read',p_site:site,p_page:p,p_block:b,p_site_revision:Number(z.v11_revision),p_site_stamp:null,p_expected:null,p_group_scope:null,p_group_revision:null,p_request:null,p_confirm:false});
 const v=await rpc('sb_v11_private_studio_mixed_binding',{p_action:detach?'detach':'bind',p_site:site,p_page:p,p_block:b,p_site_revision:Number(z.v11_revision),p_site_stamp:r.siteStamp,p_expected:r.bindingRevision,p_group_scope:detach?null:r.candidate.scope,p_group_revision:detach?null:r.candidate.revision,p_request:crypto.randomUUID(),p_confirm:true});assert.equal(v.status,detach?'not-bound':'bound');}
import {makeReleaseCandidateHandler,releaseCandidateEdge,releaseCandidateProxy} from '../studio-mixed-candidate732-rebase439/dist/server/studio-release-candidate018.mjs';
const projectUrl='https://xzxqfrvqdgkzwujbkdbk.supabase.co',publishableKey='sb_publishable_fixture',serviceKey='fictional-service-role-not-for-use';
const candidateFetcher=async(raw,opt)=>{
 const u=new URL(raw),p=u.pathname,a=actor(opt.headers.authorization),v=opt.body?JSON.parse(opt.body):null;
 if(p==='/auth/v1/user')return a?Response.json({id:a,is_anonymous:false}):new Response('',{status:401});
 if(p.endsWith('/sb_is_owner'))return Response.json(!!a);
 if(p.endsWith('/sb_profiles'))return Response.json(a?[{id:a,account_status:'active'}]:[]);
 if(p.endsWith('/sb_v11_capture_studio_mixed_candidate')||p.endsWith('/sb_v11_read_studio_mixed_candidate')){
  assert.ok(a);assert.equal(opt.headers.apikey,publishableKey);return fetcher(raw,opt);
 }
 assert.equal(opt.headers.authorization,'Bearer '+serviceKey);assert.equal(opt.headers.apikey,serviceKey);
 if(p.endsWith('/sb_site_pages')){
  const owner=u.searchParams.get('owner_id').slice(3),r=await pool.query('select id,owner_id,v11_revision,settings_json from public.sb_site_pages where owner_id=$1 and page_type=$2 and status=$3',[owner,'v11_account_draft','draft']);
  return Response.json(r.rows.map(x=>u.searchParams.get('select')==='settings_json'?{settings_json:x.settings_json}:{id:x.id,owner_id:x.owner_id,v11_revision:Number(x.v11_revision)}));
 }
 if(p.endsWith('/sb_v11_release_candidates'))throw Error('Raw candidate table read denied');
 const fn=p.split('/').at(-1);
 if(['sb_v11_capture_release_candidate','sb_v11_discard_release_candidate','sb_v11_check_release_candidate','sb_v11_saved_release_draft','sb_v11_restore_design_preflight'].includes(fn)){
  const params=fn==='sb_v11_capture_release_candidate'?['p_owner','p_site','p_revision','p_id']:fn==='sb_v11_restore_design_preflight'?['p_owner','p_site','p_candidate','p_expected']:['p_owner','p_site','p_id'];
  const db=await pool.connect();try{await db.query('begin');await db.query('set local role service_role');const z=await db.query('select public.'+fn+'('+params.map((_,i)=>'$'+(i+1)).join(',')+') result',params.map(k=>v[k]));await db.query('commit');return Response.json(z.rows[0].result);}catch(e){await db.query('rollback');return new Response('',{status:400});}finally{db.release();}
 }
 throw Error('unexpected candidate transport '+p);
};
const candidateHandler=makeReleaseCandidateHandler({projectUrl,publishableKey,serviceKey,fetcher:candidateFetcher});
const edgeFetcher=async(raw,opt)=>{assert.equal(new URL(raw).pathname,'/functions/v1/'+releaseCandidateEdge);assert.equal(opt.headers.apikey,publishableKey);assert.ok(actor(opt.headers.authorization));return candidateHandler(new Request(raw,opt));};
const server=http.createServer(async(req,res)=>{try{
 if(req.url.startsWith('/reset?')){denied=false;drop=false;count=0;commands=[];arm=false;summaryFail=false;candidateCalls=[];lostCapture=false;await seed();await prepare(new URL('http://localhost'+req.url).searchParams.get('kind'));res.end('ok');return;}
 if(req.url==='/bump'){await pool.query("update public.sb_site_pages set v11_revision=v11_revision+1 where id=$1",[site]);res.end('ok');return;}
 if(req.url==='/orphan'){await pool.query("update public.sb_site_pages set v11_revision=v11_revision+1,settings_json=jsonb_set(settings_json,'{pages,0,blocks}','[]'::jsonb) where id=$1",[site]);res.end('ok');return;}
 if(req.url==='/bind-current'){await bindNow();res.end('ok');return;}
 if(req.url==='/bind-second'){await bindNow(true);res.end('ok');return;}
 if(req.url==='/declare'||req.url==='/withdraw'){
  const r=await rpc('sb_v11_video_rights_draft',{p_action:'read',p_movie:null,p_revision:null,p_source:null,p_confirm:null});const d=r.items.find(x=>x.id===id(301));assert.ok(d);const v=await rpc('sb_v11_video_rights_draft',{p_action:req.url.slice(1),p_movie:d.id,p_revision:d.revision,p_source:d.sourceVersion,p_confirm:true});res.end(v.state);return;}
 if(req.url==='/detach-second'){await bindNow(true,true);res.end('ok');return;}
 if(req.url==='/detach-first'){await bindNow(false,true);res.end('ok');return;}
 if(req.url==='/capture-probe'){const z=(await pool.query('select v11_revision,settings_json from public.sb_site_pages where id=$1',[site])).rows[0];try{await pool.query('insert into public.sb_v11_release_candidates values($1,$2,$3,$4,$5::jsonb)',[crypto.randomUUID(),A,site,z.v11_revision,JSON.stringify(z.settings_json)]);res.end('unexpected capture');}catch(e){assert.match(e.message,/capture unavailable/);res.end('held');}return;}
 if(req.url==='/arm-race'){arm=true;res.end('ok');return;}
 if(req.url==='/summary-fail'){summaryFail=true;res.end('ok');return;}
 if(req.url==='/summary-allow'){summaryFail=false;res.end('ok');return;}
 if(req.url==='/candidate-stats'){const rows=await pool.query("select id,group_manifest->>'version' version from public.sb_v11_release_candidates where owner_id=$1 and site_id=$2 order by id",[A,site]);const refs=await pool.query('select count(*)::int n from sb_v11_external_private.frozen_candidate_links');res.end(JSON.stringify({calls:candidateCalls,rows:rows.rows,refs:refs.rows[0].n}));return;}
 if(req.url==='/lose-capture'){lostCapture=true;res.end('ok');return;}
 if(req.url==='/change-source'){await pool.query("update sb_v11_external_private.drafts set revision=revision+1,title='Changed in other tab' where active");res.end('ok');return;}
 if(req.url==='/drop'){drop=true;res.end('ok');return;}
 if(req.url==='/stats'){const r=await pool.query("select revision,active from sb_v11_external_private.studio_mixed_bindings where site_id=$1",[site]);res.end(JSON.stringify({count,commands,state:r.rows}));return;}
 if(req.method==='GET'&&['studio','site-preview','player'].some(x=>req.url.startsWith('/v11/connected/stream-bandit-'+x+'-'))){const r=await exactWorker.fetch(new Request(o+req.url,{headers:{'oai-authenticated-user-id':'fixture'}}),env);res.writeHead(r.status,Object.fromEntries(r.headers));res.end(await r.text());return;}
 let body='';for await(const c of req)body+=c;
 if(req.url==='/v11/api/private-studio-sites'){
  const a=actor(req.headers.authorization);const v=JSON.parse(body);if(!a){res.writeHead(403);res.end();return;}
  const z=(await pool.query('select id,v11_revision,settings_json from public.sb_site_pages where owner_id=$1',[a])).rows[0];let data={ok:true,siteId:z.id,revision:Number(z.v11_revision),state:z.settings_json,selectedPageId:z.settings_json.pages[0].id};
  if(v.action==='page-view'){const p=z.settings_json.pages.find(x=>x.id===v.pageId);if(!p){res.writeHead(403);res.end();return;}data={ok:true,page:{...p,revision:Number(z.v11_revision),forms:[],media:p.blocks.filter(b=>b.type.startsWith('draft-')).map(b=>({blockId:b.id,type:b.type,title:'Fictional native group',items:[{id:id(301),title:'Fictional silent A'},{id:id(302),title:'Fictional silent B'}]}))}};}
  else if(v.action!=='read'){res.writeHead(403);res.end();return;}
  res.writeHead(200,{'content-type':'application/json'});res.end(JSON.stringify(data));return;
 }
 if(req.url==='/v11/api/studio-release-candidates'){
  const v=JSON.parse(body);candidateCalls.push({action:v.action,requestId:v.requestId??null,id:v.id??null});
  const r=await releaseCandidateProxy(new Request(o+req.url,{method:'POST',headers:{origin:o,authorization:req.headers.authorization,'content-type':'application/json'},body}),{origin:o,projectUrl,publishableKey,fetcher:edgeFetcher,isVisitor:()=>true});
  if(lostCapture&&v.action==='capture-mixed'&&r.ok){lostCapture=false;res.writeHead(503,{'content-type':'application/json'});res.end('{}');return;}
  res.writeHead(r.status,Object.fromEntries(r.headers));res.end(await r.text());return;
 }
 if(req.url===studioMixedSummaryPath&&summaryFail){res.writeHead(503,{'content-type':'application/json'});res.end('{}');return;}
 const data=JSON.parse(body);if(req.url===studioMixedBindingPath&&data.action!=='read'){count++;commands.push(data);}
 const r=await worker.fetch(new Request(o+req.url,{method:'POST',headers:{origin:o,authorization:req.headers.authorization,'content-type':'application/json','oai-authenticated-user-id':'fixture'},body}),env);
 if(drop&&req.url===studioMixedBindingPath&&data.action==='bind'&&r.ok){drop=false;res.writeHead(503,{'content-type':'application/json'});res.end('{}');return;}
 if(arm&&req.url===studioMixedSummaryPath&&r.ok){arm=false;await bindNow();}
 res.writeHead(r.status,Object.fromEntries(r.headers));res.end(await r.text());
}catch(e){console.error(e.message);res.writeHead(500);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));try{await new Promise((resolve,reject)=>{const c=spawn('python',['-u','browser-candidate732.py',String(server.address().port)],{stdio:'inherit'});c.on('exit',x=>x===0?resolve():reject(Error('browser failed '+x)));c.on('error',reject);});}finally{await new Promise(r=>server.close(r));await pool.end();}
