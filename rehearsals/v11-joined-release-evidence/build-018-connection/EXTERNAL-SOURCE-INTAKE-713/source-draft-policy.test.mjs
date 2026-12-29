import assert from 'node:assert/strict';import test from 'node:test';import {parseExternalDraftLink as p,canonicalExternalDraft as c} from './source-draft-policy.mjs';
const y='AbCdEfGhI_0',v='123456789012345';
test('exact official provider canonical intake discards ordinary share metadata without network',()=>{
 const yes=['https://www.youtube.com/watch?v='+y,'https://youtu.be/'+y+'?si=fictional&t=12','https://youtube.com/shorts/'+y,'https://www.youtube-nocookie.com/embed/'+y,'https://m.youtube.com/live/'+y+'?feature=share'];
 for(const raw of yes)assert.deepEqual(p(raw),c('youtube',y),raw);
 for(const raw of ['https://vimeo.com/'+v,'https://www.vimeo.com/'+v+'/','https://player.vimeo.com/video/'+v])assert.deepEqual(p(raw),c('vimeo',v));
});
test('reject private tokens and unknown/direct/mux origins; encoded, duplicate and hostile inputs denied',()=>{
 for(const raw of [null,{},'http://youtu.be/'+y,'https://youtu.be:443/'+y,'https://youtu.be@invalid.example/'+y,'https://youtu.be.evil.example/'+y,'https://www.youtube.com/watch?v='+y+'&v='+y,'https://youtu.be/'+y+'#fragment','https://youtu.be/'+y+'?redirect=https://example.invalid','https://youtu.be/'+y+'?si=%20','https://youtu.be/x/../'+y,'https://youtu.be/'+y+'?v='+y,'https://vimeo.com/'+v+'?h=private','https://vimeo.com/'+v+'/secret','https://vimeo.com/000','https://player.vimeo.com/video/'+v+'?autoplay=1','https://stream.mux.com/fiction.m3u8','https://example.invalid/video.mp4','https://example.invalid/video.m3u8','https://127.0.0.1/video.mp4','https://youtu.be/short',' https://youtu.be/'+y,'https://%79outu.be/'+y,'https://studio.youtube.com/video/'+y+'/edit'])assert.equal(p(raw),null,String(raw));
 assert.equal(c('hls',y),null);assert.equal(c('youtube','bad'),null);
});
