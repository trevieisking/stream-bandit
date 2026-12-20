import assert from 'node:assert/strict';
import {test} from 'node:test';
import {makeUploadTarget} from './upload-target.mjs';
const origin='https://v11-rehearsal-upload-fixture.mux.com'; // fictional hostname, never contacted
const bucket='video-storage-test1-uploads', id='FixtureUpload123';
const route='/'+bucket+'/'+id+'?Signature=sample&Expires=1610112458';
test('exact isolated vendor origin pin, no fallback, approved path and signature shape',()=>{
 const legacy=makeUploadTarget({bucket});
 const strict=makeUploadTarget({bucket,approvedMuxUploadOrigin:origin});
 assert.equal(legacy('https://storage.googleapis.com'+route,id),'https://storage.googleapis.com'+route);
 assert.equal(legacy(origin+route,id),null);
 assert.equal(strict(origin+route,id),origin+route);
 for(const u of ['https://storage.googleapis.com'+route,origin+route+'&Signature=duplicate',origin+route+'#fragment',
  'https://unrelated.example'+route,'https://another-fixture.mux.com'+route,origin+route.replace(id,'WrongUploadId'),
  origin+route.replace('?Signature=sample','?Unknown=value')]){
  assert.equal(strict(u,id),null,u);
 }
});
test('a wildcard, hosted API endpoint or arbitrary URL cannot become a trusted upload destination',()=>{
 for(const pinned of ['https://*.mux.com','https://api.mux.com','https://stream.mux.com','https://image.mux.com','https://unrelated.example','https://mux.com',origin+'/','http://v11-rehearsal-upload-fixture.mux.com']){
  assert.equal(makeUploadTarget({bucket,approvedMuxUploadOrigin:pinned})(pinned+route,id),null,pinned);
 }
});
