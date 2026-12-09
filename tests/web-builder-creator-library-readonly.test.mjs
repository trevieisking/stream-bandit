import assert from 'node:assert/strict';
import test from 'node:test';
import { readPublishedMuxLibrary, recheckPublishedMuxMovie, choosePublishedMuxMovie } from '../web-builder-creator-library-readonly.mjs';

const OWNER = '11111111-1111-4111-8111-111111111111';
const OTHER = '22222222-2222-4222-8222-222222222222';
const MOVIE = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const gate = { checked: true, allowed: true, userId: OWNER };
const row = { id: MOVIE, title: 'Room Test', owner_id: OWNER, status: 'published', source_type: 'mux' };
function fixture({ user = OWNER, data = [row], authError, readError, throws = false } = {}) {
  const calls = [];
  const chain = {};
  for (const method of ['select','eq','or','order','limit']) chain[method] = (...args) => {
    calls.push([method,...args]);
    if (method === 'limit') {
      if (throws) throw Error('backend unavailable');
      return Promise.resolve({data,error:readError});
    }
    return chain;
  };
  return { calls, client: { auth:{ async getUser() {
    calls.push(['getUser']);
    return {error:authError,data:{user:user?{id:user}:null}};
  } }, from(table) { calls.push(['from', table]); return chain; } } };
}
test('locks without a successful existing Builder gate, before even checking the session', async () => {
  const f=fixture();
  for (const g of [undefined,{...gate,checked:false},{...gate,allowed:false},{...gate,userId:'not-an-id'}]) {
    assert.deepEqual(await readPublishedMuxLibrary(f.client,g),{state:'locked',items:[]});
  }
  assert.deepEqual(f.calls,[]);
});
test('rejects signed-out, stale or mismatched authenticated identities without querying movies', async () => {
  for (const input of [{user:null},{user:OTHER},{authError:'expired'}]) {
    const f=fixture(input);
    assert.equal((await readPublishedMuxLibrary(f.client,gate)).state,'locked');
    assert.deepEqual(f.calls,[['getUser']]);
  }
});
test('queries only identity-bound published Mux rows and never requests URLs', async () => {
  const f=fixture();
  const library=await readPublishedMuxLibrary(f.client,gate);
  assert.deepEqual(library,{state:'ready',items:[{movieId:MOVIE,title:'Room Test'}]});
  assert.deepEqual(f.calls,[
    ['getUser'],['from','sb_movies'],['select','id,title,owner_id,status,source_type,updated_at'],
    ['eq','owner_id',OWNER],['eq','status','published'],['eq','source_type','mux'],
    ['or','mux_playback_url.not.is.null,video_url.not.is.null'],
    ['order','updated_at',{ascending:false,nullsFirst:false}],['order','id',{ascending:true}],['limit',60]
  ]);
});
test('discard drafts, other owners, non-Mux records, duplicates and malformed rows', async () => {
  const f=fixture({data:[null,{...row,owner_id:OTHER},{...row,status:'draft'},{...row,source_type:'link'},
    {...row,id:'bad'},{...row,title:' '},{...row,title:' Match A '},{...row,title:'duplicate'}]});
  assert.deepEqual(await readPublishedMuxLibrary(f.client,gate),{state:'ready',items:[{movieId:MOVIE,title:'Match A'}]});
});
test('distinguishes empty from failed loads without leaking provider errors', async () => {
  assert.equal((await readPublishedMuxLibrary(fixture({data:[]}).client,gate)).state,'empty');
  for (const input of [{data:null},{readError:{message:'provider details'}},{throws:true}]) {
    assert.deepEqual(await readPublishedMuxLibrary(fixture(input).client,gate),{state:'unavailable',items:[]});
  }
});
test('only a returned movie ID can be selected; selection has no provider URL', async () => {
  const library=await readPublishedMuxLibrary(fixture().client,gate);
  assert.deepEqual(choosePublishedMuxMovie(library,MOVIE),{kind:'published-movie',movieId:MOVIE});
  assert.equal(choosePublishedMuxMovie(library,OTHER),null);
  assert.equal(choosePublishedMuxMovie({state:'locked'},MOVIE),null);
  assert.equal(choosePublishedMuxMovie(library,'https://example.test/video'),null);
});

test('rechecks a selected title by exact ID, not its rank in the recent titles', async () => {
  const f=fixture();
  assert.deepEqual(await recheckPublishedMuxMovie(f.client,gate,MOVIE),
    {state:'ready',items:[{movieId:MOVIE,title:'Room Test'}]});
  assert.deepEqual(f.calls.slice(-2),[['eq','id',MOVIE],['limit',1]]);
  assert.equal(f.calls.some(([method])=>method==='order'),false);
  for (const data of [[],[{...row,id:OTHER}],[{...row,owner_id:OTHER}],[{...row,status:'draft'}]]) {
    assert.equal((await recheckPublishedMuxMovie(fixture({data}).client,gate,MOVIE)).state,'empty');
  }
  const gone=fixture({user:OTHER});
  assert.equal((await recheckPublishedMuxMovie(gone.client,gate,MOVIE)).state,'locked');
  assert.deepEqual(gone.calls,[['getUser']]);
});
