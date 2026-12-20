// No published page uses this compose helper. Test-only adapter for pinned Build 018.
import {createHash} from 'node:crypto';
const pins=new Set(['bd223731aebdafbf7e87ed8a0556fd1bb6339acc36f16d8a2d6730a1224370c1','6094b46321ddea8df9b696c4d1b9bca3f0f5c969e7375b6f1e1d85c63658f727']);
export function stitchQueue(source){
 if(!pins.has(createHash('sha256').update(source).digest('hex')))throw Error('Build 018 source pin changed.');
 const begin=source.indexOf('function queuePlayer(){'),end=source.indexOf('function shelf(){',begin);
 let q=source.slice(begin,end);
 const change=(from,to)=>{if(q.split(from).length!==2)throw Error('Fixture insertion point changed.');q=q.replace(from,to);};
 change(' let index=Math.max', ' let grantRequest=null;\n let index=Math.max');
 change(' function load(i,play=false){',' async function load(i,play=false){');
 change('  save();mediaId=null;\n  video.pause(); index=i;',`  save();mediaId=null;
  grantRequest?.abort();grantRequest=new AbortController();
  const signal=grantRequest.signal;
  video.onloadedmetadata=null;video.pause();video.removeAttribute('src');video.load();
  index=i;`);
 change("  status(''); const to=m.id;",`  status('Checking this title…'); const to=m.id;
  q('#queuePlay').disabled=true;
  const current=()=>!signal.aborted&&index===i&&!invalidated&&sameViewer(pageActor);
  let media;
  try{
   const grant=await fetch('/fixture/queue-grant/'+encodeURIComponent(to),{credentials:'same-origin',cache:'no-store',signal});
   if(!grant.ok)throw Error();
   const offered=await grant.json();
   if(!current())return;
   if(offered.title!==to||!Number.isFinite(offered.expiresAt)||offered.expiresAt<=Date.now())throw Error();
   const u=new URL(offered.media,location.origin);
   if(u.origin!==location.origin||u.pathname!=='/fixture/media/'+to||u.searchParams.size!==1||!u.searchParams.get('ticket')||u.hash)throw Error();
   media=u.href;
  }catch{if(current())status('This title is unavailable. Choose another title.');return;}
  if(!current())return;
  status('');
  q('#queuePlay').disabled=false;`);
 change('   if(ids[index]!==to||invalidated)return;', '   if(!current()||ids[index]!==to)return;');
 change('  video.src=window.StreamBanditV11TestClip;', '  video.src=media;');
 return source.slice(0,begin)+q+source.slice(end);
}
