import {createHash} from 'node:crypto';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-my-channel-v11.0.001-build-018-test.html',cutoff=Date.UTC(2027,0,24);
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('My Channel collections anchor changed');return s.replace(a,()=>b);};
export function ownCollectionRows(data){
 const id=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(x);
 if(data?.ok!==true||!Array.isArray(data.collections)||data.collections.length>100)throw Error('Unverified collections');
 const rows=data.collections;
 if(rows.some(x=>!x||!id(x.id)||typeof x.name!=='string'||x.name.trim()===''||x.name.length>200||typeof x.own!=='boolean')||new Set(rows.map(x=>x.id.toLowerCase())).size!==rows.length)throw Error('Unverified collections');
 return rows.filter(x=>x.own===true).map(x=>({id:x.id,name:x.name,own:true}));
}
export function patchMyChannelCollections(s){
 s=once(s,"page(kind==='channel'?'channels':'playlists',{id:c.id})","page(kind==='channel'?'channels':kind==='collection'?'collections':'playlists',{id:c.id})");
 s=once(s,"  if(!data.playlists.length)group.append(make('p','No personal playlists.','muted'));",String.raw`  if(!data.playlists.length)group.append(make('p','No personal playlists.','muted'));
  const collectionHeading=make('h3','Your collections'),collectionStatus=make('p','Checking your own collections…','small muted'),collectionList=make('div'),collectionRetry=button('Retry collections',()=>void loadOwnCollections());collectionStatus.setAttribute('role','status');collectionRetry.hidden=true;group.append(collectionHeading,collectionStatus,collectionList,collectionRetry);
  const ownCollectionRows=`+ownCollectionRows.toString()+String.raw`;
  const collectionSession=readSession(),collectionGen=generation,collectionAbort=controller;let collectionRequest=0;
  function collectionCurrent(){const s=readSession();return !!s&&!!collectionSession&&s.token===collectionSession.token&&s.until===collectionSession.until&&collectionGen===generation&&!document.hidden&&collectionList.isConnected&&collectionAbort&&!collectionAbort.signal.aborted;}
  async function loadOwnCollections(){
   if(!collectionCurrent())return;const request=++collectionRequest;
   collectionList.replaceChildren();collectionHeading.textContent='Your collections';collectionRetry.hidden=true;collectionStatus.textContent='Checking your own collections…';
   const active=()=>collectionCurrent()&&request===collectionRequest;
   try{
    const r=await fetch(project+'/functions/v1/sb-v11-browse-read?scope=collections',{method:'POST',headers:{apikey:key,authorization:'Bearer '+collectionSession.token},credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.any([collectionAbort.signal,AbortSignal.timeout(18000)])});
    if(!active())return;
    if(!r.ok)throw Error('collections');const d=await r.json();if(!active())return;
    const rows=ownCollectionRows(d);if(!active())return;
    collectionHeading.textContent='Your collections ('+rows.length+')';collectionStatus.textContent=rows.length?'':'No personal collections.';
    for(const item of rows)collectionList.append(groupShortcut('collection',item));
   }catch{if(active()){collectionList.replaceChildren();collectionStatus.textContent='Could not check your collections. Other channel information is unchanged.';collectionRetry.hidden=false;}}
  }
  queueMicrotask(()=>void loadOwnCollections());`);
 return s;
}
export function mountMyChannelOwnCollections(next){return {async fetch(req,env,ctx){
 const r=await next.fetch(req,env,ctx),u=new URL(req.url);
 if(r.status!==200||u.origin!==origin||u.pathname!==route||req.method!=='GET'||!env?.V11_PLAYLIST_DB||Date.now()>=cutoff)return r;
 const h=new Headers(r.headers),html=await r.text();let csp=h.get('content-security-policy')||'',count=0;
 const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(all,s)=>{if(!s.includes('function myChannel(data)')||!s.includes('function groupShortcut(kind,c)')||!csp.includes(hash(s)))return all;const t=patchMyChannelCollections(s);count++;csp=csp.replace(hash(s),hash(t));return '<script>'+t+'</script>';});
 if(count!==1)return new Response(html,r);h.set('content-security-policy',csp);h.delete('content-length');h.delete('etag');return new Response(out,{status:r.status,headers:h});
}}}
