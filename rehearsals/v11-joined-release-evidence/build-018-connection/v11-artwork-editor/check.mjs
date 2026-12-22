import assert from 'node:assert/strict';import {test} from 'node:test';import {createHash} from 'node:crypto';
import {cropBox,cropPixels,drawEdited} from './editor.mjs';import {artworkSize} from './logic.mjs';import {script,route} from './page.mjs';
import base from '../v11-artwork-prep/candidate/dist/server/index.js';import next from './candidate/dist/server/index.js';import assets from './candidate/dist/server/preview018-assets.mjs';
test('Crop fits in image, is never zero, and exports the selected area',()=>{
 assert.deepEqual(cropBox(90,-2,40,45),{x:60,y:0,w:40,h:45});assert.deepEqual(cropPixels(cropBox(25,20,50,60),1600,2400),[400,480,800,1440]);assert.deepEqual(artworkSize(800,1440,'poster'),[800,1440]);assert.deepEqual(cropPixels(cropBox(0,0,5,5),1,1),[0,0,1,1]);
});
function fake(array){
 const data={data:new Uint8ClampedArray(array)};let rect,destOver=false;
 return {record:()=>({data:[...data.data],rect,destOver}),clearRect(){},drawImage:(...x)=>{rect=x.slice(1);},getImageData:()=>data,putImageData:()=>{},fillRect(){destOver=this.globalCompositeOperation==='destination-over'&&this.fillStyle==='#fff';}};
}
const defaults={brightness:100,contrast:100,opacity:100,sharpness:0};
test('Brightness, contrast and alpha are actually applied; JPEG composites onto white afterwards',()=>{
 const ctx=fake([100,50,200,200]);drawEdited(ctx,{},[1,2,3,4],1,1,{...defaults,brightness:150,opacity:50},true);
 assert.deepEqual(ctx.record(),{data:[150,75,255,100],rect:[1,2,3,4,0,0,1,1],destOver:true});
 const c=fake([100,150,128,255]);drawEdited(c,{},[0,0,1,1],1,1,{...defaults,contrast:150});assert.deepEqual(c.record().data,[86,161,128,255]);
});
test('Sharpness enhances a light pixel on a darker edge without modifying alpha',()=>{
 const c=fake([100,100,100,255,200,200,200,255,100,100,100,255]);
 drawEdited(c,{},[0,0,3,1],3,1,{...defaults,sharpness:50});assert.deepEqual(c.record().data,[80,80,80,255,240,240,240,255,80,80,80,255]);
});
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/';
const req=(name,auth=true,method='GET')=>new Request(origin+name,{method,headers:auth?{'oai-authenticated-user-id':'fixture'}:{}});
test('Only Artwork Prep changes; private and no network preserved, script hash verified',async()=>{
 const r=await next.fetch(req(route));assert.equal(r.status,200);assert.equal((await next.fetch(req(route,false))).status,401);assert.equal((await next.fetch(req(route,true,'POST'))).status,405);
 const c=r.headers.get('content-security-policy');assert.match(c,/connect-src 'none'/);assert(c.includes("'sha256-"+createHash('sha256').update(script).digest('base64')+"'"));
 const html=await r.text();assert.match(html,/Edit sample poster/);assert.match(html,/Try a sample poster/);assert.match(html,/Download prepared copy/);assert.doesNotMatch(script,/fetch\(|localStorage|sessionStorage/);
 for(const name of [...Object.keys(assets).filter(k=>k.endsWith('.html')),'stream-bandit-tools-v11.0.001-build-018-test.html','stream-bandit-future-pricing-v11.0.001-build-018-test.html']){
  const a=await base.fetch(req(name)),b=await next.fetch(req(name));assert.deepEqual([...a.headers],[...b.headers],name);assert.equal(await a.text(),await b.text(),name);
 }
});
