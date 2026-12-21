import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {PGlite} from "@electric-sql/pglite";
import {createAccountDraftClient} from "./account-drafts-client.mjs";
const owner="11111111-1111-1111-1111-111111111111",other="22222222-2222-2222-2222-222222222222",member="33333333-3333-3333-3333-333333333333";
const a="aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",b="bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",c="cccccccc-cccc-cccc-cccc-cccccccccccc";
const sql=readFileSync(new URL("./account-drafts-candidate.sql",import.meta.url),"utf8");
const db=new PGlite();
await db.exec(`
 create role anon;create role authenticated;create role service_role;
 create schema auth;grant usage on schema auth,public to anon,authenticated,service_role;
 create function auth.jwt() returns jsonb language sql stable as 'select coalesce(nullif(current_setting(''request.jwt.claims'',true),''''),''{}'')::jsonb';
 create function auth.uid() returns uuid language sql stable as 'select (auth.jwt()->>''sub'')::uuid';
 create table auth.users(id uuid primary key);
 create table public.sb_profiles(id uuid primary key,account_status text,owner boolean);
 create table public.sb_movies(id uuid primary key,owner_id uuid not null,status text not null);
 create table public.sb_site_pages(slug text primary key,html text);insert into public.sb_site_pages values('home','previous public HTML');
 create function public.sb_is_owner() returns boolean language sql stable as 'select coalesce((select owner from public.sb_profiles where id=auth.uid()),false)';
 insert into auth.users values ('${owner}'),('${other}'),('${member}');
 insert into public.sb_profiles values('${owner}','active',true),('${other}','active',true),('${member}','active',false);
 insert into public.sb_movies values('${a}','${owner}','published'),('${b}','${owner}','published'),('${c}','${other}','published');
`);
await db.exec(sql);
async function actor(id, role="authenticated",is_anonymous=false){
 await db.exec("reset role;");
 await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify(id?{sub:id,is_anonymous}:{})]);
 await db.exec("set role "+role);
}
const read=async()=> (await db.query("select public.sb_v11_get_video_page_draft() as data")).rows[0].data;
const save=async(rev,title,ids)=>(await db.query("select public.sb_v11_save_video_page_draft($1,$2,$3) as data",[rev,title,ids])).rows[0].data;
test("owner can save and reopen the exact ordered stable IDs in a fresh request; visitor page stays unchanged",async()=>{
 await actor(owner);assert.deepEqual(await read(),{draft:null});
 const x=await save(0,"First page",[b,a]);assert.equal(x.draft.revision,1);assert.deepEqual(x.draft.movieIds,[b,a]);
 await actor(owner);assert.deepEqual(await read(),x);
 await db.exec("reset role");assert.equal((await db.query("select html from public.sb_site_pages")).rows[0].html,"previous public HTML");
});
test("other owner has a separate draft; guest, member, anonymous Auth and direct storage reads are denied",async()=>{
 await actor(other);assert.deepEqual(await read(),{draft:null});assert.equal((await save(0,"Other page",[c])).draft.title,"Other page");
 await assert.rejects(db.query("select * from sb_v11_draft_private.video_page_draft"),e=>e.code==="42501");
 await actor(owner);assert.equal((await read()).draft.title,"First page");
 for(const [id,role,anon] of [[null,"anon",false],[member,"authenticated",false],[owner,"authenticated",true],[owner,"service_role",false]]){
  await actor(id,role,anon);await assert.rejects(read(),e=>e.code==="42501");await assert.rejects(save(0,"Disallowed",[]),e=>e.code==="42501");
 }
});
test("stale edits, other owners' titles, duplicates and invalid inputs do not overwrite a current draft",async()=>{
 await actor(owner);
 assert.deepEqual(await save(0,"Duplicate create",[a]),{conflict:true});
 const x=await save(1,"Second page",[a,b]);assert.equal(x.draft.revision,2);
 assert.deepEqual(await save(1,"Outdated page",[b,a]),{conflict:true});
 for(const ids of [[c],[a,a],[null],null,[[a],[b]]])await assert.rejects(save(2,"Rejected",ids));
 await assert.rejects(save(2,"",[]),e=>e.code==="22023");
 assert.deepEqual(await read(),x);
});
test("withdrawn media is unavailable without losing draft placement; suspended accounts stop reading and writing",async()=>{
 await db.exec("reset role; update public.sb_movies set status='draft' where id='"+b+"';");
 await actor(owner);const x=await read();assert.deepEqual(x.draft.movieIds,[a,b]);assert.deepEqual(x.draft.availableMovieIds,[a]);
 await assert.rejects(save(2,"Do not save unavailable video",[b]),e=>e.code==="22023");
 await db.exec("reset role; update public.sb_profiles set account_status='suspended' where id='"+owner+"';");
 await actor(owner);await assert.rejects(read(),e=>e.code==="42501");await assert.rejects(save(2,"No save",[a]),e=>e.code==="42501");
});
test("browser sends only draft fields and drops a result when the account session changes",async()=>{
 const calls=[],session={token:"fixture.one.token",until:Date.now()+90000};let current={...session},release;
 const client=createAccountDraftClient({project:"https://fixture.supabase.co",apiKey:"sb_publishable_fixture",currentSession:()=>current,fetcher:async(u,o)=>{calls.push([u,o]);return new Promise(r=>{release=r;});}});
 const result=client.save({expectedRevision:0,title:"New draft",movieIds:[a]});
 assert.deepEqual(JSON.parse(calls[0][1].body),{expected_revision:0,draft_title:"New draft",ordered_movie_ids:[a]});
 current={...session,token:"fixture.two.token"};release(Response.json({draft:null}));assert.deepEqual(await result,{denied:true});
 current=null;assert.deepEqual(await client.read(),{denied:true});assert.equal(calls.length,1);
});
test("browser preserves a revision conflict and rejects an unexpected response with a playback URL",async()=>{
 const config={project:"https://fixture.supabase.co",apiKey:"sb_publishable_fixture",currentSession:()=>({token:"fixture.one.token",until:future})},future=Date.now()+90000;
 const conflict=createAccountDraftClient({...config,fetcher:async()=>Response.json({conflict:true})});
 assert.deepEqual(await conflict.save({expectedRevision:1,title:"Draft",movieIds:[a]}),{conflict:true});
 const malformed=createAccountDraftClient({...config,fetcher:async()=>Response.json({draft:{revision:1,title:"Draft",movieIds:[a],availableMovieIds:[a],savedAt:new Date().toISOString(),url:"untrusted"}})});
 await assert.rejects(malformed.read(),/Invalid private draft response/);
});
test("pause removes both public and internal call access without deleting existing drafts",async()=>{
 await db.exec("reset role;");
 const before=(await db.query("select count(*)::int as n from sb_v11_draft_private.video_page_draft")).rows[0].n;
 const pause=readFileSync(new URL("./pause-account-drafts-candidate.sql",import.meta.url),"utf8");
 await db.exec(pause);
 await actor(other);await assert.rejects(read(),e=>e.code==="42501");
 await assert.rejects(db.query("select sb_v11_draft_private.read_own()"),e=>e.code==="42501");
 await db.exec("reset role;");
 assert.equal((await db.query("select count(*)::int as n from sb_v11_draft_private.video_page_draft")).rows[0].n,before);
});
test.after(async()=>{await db.close();});
