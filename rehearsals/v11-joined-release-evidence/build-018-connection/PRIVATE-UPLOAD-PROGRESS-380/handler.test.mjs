import test from 'node:test';import assert from 'node:assert/strict';import {privateUploadProgressPath,makePrivateUploadProgressHandler} from './private-upload-progress380.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',projectUrl='https://xzxqfrvqdgkzwujbkdbk.supabase.co',A='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',M='11111111-1111-4111-8111-111111111111',source='a'.repeat(64);
test('private source-bound progress handler requires scoped owner, exact revision and validated reply; no media credentials',async()=>{
 let active=true,version=source,revision=0,position=null,calls=0,bad=false;
 const fetcher=async(url,opts)=>{const u=new URL(url);if(u.pathname==='/auth/v1/user')return Response.json({id:A,is_anonymous:false});if(u.pathname.endsWith('/rpc/sb_is_owner'))return Response.json(active);if(u.pathname.endsWith('/sb_profiles'))return Response.json([{id:A,account_status:'active'}]);
 assert.equal(u.pathname,'/rest/v1/rpc/sb_v11_own_private_upload_progress');const x=JSON.parse(opts.body);calls++;assert.equal(x.p_movie,M);if(x.p_action!=='read'){if(x.p_revision!==revision||x.p_source!==version)return Response.json({}, {status:409});revision++;position=x.p_action==='remove'?null:{seconds:x.p_seconds,finished:x.p_finished,lastWatchedAt:'2026-12-26T15:00:00Z'};}
 return Response.json({ok:true,movieId:M,sourceVersion:version,revision,position,...(bad?{raw:'unexpected'}:{})});};
 const h=makePrivateUploadProgressHandler({origin,projectUrl,publishableKey:'sb_publishable_fixture',isVisitor:r=>!!r.headers.get('oai-authenticated-user-id'),fetcher});
 const call=async(v,extra={})=>{const r=await h(new Request(origin+privateUploadProgressPath,{method:'POST',headers:{origin,authorization:'Bearer a.b.c','content-type':'application/json','oai-authenticated-user-id':'fixture',...extra},body:JSON.stringify(v)}));return [r.status,await r.json()]};
 const read={action:'read',movieId:M},save={action:'save',movieId:M,revision:0,sourceVersion:source,seconds:22,finished:false};
 assert.equal((await call(read))[1].position,null);assert.equal((await call({...save,actorId:A}))[0],400);assert.equal((await call(save))[1].position.seconds,22);assert.equal((await call(save))[0],409);assert.equal((await call(read))[1].revision,1);
 version='b'.repeat(64);position=null;assert.equal((await call({...save,revision:1}))[0],409);assert.equal((await call(read))[1].position,null);assert.equal((await call({...save,revision:1,sourceVersion:version}))[1].revision,2);
 assert.equal((await call({action:'remove',movieId:M,revision:2,sourceVersion:version,confirm:false}))[0],400);assert.equal((await call({action:'remove',movieId:M,revision:2,sourceVersion:version,confirm:true}))[1].position,null);
 bad=true;assert.equal((await call(read))[0],503);bad=false;active=false;let before=calls;assert.equal((await call(read))[0],403);assert.equal(calls,before);assert.equal((await call(read,{'oai-authenticated-user-id':''}))[0],401);
});
