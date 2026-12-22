import {paintLayers,configureLayers} from './layers.mjs';
export function cropBox(x,y,w,h){
 const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,Number.isFinite(n)?n:lo));
 w=clamp(w,5,100);h=clamp(h,5,100);return {x:clamp(x,0,100-w),y:clamp(y,0,100-h),w,h};
}
export function cropPixels(box,w,h){
 const a=Math.min(w-1,Math.floor(w*box.x/100)),b=Math.min(h-1,Math.floor(h*box.y/100));
 const r=Math.min(w,Math.max(a+1,Math.round(w*(box.x+box.w)/100))),t=Math.min(h,Math.max(b+1,Math.round(h*(box.y+box.h)/100)));
 return [a,b,r-a,t-b];
}
export function drawEdited(ctx,image,rect,w,h,e,opaque=false){
 const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,Number(x)));
 ctx.clearRect(0,0,w,h);ctx.imageSmoothingQuality='high';ctx.drawImage(image,...rect,0,0,w,h);
 const bright=clamp(e.brightness,20,180)/100,contrast=clamp(e.contrast,40,160)/100,alpha=clamp(e.opacity,0,100)/100,sharp=clamp(e.sharpness,0,100)/250;
 if(bright!==1||contrast!==1||alpha!==1||sharp!==0){
  const data=ctx.getImageData(0,0,w,h),pixels=data.data,source=sharp?new Uint8ClampedArray(pixels):pixels;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const p=(y*w+x)*4;
   for(let k=0;k<3;k++){
    const centre=source[p+k];let v=centre;
    if(sharp&&source[p+3]){
     const l=x>0&&source[p-1]?source[p-4+k]:centre,r=x<w-1&&source[p+7]?source[p+4+k]:centre;
     const t=y>0&&source[p-w*4+3]?source[p-w*4+k]:centre,b=y<h-1&&source[p+w*4+3]?source[p+w*4+k]:centre;
     v+=sharp*(4*centre-l-r-t-b);
    }
    pixels[p+k]=((v-128)*contrast+128)*bright;
   }
   pixels[p+3]=pixels[p+3]*alpha;
  }
  ctx.putImageData(data,0,0);
 }
 if(opaque){ctx.globalCompositeOperation='destination-over';ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='source-over';}
}
export function mountImageEditor(d,loadSample){
 const $=id=>d.getElementById(id),canvas=$('crop-view'),overlay=$('crop-outline'),preview=$('adjusted-view'),panel=$('image-editor'),note=$('editor-note'),file=$('art-file');
 const fields=['left','top','width','height'],effects=['brightness','contrast','opacity','sharpness'];
 const base={brightness:100,contrast:100,opacity:100,sharpness:0};
 let box=cropBox(0,0,100,100),image=null,selected=null,sequence=0,frame=0,drag=null;
 const state=()=>Object.fromEntries(effects.map(k=>[k,Number($('adjust-'+k).value)]));
 const layers=configureLayers(d,preview,()=>paint());
 const reset=()=>{layers.reset();box=cropBox(0,0,100,100);for(const k of effects)$('adjust-'+k).value=base[k];paint();};
 const paint=()=>{
  if(!image)return;
  const style=overlay.style;style.left=box.x+'%';style.top=box.y+'%';style.width=box.w+'%';style.height=box.h+'%';
  fields.forEach((key,i)=>{$('crop-'+key).value=Object.values(box)[i];});
  const adjustments=state();for(const k of effects)$('value-'+k).textContent=adjustments[k]+'%';
  cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{
   if(!image)return;
   const rect=cropPixels(box,image.width,image.height),ratio=Math.min(1,320/rect[2],240/rect[3]);
   preview.width=Math.max(1,Math.round(rect[2]*ratio));preview.height=Math.max(1,Math.round(rect[3]*ratio));
   $('crop-size').textContent='Selected area: '+rect[2]+' × '+rect[3]+' pixels, before export sizing.';
   const ctx=preview.getContext('2d',{willReadFrequently:true});
   drawEdited(ctx,image,rect,preview.width,preview.height,adjustments);
   paintLayers(ctx,preview.width,preview.height,layers.read(),$('art-format').value==='image/jpeg');
  });
 };
 async function open(blob,token){
  if(!blob)return;
  if(!['image/png','image/jpeg','image/webp'].includes(blob.type)||blob.size>12*1048576)throw Error('Choose a PNG, JPEG or WebP under 12 MiB.');
  const pic=await createImageBitmap(blob);
  if(token!==sequence){pic.close();return;}
  if(pic.width>12000||pic.height>12000||pic.width*pic.height>32000000){pic.close();throw Error('Choose an image under 32 megapixels.');}
  selected=blob;image=pic;panel.hidden=false;
  const scale=Math.min(1,520/pic.width,330/pic.height);
  canvas.width=Math.max(1,Math.round(pic.width*scale));canvas.height=Math.max(1,Math.round(pic.height*scale));
  canvas.getContext('2d').drawImage(pic,0,0,canvas.width,canvas.height);reset();note.textContent='Image ready to edit.';
 }
 const clear=()=>{sequence++;cancelAnimationFrame(frame);image?.close();image=null;selected=null;drag=null;panel.hidden=true;note.textContent='';};
 async function load(isSample){
  clear();const token=sequence;note.textContent='Opening image…';
  try{const f=isSample?await loadSample():file.files[0];if(token!==sequence)return;
   if(!f){note.textContent='';return;}if(isSample)file.value='';
   await open(f,token);
  }catch(e){if(token===sequence)note.textContent=e.message||'Could not open that image.';}
 }
 file.addEventListener('change',()=>void load(false));$('edit-sample').onclick=()=>void load(true);
 for(const k of effects)$('adjust-'+k).addEventListener('input',paint);
 for(const k of fields)$('crop-'+k).addEventListener('change',()=>{box=cropBox(...fields.map(key=>Number($('crop-'+key).value)));paint();});
 $('art-format').addEventListener('change',paint);$('edit-reset').onclick=reset;
 const frameNode=$('crop-frame');
 function at(e){const a=frameNode.getBoundingClientRect();return [(e.clientX-a.left)*100/a.width,(e.clientY-a.top)*100/a.height];}
 frameNode.onpointerdown=e=>{
  if(!image||e.button!==0)return;const [x,y]=at(e),mode=e.target.id==='crop-handle'?'resize':e.target===overlay?'move':'draw';
  drag={x,y,mode,base:{...box}};frameNode.setPointerCapture(e.pointerId);e.preventDefault();
 };
 frameNode.onpointermove=e=>{
  if(!drag)return;const [x,y]=at(e),a=drag.base;
  if(drag.mode==='move')box=cropBox(Math.round(a.x+x-drag.x),Math.round(a.y+y-drag.y),a.w,a.h);
  if(drag.mode==='resize')box=cropBox(a.x,a.y,Math.min(100-a.x,Math.round(x-a.x)),Math.min(100-a.y,Math.round(y-a.y)));
  if(drag.mode==='draw')box=cropBox(Math.round(Math.min(x,drag.x)),Math.round(Math.min(y,drag.y)),Math.round(Math.abs(x-drag.x)),Math.round(Math.abs(y-drag.y)));
  paint();
 };
 frameNode.onpointerup=frameNode.onpointercancel=()=>{drag=null;};
 return {selection:()=>selected?{file:selected,box:{...box},effects:state(),layers:layers.read()}:null,clear};
}
