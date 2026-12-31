const route='/v11/connected/stream-bandit-artwork-prep-v11.0.001-build-018-test.html';
const previous="'sha256-63SECE3PtOSXC11NIC/ZDYwbPX6w26r8xVLYpoEl2Ek='",next="'sha256-NYbRmXuxSpynH8s3NvXeopsZkIpaE3NsjFTP2qUrL5w='";
export function artworkHistory(before){
let p=before;
const swap=(a,b)=>{if(p.split(a).length!==2)throw Error('nonunique artwork history field');p=p.replace(a,b)};
swap('Undo removes the last stroke.','Undo or redo brush and cutout strokes. A new stroke clears the redo history.');
swap('<button id="undo-stroke" type="button">Undo last stroke</button>','<button id="undo-stroke" type="button" disabled>Undo last stroke</button> <button id="redo-stroke" type="button" disabled>Redo last stroke</button>');
swap('let texts=[],strokes=[],drag=null,seq=0;','let texts=[],strokes=[],redo=[],drag=null,seq=0;const history=()=>{ $(\'undo-stroke\').disabled=!strokes.length;$(\'redo-stroke\').disabled=!redo.length;};');
swap("if(mode==='off'||e.button!==0)return;","if(mode==='off'||e.button!==0||drag)return;");
swap('strokes.push(drag);','strokes.push(drag);redo=[];history();');
swap("$('undo-stroke').onclick=()=>{drag=null;if(strokes.length){strokes.pop();note.textContent='Last stroke undone.';refresh();}else note.textContent='No strokes to undo.';};","$('undo-stroke').onclick=()=>{drag=null;if(strokes.length){redo.push(strokes.pop());history();note.textContent='Last stroke undone.';refresh();}};\n $('redo-stroke').onclick=()=>{drag=null;if(redo.length&&strokes.length<80){strokes.push(redo.pop());history();note.textContent='Last stroke restored.';refresh();}};");
swap('reset:()=>{texts=[];strokes=[];drag=null;list();','reset:()=>{texts=[];strokes=[];redo=[];drag=null;history();list();');

return p;
}
export function mountArtworkHistory(inner){return{async fetch(request,env,ctx){
 const result=await inner.fetch(request,env,ctx);
 if(new URL(request.url).pathname!==route||result.status!==200||!['GET','HEAD'].includes(request.method))return result;
 const csp=result.headers.get('content-security-policy')||'';if(!csp.includes(previous))return result;
 const headers=new Headers(result.headers);headers.set('content-security-policy',csp.replace(previous,next));headers.delete('content-length');
 if(request.method==='HEAD')return new Response(null,{status:result.status,headers});
 const original=await result.clone().text();try{return new Response(artworkHistory(original),{status:result.status,headers});}catch{return result;}
}}}
