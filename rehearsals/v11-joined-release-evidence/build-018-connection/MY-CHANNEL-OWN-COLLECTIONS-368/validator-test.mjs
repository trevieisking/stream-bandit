import assert from 'node:assert/strict';import {ownCollectionRows} from './candidate/dist/server/my-channel-own-collections368.mjs';
const A='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',B='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',C='cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const row=(id,name='Same title',own=true)=>({id,name,own,items:[],description:'not copied'});
assert.deepEqual(ownCollectionRows({ok:true,collections:[row(A),row(B),row(C,'Foreign',false)]}),[{id:A,name:'Same title',own:true},{id:B,name:'Same title',own:true}]);
assert.deepEqual(ownCollectionRows({ok:true,collections:[row(C,'Foreign',false)]}),[]);
for(const d of [{ok:false,collections:[]},{ok:true,collections:[row(A),row(A.toUpperCase())]},{ok:true,collections:[row('invalid')]},{ok:true,collections:[row(A,'  ')]},{ok:true,collections:[row(A,'x'.repeat(201))]},{ok:true,collections:[row(A,'x','true')]}])assert.throws(()=>ownCollectionRows(d),/Unverified collections/);
console.log('PASS exact owned collection projection, case-insensitive duplicate denial, same name distinct IDs, malformed/foreign boundaries');
