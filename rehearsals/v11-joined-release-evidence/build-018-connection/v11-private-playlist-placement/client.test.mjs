import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createPrivatePlaylistClient,addAfterVideoSave,playlistField} from './client.mjs';
const id='11111111-1111-4111-8111-111111111111',p='22222222-2222-4222-8222-222222222222',alien='33333333-3333-4333-8333-333333333333';
test('never places an unsaved or failed upload; a failed destination does not rerun the video save',async()=>{
 let count=0;const client={set:async()=>{count++;throw Error('no longer private');}},selected={id:p,name:'Private'};
 assert.deepEqual(await addAfterVideoSave({saved:{ok:false,item:{id}},selected,client}),{placement:'skipped'});assert.equal(count,0);
 const video={ok:true,item:{id,title:'Original'}};
 assert.deepEqual(await addAfterVideoSave({saved:video,selected,client}),{placement:'unconfirmed'});
 assert.equal(count,1);assert.deepEqual(video,{ok:true,item:{id,title:'Original'}});
});
test('override or stale session cannot confirm a placement; exact response contains no media grant',async()=>{
 let session={token:'fixture.first.token'},done,calls=[];
 const feature=createPrivatePlaylistClient({project:'https://fixture.invalid',key:'test',active:()=>true,readSession:()=>session,fetcher:(u,o)=>{calls.push([u,JSON.parse(o.body)]);return new Promise(resolve=>done=resolve);}});
 const set=feature.set(id,p);session=null;done(Response.json({movieId:id,playlistId:p,added:true}));assert.equal(await set,null);
 assert.deepEqual(calls,[['https://fixture.invalid/rest/v1/rpc/sb_v11_private_playlist_set',{movie_id:id,playlist_id:p,added:true}]]);
 session={token:'new.fixture.token'};const wrong=feature.set(id,p);done(Response.json({movieId:id,playlistId:alien,added:true}));await assert.rejects(wrong,/invalid/);
 const privateItems=feature.items(p);done(Response.json({items:[{id,title:'Fixture',stream:'not-allowed'}]}));await assert.rejects(privateItems,/invalid/);
});
test('both modes load options in a select without storing before save and discard stale destinations',async()=>{
 const tags=[];const make=(tag,text='')=>{const n={tag,textContent:text,value:'',children:[],append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x;},setAttribute(){}};tags.push(n);return n;};
 let opts=[{id:p,name:'Private',added:false}],calls=[];
 const c={options:async id=>{calls.push(id);return {playlists:opts}}};
 const upload=playlistField({client:c,make}),edit=playlistField({client:c,make,movieId:id});
 await upload.fill();await edit.fill();assert.deepEqual(calls,[null,id]);
 const picker=upload.label.children[0];picker.value=p;assert.equal(upload.selected().id,p);
 const saved=await addAfterVideoSave({saved:{ok:true,item:{id}},selected:upload.selected(),client:{set:async(m,l)=>{assert.equal(m,id);assert.equal(l,p);return {added:true};}}});
 assert.deepEqual(saved,{placement:'added',name:'Private',playlistId:p});
 opts=[];await upload.fill();assert.equal(upload.selected(),null);assert(picker.disabled);
});
