import {makeMediaRead} from './media-read.mjs';import {makeTitlePlayback} from './title-playback.mjs';import assert from 'node:assert/strict';
export const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',project='https://xzxqfrvqdgkzwujbkdbk.supabase.co',id='11111111-1111-4111-8111-111111111111',uid='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',title='Fictional title',sourceURL='https://www.youtube.com/watch?v=AAABBBccc11';
export function fixture(){let mode='external',denied=false,unexpected=false;const calls=[];
const fetcher=async(raw,opts={})=>{const u=new URL(raw);calls.push(u.origin+u.pathname);if(u.origin===project){
 if(u.pathname==='/auth/v1/user')return denied?Response.json({}, {status:401}):Response.json({id:uid,is_anonymous:false});
 if(u.pathname==='/rest/v1/rpc/sb_is_owner')return Response.json(true);
 if(u.pathname==='/rest/v1/sb_profiles')return Response.json([{id:uid,account_status:'active'}]);
 if(u.pathname==='/rest/v1/sb_movies'){assert.equal(u.searchParams.get('id'),'eq.'+id);const isMux=mode==='mux';if(u.searchParams.get('source_type')==='eq.url'&&isMux)return Response.json([]);if(mode==='missing')return Response.json([]);return Response.json([{id,title,status:'published',source_type:isMux?'mux':'url',video_url:isMux?'https://stream.mux.com/legacyFixture.m3u8':mode==='blocked'?'https://unapproved.invalid/example.mp4':sourceURL,mux_playback_url:isMux?'https://stream.mux.com/legacyFixture.m3u8':null,owner_id:uid,duration_seconds:90}]);}
 }
 if(u.origin==='https://api.mux.com'){
  if(u.pathname==='/system/v1/whoami')return Response.json({data:{environment_type:'production',environment_id:'fictionalEnv',organization_id:'fictionalOrg',permissions:['video:read']}});
  if(u.pathname==='/video/v1/assets/fictionalAsset')return Response.json({data:{id:'fictionalAsset',status:'ready',duration:90,playback_ids:[{id:'legacyFixture',policy:'public'},{id:'signedFixture',policy:'signed'}]}});
 }
 unexpected=true;throw Error('Unexpected origin or route '+u.origin+u.pathname);
};
const media=makeMediaRead({projectUrl:project,anonKey:'fictional',fetcher}),mux=makeTitlePlayback({projectUrl:project,anonKey:'fictional',enabled:true,bindingsJson:JSON.stringify({[id]:{assetId:'fictionalAsset',legacyId:'legacyFixture',signedId:'signedFixture',status:'published'}}),environmentId:'fictionalEnv',organizationId:'fictionalOrg',tokenId:'fixtureToken',tokenSecret:'fixtureSecret',keyId:'fixtureKey',privateKey:'unused',fetcher});
return {calls,media,mux,set(v){mode=v;denied=false;},deny(){denied=true;},check(){assert(!unexpected);assert(!calls.some(x=>x.includes('stream.mux.com')||x.includes('youtube.com')));}};
}
