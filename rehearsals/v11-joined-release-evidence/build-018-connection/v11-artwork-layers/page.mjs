import {paintLayers,configureLayers} from './layers.mjs';
import {cropBox,cropPixels,drawEdited,mountImageEditor} from './editor.mjs';
import {artworkSize,byteLabel,artworkEstimate,artworkFilename} from './logic.mjs';
export const route='stream-bandit-artwork-prep-v11.0.001-build-018-test.html';
function mount(d){
 const $=id=>d.getElementById(id),dialog=$('prepare-dialog'),form=$('prepare-form'),status=$('work-status'),count=$('estimate-count'),result=$('results');
 const allowed=['image/png','image/jpeg','image/webp'];let latest=0,current=null,urls=[];
 const revoke=()=>{for(const u of urls)URL.revokeObjectURL(u);urls=[];};
 const object=b=>{const u=URL.createObjectURL(b);urls.push(u);return u;};
 const cleared=()=>{latest++;editor.clear();current=null;result.hidden=true;revoke();$('download').removeAttribute('href');for(const id of ['original','prepared'])$(id).removeAttribute('src');$('art-file').value='';status.textContent='';$('create').disabled=false;$('sample').disabled=false;$('estimate-output').textContent='';};
 const blob=(c,type,quality)=>new Promise((resolve,reject)=>c.toBlob(b=>b&&b.type===type?resolve(b):reject(Error('This browser could not make that file. Try WebP or PNG.')),type,quality));
 const sample=async()=>{
  const c=d.createElement('canvas');c.width=1600;c.height=2400;
  const ctx=c.getContext('2d'),g=ctx.createLinearGradient(0,0,1600,2400);g.addColorStop(0,'#4433cc');g.addColorStop(1,'#1ca889');
  ctx.fillStyle=g;ctx.fillRect(0,0,1600,2400);
  ctx.fillStyle='#f9f9ff';ctx.fillRect(130,130,1340,22);ctx.font='bold 94px sans-serif';ctx.fillText('Sample poster',130,390);
  return new File([await blob(c,'image/png')],'sample-poster.png',{type:'image/png'});
 };
 const editor=mountImageEditor(d,sample);
 const stats=()=>{
  if(!current)return;
  try{
   const n=Number(count.value),x=artworkEstimate(current.before,current.after,n);
   $('estimate-output').textContent=n+' similar images: '+byteLabel(x.before)+' original → '+byteLabel(x.after)+' prepared. '+(x.change>0?byteLabel(x.change)+' less image storage.':x.change<0?byteLabel(-x.change)+' more: keep the original or try WebP.':'Same estimated size.')+' Not a quota or a price.';
  }catch(e){$('estimate-output').textContent=e.message;}
 };
 const show=(original,output,width,height,finalW,finalH)=>{
  revoke();
  $('original').src=object(original);const outUrl=object(output);$('prepared').src=outUrl;
  $('original-meta').textContent=width+' × '+height+' · '+byteLabel(original.size);
  $('prepared-meta').textContent=finalW+' × '+finalH+' · '+byteLabel(output.size);
  $('download').href=outUrl;$('download').download=artworkFilename(original.name,output.type);
  current={before:original.size,after:output.size};stats();result.hidden=false;
  status.textContent=output.size<original.size?'Smaller copy ready. Your original is unchanged.':'Copy ready. It isn’t smaller than the original; try another size or format.';
  $('download').focus();
 };
 async function process(fromSample){
  const edit=fromSample?null:editor.selection();
  const id=++latest,format=$('art-format').value,preset=$('art-preset').value,quality=Number($('art-quality').value)/100;
  $('create').disabled=true;$('sample').disabled=true;$('form-note').textContent='Preparing image…';
  let bitmap;
  try{
   const f=fromSample?await sample():(edit?.file??$('art-file').files[0]);if(id!==latest)return;
   if(!f)throw Error('Choose an artwork file first, or use the sample.');
   if(!allowed.includes(f.type)||f.size<1||f.size>12*1048576)throw Error('Choose PNG, JPEG or WebP under 12 MiB.');
   if(!allowed.includes(format)||!Number.isFinite(quality)||quality<.4||quality>.95)throw Error('Choose an available format and quality.');
   try{bitmap=await createImageBitmap(f);}catch{throw Error('This image could not be opened. Try a different PNG, JPEG or WebP.');}
   if(id!==latest)return;
   artworkSize(bitmap.width,bitmap.height,preset);
   const rect=edit?cropPixels(edit.box,bitmap.width,bitmap.height):[0,0,bitmap.width,bitmap.height];
   const [w,h]=artworkSize(rect[2],rect[3],preset);
   const c=d.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');
   drawEdited(ctx,bitmap,rect,w,h,edit?.effects??{brightness:100,contrast:100,opacity:100,sharpness:0});
   paintLayers(ctx,w,h,edit?.layers,format==='image/jpeg');
   const out=await blob(c,format,quality);if(id!==latest)return;
   $('form-note').textContent='';dialog.close();show(f,out,bitmap.width,bitmap.height,w,h);
  }catch(e){if(id===latest)$('form-note').textContent=e.message;}
  finally{bitmap?.close();if(id===latest){$('create').disabled=false;$('sample').disabled=false;}}
 }
 $('open-prep').onclick=()=>{$('form-note').textContent='';dialog.showModal();$('art-file').focus();};
 $('cancel').onclick=()=>dialog.close();dialog.addEventListener('cancel',()=>{latest++;});
 dialog.addEventListener('close',()=>{latest++;$('create').disabled=false;$('sample').disabled=false;});
 $('clear').onclick=()=>{cleared();$('open-prep').focus();};
 $('sample').onclick=()=>void process(true);
 $('art-format').onchange=()=>{$('art-quality').disabled=$('art-format').value==='image/png';};
 form.onsubmit=e=>{e.preventDefault();void process(false);};
 
 addEventListener('pagehide',e=>{if(!e.persisted)cleared();});
}
export const script=[artworkSize,byteLabel,artworkEstimate,artworkFilename,cropBox,cropPixels,drawEdited,paintLayers,configureLayers,mountImageEditor].map(f=>f.toString()).join('\n')+'\n('+mount.toString()+')(document);';
const layerHtml='<details id="art-layers"><summary>Text layers</summary><p class="muted">Add a title, label or button-style text. Added text stays editable in this session. Exported images flatten it into the picture. Words already in the original image aren’t editable text layers.</p><div class="crop-values"><label>Choose text layer<select id="text-layer"><option value="">New text layer</option></select></label><label>Text<input id="layer-text" type="text" maxlength="120"></label><label>Text colour<input id="text-color" type="color" value="#ffffff"></label><label>Font<select id="text-font"><option value="sans">Clean</option><option value="serif">Classic</option><option value="mono">Mono</option></select></label><label>Text size (%)<input id="text-size" type="number" value="8" min="2" max="24"></label><label>Text left (%)<input id="text-x" type="number" value="8" min="0" max="95"></label><label>Text top (%)<input id="text-y" type="number" value="15" min="0" max="95"></label><label><input id="text-badge" type="checkbox"> Add badge behind text</label><label>Badge colour<input id="text-back" type="color" value="#152750"></label></div><div class="actions"><button id="text-apply" type="button">Apply text layer</button><button id="text-delete" type="button" disabled>Remove text layer</button></div></details><details id="art-brush"><summary>Pens and cutout</summary><p class="muted">Pick a brush, then draw on the Edited preview above. Cutout makes the brushed area transparent in PNG or WebP. Undo removes the last stroke.</p><div class="crop-values"><label>Brush<select id="brush-mode"><option value="off">Off</option><option value="pen">Pen</option><option value="marker">Marker</option><option value="glow">Glow pen</option><option value="cutout">Cutout brush</option></select></label><label>Brush colour<input type="color" id="brush-color" value="#ffe44b"></label><label>Brush width (%)<input type="range" id="brush-size" value="4" min="1" max="25"></label></div><button id="undo-stroke" type="button">Undo last stroke</button></details><p id="layer-status" role="status"></p>';
const editorHtml='<p id="editor-note" role="status"></p><button id="edit-sample" type="button">Edit sample poster</button><section id="image-editor" hidden aria-label="Image editor"><h3>Crop and adjust</h3><p class="muted">Drag the crop box or its corner. You can also enter the crop percentages below.</p><div class="edit-canvases"><div><strong>Crop area</strong><div id="crop-frame"><canvas id="crop-view" aria-label="Original crop area"></canvas><div id="crop-outline"><span id="crop-handle"></span></div></div></div><div><strong>Edited preview</strong><canvas id="adjusted-view" aria-label="Edited artwork preview"></canvas><p id="crop-size" class="muted"></p></div></div><details><summary>Crop position and size</summary><div class="crop-values">'+[['left','Left'],['top','Top'],['width','Width'],['height','Height']].map(([k,n])=>'<label>'+n+' (%)<input id="crop-'+k+'" type="number" min="'+(['width','height'].includes(k)?5:0)+'" max="100" step="1"></label>').join('')+'</div></details><div class="crop-values">'+[['brightness','Brightness',20,180,100],['contrast','Contrast',40,160,100],['opacity','Opacity',0,100,100],['sharpness','Sharpness',0,100,0]].map(([k,n,l,h,v])=>'<div><label for="adjust-'+k+'">'+n+'</label><input id="adjust-'+k+'" type="range" min="'+l+'" max="'+h+'" value="'+v+'"><output id="value-'+k+'" for="adjust-'+k+'">'+v+'%</output></div>').join('')+'</div><p class="muted">PNG and WebP can keep transparency. JPEG fills transparent areas with white.</p>'+layerHtml+'<button id="edit-reset" type="button">Reset edits</button></section>';
export const html=`<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Artwork Prep · Stream Bandit V11</title><style>
*{box-sizing:border-box}body{margin:0;background:linear-gradient(132deg,#e6f4ff,#f4eeff,#f1faf4);color:#15274c;font:1rem/1.55 system-ui,sans-serif}main{max-width:64rem;margin:auto;padding:clamp(.85rem,3vw,2rem)}a{color:#194e9d}h1{font-size:clamp(2rem,6vw,3.7rem);line-height:1.1;margin:.55rem 0}h2,p{margin:.45rem 0 .8rem}.card,dialog{background:#fff;border:1px solid #c2d2ec;border-radius:1rem;padding:clamp(1rem,3vw,1.6rem);min-width:0}.card{margin:1rem 0}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr));gap:1rem}.grid figure{margin:0}.grid img{width:100%;max-height:21rem;object-fit:contain;background:repeating-conic-gradient(#e3eaf5 0% 25%,white 0% 50%) 50% / 20px 20px;border-radius:.65rem}.actions{display:flex;flex-wrap:wrap;gap:.5rem}button,.button{font:inherit;font-weight:650;border-radius:.6rem;padding:.55rem .8rem;border:1px solid #adc4e7;background:#eef5ff;color:#194e9d;display:inline-block}button{cursor:pointer}.primary{background:#194e9d;color:white}.muted{color:#435577}.short{max-width:65ch}dialog{width:min(58rem,calc(100% - 1.5rem));max-height:90dvh}dialog::backdrop{background:#13254580}label{display:block;margin:.7rem 0;font-weight:650}input,select{display:block;width:100%;margin:.25rem 0;border:1px solid #aebeda;border-radius:.5rem;padding:.5rem;font:inherit}a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #296ce3;outline-offset:3px}[hidden]{display:none!important}
.edit-canvases,.crop-values{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr));gap:.75rem}.crop-values label{margin:.3rem 0}.crop-values input[type=range]{padding:0}#crop-frame{position:relative;width:max-content;max-width:100%;overflow:hidden;touch-action:none}#image-editor canvas{display:block;max-width:100%;height:auto;border-radius:.35rem;background:repeating-conic-gradient(#e3eaf5 0% 25%,white 0% 50%) 50% / 20px 20px}#crop-outline{position:absolute;border:2px solid #fff;box-shadow:0 0 0 100vw #14294775,inset 0 0 0 1px #155cdd;cursor:move}#crop-handle{position:absolute;right:-2px;bottom:-2px;width:20px;height:20px;background:white;border:2px solid #155cdd;cursor:nwse-resize}#image-editor{border-top:1px solid #c2d2ec;margin-top:.8rem;padding-top:.5rem}#image-editor details{margin:.75rem 0;padding:.7rem;border:1px solid #c2d2ec;border-radius:.65rem}#image-editor summary{cursor:pointer;font-weight:700}#image-editor input[type=checkbox]{display:inline-block;width:auto}#adjusted-view.draw-mode{touch-action:none;cursor:crosshair}</style></head><body><main><a href="stream-bandit-about-v11.0.001-build-018-test.html">← Back to About</a><section class="card"><p class="muted">PRIVATE V11 PREVIEW · STORAGE PREP</p><h1>Artwork Prep</h1><p class="short">Crop, adjust and make a lighter poster, banner or logo before uploading it. Compare the file sizes and download a copy. Your original stays unchanged and no image leaves this browser.</p><button type="button" class="primary" id="open-prep">Prepare artwork</button></section>
<p id="work-status" role="status"></p><section class="card" id="results" hidden><h2>Compare your copies</h2><div class="grid"><figure><img id="original" alt="Original artwork"><figcaption><strong>Original</strong> <span id="original-meta"></span></figcaption></figure><figure><img id="prepared" alt="Prepared artwork"><figcaption><strong>Prepared copy</strong> <span id="prepared-meta"></span></figcaption></figure></div><p id="estimate-output" role="status"></p><div class="actions"><a class="button primary" id="download">Download prepared copy</a><button type="button" id="clear">Clear artwork</button></div></section>
<dialog id="prepare-dialog" aria-labelledby="prep-title"><h2 id="prep-title">Prepare artwork</h2><form id="prepare-form"><label>Image file (PNG, JPEG, WebP up to 12 MiB)<input type="file" id="art-file" accept="image/png,image/jpeg,image/webp"></label>${editorHtml}<label>Fit inside<select id="art-preset"><option value="poster">Poster · 1000 × 1500 maximum</option><option value="banner">Banner · 1600 × 600 maximum</option><option value="logo">Logo · 512 × 512 maximum</option></select></label><label>Output format<select id="art-format"><option value="image/webp">WebP · usually smaller</option><option value="image/png">PNG · keep transparency</option><option value="image/jpeg">JPEG · white background</option></select></label><label>Quality (%)<input id="art-quality" type="number" min="40" max="95" value="78" required></label><label>Estimate for this many similar images<input id="estimate-count" type="number" min="1" max="1000" value="30" required></label><p class="muted">The selected area fits inside the output size without stretching or enlarging.</p><p id="form-note" role="status"></p><div class="actions"><button class="primary" id="create">Prepare copy</button><button type="button" id="sample">Try a sample poster</button><button type="button" id="cancel">Cancel</button></div></form></dialog>
</main><script>${script}</script></body></html>`;
