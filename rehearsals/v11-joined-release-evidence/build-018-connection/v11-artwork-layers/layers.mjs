export function paintLayers(ctx,w,h,layers,opaque=false){
 const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,Number(x)||0));
 const colour=(s,fallback)=>/^#[0-9a-f]{6}$/i.test(s)?s:fallback;
 const cap=Math.min(w,h);
 for(const stroke of layers?.strokes??[]){
  const p=stroke.points;if(!p?.length)continue;
  const c=colour(stroke.color,'#ffe44b'),size=Math.max(1,cap*clamp(stroke.size,1,25)/100),erase=stroke.mode==='cutout';
  ctx.save();
  ctx.globalCompositeOperation=erase?'destination-out':'source-over';ctx.globalAlpha=stroke.mode==='marker'?.4:1;
  ctx.fillStyle=ctx.strokeStyle=c;ctx.lineWidth=size;ctx.lineJoin=ctx.lineCap='round';
  if(stroke.mode==='glow'){ctx.shadowColor=c;ctx.shadowBlur=size*1.1;}
  ctx.beginPath();
  if(p.length===1){ctx.arc(p[0].x*w,p[0].y*h,size/2,0,Math.PI*2);ctx.fill();}
  else{ctx.moveTo(p[0].x*w,p[0].y*h);for(const q of p.slice(1))ctx.lineTo(q.x*w,q.y*h);ctx.stroke();}
  ctx.restore();
 }
 for(const t of layers?.texts??[]){
  const size=Math.max(6,cap*clamp(t.size,2,24)/100),x=w*clamp(t.x,0,95)/100,y=h*clamp(t.y,0,95)/100;
  if(!t.text)continue;
  ctx.save();ctx.font='700 '+size+'px '+(t.font==='serif'?'serif':t.font==='mono'?'monospace':'system-ui, sans-serif');ctx.textBaseline='top';
  const max=Math.max(1,w-x),metrics=ctx.measureText(t.text),space=Math.min(size*.45,max/8);
  if(t.badge){ctx.fillStyle=colour(t.background,'#152750');ctx.beginPath();
   ctx.roundRect(x,y,Math.min(max,metrics.width+space*2),size*1.4,Math.max(0,Math.min(size*.2,space)));ctx.fill();}
  ctx.fillStyle=colour(t.color,'#ffffff');ctx.fillText(t.text,x+(t.badge?space:0),y+(t.badge?size*.16:0),t.badge?Math.max(1,max-space*2):max);
  ctx.restore();
 }
 if(opaque){ctx.save();ctx.globalCompositeOperation='destination-over';ctx.fillStyle='#ffffff';ctx.fillRect(0,0,w,h);ctx.restore();}
}
export function configureLayers(d,preview,refresh){
 const $=id=>d.getElementById(id),picker=$('text-layer'),title=$('layer-text'),note=$('layer-status');
 let texts=[],strokes=[],drag=null,seq=0;
 const current=()=>texts.find(t=>String(t.id)===picker.value);
 const list=(select='')=>{
  const opt=(value,text)=>{const o=d.createElement('option');o.value=value;o.textContent=text;return o;};
  picker.replaceChildren(opt('','New text layer'),...texts.map(t=>opt(String(t.id),t.text.slice(0,40))));
  picker.value=select;$('text-delete').disabled=!select;
 };
 const fill=t=>{
  title.value=t?.text??'';$('text-color').value=t?.color??'#ffffff';$('text-size').value=t?.size??8;
  $('text-x').value=t?.x??8;$('text-y').value=t?.y??15;$('text-font').value=t?.font??'sans';$('text-badge').checked=!!t?.badge;$('text-back').value=t?.background??'#152750';
 };
 const values=()=>({text:title.value.trim().slice(0,120),color:$('text-color').value,size:Number($('text-size').value),x:Number($('text-x').value),y:Number($('text-y').value),font:$('text-font').value,badge:$('text-badge').checked,background:$('text-back').value});
 picker.onchange=()=>{fill(current());$('text-delete').disabled=!current();};
 $('text-apply').onclick=()=>{
  const t=values(),existing=current();if(!t.text){note.textContent='Enter some text first.';return;}
  if(!existing&&texts.length>=12){note.textContent='This image has 12 text layers. Edit or remove one first.';return;}
  const id=existing?.id??++seq;
  if(existing)texts=texts.map(x=>x.id===id?{...t,id}:x);else texts.push({...t,id});
  list(String(id));note.textContent=existing?'Text layer updated.':'Text layer added. Choose New text layer to add another.';refresh();
 };
 $('text-delete').onclick=()=>{const x=current();if(!x)return;texts=texts.filter(t=>t.id!==x.id);list();fill(null);note.textContent='Text layer removed.';refresh();};
 const point=e=>{const r=preview.getBoundingClientRect();return {x:Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),y:Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))};};
 $('brush-mode').onchange=()=>{preview.classList.toggle('draw-mode',$('brush-mode').value!=='off');};
 preview.onpointerdown=e=>{
  const mode=$('brush-mode').value;if(mode==='off'||e.button!==0)return;
  if(strokes.length>=80){note.textContent='Undo a stroke before adding more.';return;}
  drag={mode,color:$('brush-color').value,size:Number($('brush-size').value),points:[point(e)]};strokes.push(drag);
  preview.setPointerCapture(e.pointerId);e.preventDefault();refresh();
 };
 preview.onpointermove=e=>{
  if(!drag)return;const p=point(e),prior=drag.points.at(-1);
  if(Math.hypot(prior.x-p.x,prior.y-p.y)>.003&&drag.points.length<600){drag.points.push(p);refresh();}
 };
 preview.onpointerup=preview.onpointercancel=()=>{if(drag)note.textContent=drag.mode==='cutout'?'Cutout applied. PNG and WebP keep it transparent.':'Stroke added.';drag=null;};
 $('undo-stroke').onclick=()=>{drag=null;if(strokes.length){strokes.pop();note.textContent='Last stroke undone.';refresh();}else note.textContent='No strokes to undo.';};
 return {read:()=>structuredClone({texts,strokes}),reset:()=>{texts=[];strokes=[];drag=null;list();fill(null);$('brush-mode').value='off';preview.classList.remove('draw-mode');note.textContent='';}};
}
