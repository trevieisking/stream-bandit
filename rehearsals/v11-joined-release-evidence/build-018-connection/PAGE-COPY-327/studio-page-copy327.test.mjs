import test from 'node:test';import assert from 'node:assert/strict';import {copyPageBlocks,pageCopyScript} from '../dist/server/studio-page-copy018.mjs';
test('duplicate copies exact block order, new block IDs but identical referenced forms/media; no SEO or receipt data',()=>{
 const p={id:'page',seo:{slug:'old'},placed:['f'],blocks:[{type:'heading',id:'old-text',text:'Hello'},{type:'form',id:'f'},{type:'draft-video',id:'old-video',sourceId:'movie'},{type:'draft-playlist',id:'old-list',sourceId:'playlist'},{type:'host',id:'host'}]};let n=0;
 assert.deepEqual(copyPageBlocks(p,()=>String(++n)),[{id:'1',type:'heading',text:'Hello'},{type:'form',id:'f'},{id:'2',type:'draft-video',sourceId:'movie'},{id:'3',type:'draft-playlist',sourceId:'playlist'},{id:'4',type:'host'}]);
 assert.equal(p.blocks[0].id,'old-text');assert.deepEqual(copyPageBlocks({placed:['a','b']},()=>{throw Error('unexpected')}),[{type:'form',id:'a'},{type:'form',id:'b'}]);assert.throws(()=>copyPageBlocks({blocks:[{type:'unknown'}]},()=>''));assert.ok(pageCopyScript.includes('inMenu:false,blocks:copied'));
});
