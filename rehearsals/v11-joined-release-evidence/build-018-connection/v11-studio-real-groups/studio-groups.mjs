export function groupClient({project,key,session,visible=()=>true,fetcher=fetch}){
 const scopes={playlist:'playlists',collection:'collections',channel:'channels'};
 const uuid=/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i;
 const text=(v,n)=>typeof v==='string'&&v.trim()!==''&&v.length<=n&&!/[\x00-\x1f\x7f]/.test(v);
 const same=s=>{const t=session();return visible()&&t?.token===s?.token&&t?.until===s?.until&&!!s&&s.until>Date.now();};
 async function load(scope,s,signal){
  const r=await fetcher(project+'/functions/v1/sb-v11-browse-read?scope='+scope,{method:'POST',headers:{apikey:key,authorization:'Bearer '+s.token},cache:'no-store',credentials:'omit',redirect:'error',signal});
  if(!r.ok||!same(s))throw Error('access');
  const o=await r.json();if(o?.ok!==true||!same(s))throw Error('access');return o;
 }
 function movies(rows){
  if(!Array.isArray(rows)||rows.length>200)throw Error('response');
  const out=new Map();for(const m of rows){
   if(!uuid.test(m?.id??'')||!text(m?.title,240)||out.has(m.id))throw Error('response');
   out.set(m.id,m.title);
  }return out;
 }
 return async (type,signal)=>{
  const s=session();if(!same(s)||!Object.hasOwn(scopes,type)||!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(project)||!/^sb_publishable_[\w-]+$/.test(key))throw Error('access');
  const timeout=AbortSignal.timeout(16000),both=signal?AbortSignal.any([timeout,signal]):timeout;
  const [data,owner]=await Promise.all([load(scopes[type],s,both),load('my-channel',s,both)]);
  if(!same(s))throw Error('access');
  const owned=movies(owner.movies),available=movies(data.movies),groups=data[scopes[type]],seen=new Set();
  if(!Array.isArray(groups)||groups.length>100)throw Error('response');
  return groups.filter(g=>g?.own===true).map(g=>{
   if(!uuid.test(g.id??'')||!text(g.name,200)||seen.has(g.id)||!Array.isArray(g.items)||g.items.length>200||g.items.some(id=>!uuid.test(id??'')))throw Error('response');
   seen.add(g.id);
   return {type,id:g.id,title:g.name,movies:[...new Set(g.items)].filter(id=>owned.has(id)&&available.has(id)).map(id=>({id,title:owned.get(id)}))};
  });
 };
}
export function validateGroupRefs(rows){
 const uuid=/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i;
 if(!Array.isArray(rows)||rows.length>12||rows.some(r=>!r||Object.keys(r).sort().join(',')!=='id,type'||!['playlist','collection','channel'].includes(r.type)||!uuid.test(r.id??''))||new Set(rows.map(r=>r.type+':'+r.id)).size!==rows.length)throw Error('draft');
 return rows.map(({type,id})=>({type,id}));
}
export function mountGroupBlocks(root){
 const make=(tag,label='',cls='')=>{const n=document.createElement(tag);n.textContent=label;if(cls)n.className=cls;return n;};
 const authKey='sb-v11-build018-tab-session-v1',draftKey='sb-v11-studio-group-this-tab-v1',types={playlist:'Playlist',collection:'Collection',channel:'Channel'};
 const session=()=>{try{const s=JSON.parse(sessionStorage.getItem(authKey)||'null');if(typeof s?.token==='string'&&s.token.length<=8185&&/^[\w-]+\.[\w-]+\.[\w-]+$/.test(s.token)&&Number.isFinite(s.until)&&s.until>Date.now())return s;}catch{}return null;};
 const fetchGroups=groupClient({project:root.dataset.authProject,key:root.dataset.authKey,session,visible:()=>!document.hidden});
 const panel=make('section','','panel sidefield'),actions=make('div','','actions'),addBlock=make('button','Add group block','button primary'),save=make('button','Save in this tab','button'),preview=make('button','Preview group blocks','button'),status=make('p','','muted small'),list=make('ol'),out=make('section','','panel sidefield');
 const dialog=make('dialog','','v11-real-group-dialog'),kind=make('select'),item=make('select'),add=make('button','Add to group draft','button primary'),cancel=make('button','Cancel','button'),feedback=make('p','','muted small');
 const option=(label,value)=>{const n=make('option',label);n.value=value;return n;};
 const field=(label,input)=>{const n=make('label',label);n.append(input);return n;};
 for(const b of [addBlock,save,preview,add,cancel])b.type='button';
 for(const [k,t] of Object.entries(types))kind.append(option(t,k));
 status.setAttribute('role','status');feedback.setAttribute('role','status');dialog.setAttribute('aria-label','Add group block');
 dialog.append(make('h3','Add a group block'),field('Block type',kind),field('Your group',item),feedback,add,cancel);
 actions.append(addBlock,save,preview);out.hidden=true;
 panel.append(make('h2','Design Studio · Group blocks'),make('p','Use real groups you own in a separate private draft. This does not edit an existing website or publish anything.','muted small'),actions,status,list,out,dialog);
 root.append(panel);
 let blocks=[],known=new Map(),candidates=[],owner=null,scope='',timer,request,seq=0;
 const groupKey=x=>x.type+':'+x.id;
 const live=s=>{const a=session();return !document.hidden&&!!s&&a?.token===s.token&&a.until===s.until;};
 const clearOut=()=>{out.hidden=true;out.replaceChildren();};
 function clear(message=''){
  seq++;request?.abort();clearTimeout(timer);owner=null;scope='';blocks=[];known.clear();candidates=[];item.replaceChildren();list.replaceChildren();clearOut();status.textContent=message;if(dialog.open)dialog.close();
 }
 function render(){
  list.replaceChildren();
  for(const block of blocks){
   const item=known.get(groupKey(block)),li=make('li'),del=make('button','Remove','button');
   const name=item?.title??types[block.type]+' block';del.type='button';del.setAttribute('aria-label','Remove '+name);
   del.onclick=()=>{if(!live(owner))return clear();blocks=blocks.filter(x=>groupKey(x)!==groupKey(block));clearOut();render();};
   li.append(make('strong',name+' · '+types[block.type]),del);list.append(li);
  }
 }
 async function ensure(){
  const s=session();if(!live(s)){clear('Sign in through Library to choose your groups.');return null;}
  if(live(owner)&&scope)return s;
  clear();owner=s;const g=seq;
  timer=setTimeout(()=>clear('Your Stream Bandit session has ended.'),s.until-Date.now());
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s.token));
  if(g!==seq||!live(s))return null;
  scope=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
  try{const d=JSON.parse(sessionStorage.getItem(draftKey)||'null');if(d?.scope===scope&&d?.until===s.until)blocks=validateGroupRefs(d.blocks);}catch{}
  render();return s;
 }
 function begin(){const g=++seq;request?.abort();request=new AbortController();return {g,signal:request.signal};}
 async function fill(){
  const s=owner,type=kind.value;if(!live(s))return clear();
  const {g,signal}=begin();item.disabled=add.disabled=true;candidates=[];item.replaceChildren(option('Choose your group',''));feedback.textContent='Loading…';
  try{const data=await fetchGroups(type,signal);if(g!==seq||!live(s)||!dialog.open)return;
   candidates=data;for(const x of data){known.set(groupKey(x),x);item.append(option(x.title,x.id));}
   item.disabled=!data.length;feedback.textContent=data.length?'Choose a group to add.':'No groups of this type owned by this account.';
  }catch{if(g===seq)feedback.textContent='Could not verify your groups. Nothing added.';}
 }
 addBlock.onclick=async()=>{try{if(!await ensure())return;dialog.showModal();kind.focus();await fill();}catch{clear('Could not open the private draft.');}};
 kind.onchange=()=>void fill();item.onchange=()=>{add.disabled=!item.value||blocks.length>=12||blocks.some(b=>b.type===kind.value&&b.id===item.value);};
 add.onclick=()=>{if(!live(owner))return clear();const entry=candidates.find(x=>x.type===kind.value&&x.id===item.value);if(!entry||blocks.length>=12||blocks.some(x=>groupKey(x)===groupKey(entry)))return;
  blocks=validateGroupRefs([...blocks,{id:entry.id,type:entry.type}]);clearOut();render();dialog.close();status.textContent=entry.title+' added. Nothing was published.';};
 cancel.onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{seq++;request?.abort();item.replaceChildren();candidates=[];if(live(owner))addBlock.focus();});
 async function finish(show){
  try{
   const s=await ensure();if(!s)return;const refs=validateGroupRefs(blocks),before=JSON.stringify(refs),{g,signal}=begin();
   clearOut();const data=(await Promise.all([...new Set(refs.map(x=>x.type))].map(t=>fetchGroups(t,signal)))).flat();
   if(g!==seq||!live(s)||before!==JSON.stringify(blocks))return;
   known=new Map(data.map(x=>[groupKey(x),x]));render();
   if(refs.some(x=>!known.has(groupKey(x)))){status.textContent='Remove unavailable groups before saving or previewing.';return;}
   if(!show){sessionStorage.setItem(draftKey,JSON.stringify({scope,until:s.until,blocks:refs}));status.textContent='Saved in this tab. Nothing was published.';return;}
   out.replaceChildren(make('h3','Private group block preview'));
   for(const ref of refs){const x=known.get(groupKey(ref)),card=make('article','','sidefield'),titles=make('ol');for(const m of x.movies)titles.append(make('li',m.title));card.append(make('h4',x.title),make('p',types[x.type]+' · Published titles you own','muted small'),x.movies.length?titles:make('p','No eligible published titles.'));out.append(card);}
   if(!refs.length)out.append(make('p','Add a group block first.'));out.hidden=false;status.textContent='Private preview only. Nothing was published.';
  }catch{if(!live(owner))clear('Sign in to see the draft.');else status.textContent='Could not recheck these groups. Nothing was published.';}
 }
 save.onclick=()=>void finish(false);preview.onclick=()=>void finish(true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});window.addEventListener('pagehide',()=>clear());
}
