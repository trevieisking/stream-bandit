import assert from 'node:assert/strict';import {test} from 'node:test';import {createHash} from 'node:crypto';import {paintLayers} from './layers.mjs';import {script,route} from './page.mjs';
import base from '../v11-artwork-editor/candidate/dist/server/index.js';import next from './candidate/dist/server/index.js';import assets from './candidate/dist/server/preview018-assets.mjs';
function fake(){const calls=[];const s={get log(){return calls;},measureText:()=>({width:18}),roundRect(...args){calls.push(['roundRect',...args]);},fillText(...args){calls.push(['text',this.fillStyle,...args]);},stroke(){calls.push(['stroke',this.globalCompositeOperation,this.lineWidth,this.strokeStyle,this.globalAlpha]);},fill(){calls.push(['fill',this.globalCompositeOperation,this.fillStyle]);},fillRect(){calls.push(['background',this.globalCompositeOperation,this.fillStyle]);}};for(const f of ['save','restore','beginPath','moveTo','lineTo','arc'])s[f]=()=>{};return s;}
test('coloured and positioned text is drawn as text, with optional badge and no clickable HTML',()=>{
 const s=fake();paintLayers(s,400,200,{texts:[{text:'Next episode',x:15,y:40,size:10,badge:true,color:'#00ffff',background:'#000000'}]});
 assert.equal(s.log[0][0],'roundRect');assert.deepEqual(s.log[1],['fill',undefined,'#000000']);assert.deepEqual(s.log[2].slice(0,3),['text','#00ffff','Next episode']);assert(s.log[2][3]>60);
});
test('pen, translucent marker and true alpha-cutout are distinct; JPEG white is applied last',()=>{
 const s=fake(),points=[{x:0.2,y:0.4},{x:0.2,y:0.6}];
 paintLayers(s,400,200,{strokes:['pen','marker','cutout'].map(mode=>({mode,color:'#123456',points,size:4}))},true);
 assert.deepEqual(s.log,[['stroke','source-over',8,'#123456',1],['stroke','source-over',8,'#123456',.4],['stroke','destination-out',8,'#123456',1],['background','destination-over','#ffffff']]);
});
const root='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/';
const req=(p,a=true)=>new Request(root+p,{headers:a?{'oai-authenticated-user-id':'fixture'}:{}});
test('Only Artwork Prep changes, preserving exact privacy, CSP, old editing controls and other pages',async()=>{
 const b=await next.fetch(req(route));assert.equal((await next.fetch(req(route,false))).status,401);
 const c=b.headers.get('content-security-policy');assert.match(c,/connect-src 'none'/);
 assert(c.includes("'sha256-"+createHash('sha256').update(script).digest('base64')+"'"));
 const h=await b.text();for(const item of ['Edit sample poster','Reset edits','Brightness','Contrast','Opacity','Sharpness','Apply text layer','Cutout brush','Undo last stroke'])assert(h.includes(item),item);
 assert.doesNotMatch(h,/<a[^>]+href="https?:/i);
 for(const p of [...Object.keys(assets).filter(k=>k.endsWith('.html')),'stream-bandit-tools-v11.0.001-build-018-test.html','stream-bandit-future-pricing-v11.0.001-build-018-test.html']){
  const x=await base.fetch(req(p)),y=await next.fetch(req(p));assert.deepEqual([...x.headers],[...y.headers],p);assert.equal(await x.text(),await y.text(),p);
 }
});
