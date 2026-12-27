import worker from './candidate/dist/server/index.js';import fs from 'node:fs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-',suffix='-v11.0.001-build-018-test.html',env={V11_PLAYLIST_DB:{prepare(){throw Error('no DB')}}};
const id=(x)=>x.repeat(8)+'-'+x.repeat(4)+'-4'+x.repeat(3)+'-8'+x.repeat(3)+'-'+x.repeat(12),B=id('2'),C=id('3'),G=id('5'),H=id('6'),P=id('9'),Q=id('a'),L=id('b');
for(const [key,page,query] of [['groups','studio',{mode:'account-tool',tool:'groups'}],...[
 ['channel',{source:'private-creator-group',id:C,group:G,kind:'channel',stamp:'a'.repeat(64),list:[C,B].join(',')}],
 ['collection',{source:'private-creator-group',id:B,group:H,kind:'collection',stamp:'a'.repeat(64),list:B}],
 ['playlist',{source:'private-playlist-draft',id:C,draft:P,legacy:'none',draftRevision:'10',list:[C,B].join(',')}],
 ['copy',{source:'private-playlist-draft',id:B,draft:Q,legacy:L,draftRevision:'12',list:B}]
].map(([k,q])=>[k,'player',{...q,play:'1',return:'studio-groups'}])]){
 const r=await worker.fetch(new Request(origin+path+page+suffix+'?'+new URLSearchParams(query),{headers:{'oai-authenticated-user-id':'fictional'}}),env);
 if(r.status!==200)throw Error(key+': '+r.status);fs.writeFileSync(key+'.html',await r.text());fs.writeFileSync(key+'-headers.json',JSON.stringify(Object.fromEntries(r.headers))); }
