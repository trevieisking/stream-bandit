import {createHash} from 'node:crypto';
import {coverClient,style} from './group-cover-ui018.mjs';
import {validCoverWebp} from './group-cover018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-my-channel-v11.0.001-build-018-test.html',cutoff=Date.UTC(2027,0,24);
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('My Channel group cover anchor changed');return s.replace(a,()=>b);};
const client='(()=>{'+validCoverWebp.toString()+';('+coverClient.toString()+')();})();';
export function patchMyChannel(s){
 s=once(s,"  const group=panel(make('h3','Your extra channels ('+data.channels.length+')'));for(const c of data.channels)group.append(link(c.name,page('channels',{id:c.id})));",String.raw`  function groupShortcut(kind,c){
    const holder=make('div','','actions v11-channel-group-shortcut');holder.append(link(c.name,page(kind==='channel'?'channels':'playlists',{id:c.id})));
    // Existing exact group cover control, never the default profile identity.
    if(c.own===true&&(kind!=='playlist'||c.public===false)&&uuid.test(c.id??''))window.sbV11GroupCover.mount(holder,null,kind,c.id,c.name,false,()=>holder.isConnected);
    return holder;
   }
   const group=panel(make('h3','Your extra channels ('+data.channels.length+')'));for(const c of data.channels)group.append(groupShortcut('channel',c));`);
 return once(s,"for(const p of data.playlists)group.append(link(p.name,page('playlists',{id:p.id})));","for(const p of data.playlists)group.append(groupShortcut('playlist',p));");
}
export function mountMyChannelGroupCovers(next){return {async fetch(req,env,ctx){
 const r=await next.fetch(req,env,ctx),u=new URL(req.url);if(r.status!==200||u.origin!==origin||u.pathname!==route||req.method!=='GET'||!env?.V11_PLAYLIST_DB||Date.now()>=cutoff)return r;
 const html=await r.text(),h=new Headers(r.headers);let csp=h.get('content-security-policy')||'',count=0;
 const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(all,s)=>{if(!s.includes('function myChannel(data)')||!s.includes('Your extra channels (')||!csp.includes(hash(s)))return all;const t=patchMyChannel(s);count++;csp=csp.replace(hash(s),hash(t));return '<script>'+t+'</script>';});
 if(count!==1||!csp.includes('; style-src'))return new Response(html,r);
 h.set('content-security-policy',csp.replace('; style-src',' '+hash(client)+'; style-src'));h.delete('content-length');h.delete('etag');
 return new Response(out.replace('</head>',style+'<style>.v11-channel-group-shortcut{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap;margin-block:.25rem;padding:.25rem 0}.v11-channel-group-shortcut .v11-private-cover-thumbbox{order:-1}</style><script>'+client+'</script></head>'),{status:r.status,headers:h});
}}}
