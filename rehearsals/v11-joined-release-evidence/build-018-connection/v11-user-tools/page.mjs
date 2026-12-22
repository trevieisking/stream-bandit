import {utilities} from './logic.mjs';
export const toolsRoute='stream-bandit-tools-v11.0.001-build-018-test.html';
export const aboutRoute='stream-bandit-about-v11.0.001-build-018-test.html';
const names=[['Watch','watch'],['Library','library'],['Genres','genres'],['Search','search'],['Saved','saved'],['Playlists','playlists'],['Channels','channels'],['My Channel','my-channel'],['Collections','collections'],['Player 2','queue'],['Creator Studio','studio'],['Upload Video','media-library'],['Settings','settings'],['About','about'],['Future Pricing','future-pricing'],['Tools','tools']];
const routes=names.map(([title,id])=>[title,'stream-bandit-'+id+'-v11.0.001-build-018-test.html']);
const legacy={
 'tools-page-global-helpers-v7-10-1-test.html':toolsRoute,
 'tools-page-original-global-pass-v7-12-136-test.html':toolsRoute,
 'global-search-v5-90-test.html':routes.find(x=>x[0]==='Search')[1],
 'global-search-global-helpers-v7-4-9-test.html':routes.find(x=>x[0]==='Search')[1],
 'library-global-helpers-v7-4-8-test.html':routes.find(x=>x[0]==='Library')[1],
 'genres-clean-machine-v7-12-45-test.html':routes.find(x=>x[0]==='Genres')[1],
 'home-global-helpers-v7-4-4-test.html':routes.find(x=>x[0]==='Watch')[1]
};
const helpers=[
 ['rating','Rating calculator','Combine only the scores you have.',[['imdb','IMDb /10'],['critics','Rotten Tomatoes Critics /100'],['audience','Rotten Tomatoes Audience /100'],['meta','Metacritic /100'],['letterboxd','Letterboxd /5'],['extraName','Other source name'],['extra','Other score /100']],[['calc','Calculate']]],
 ['runtime','Runtime converter','Convert seconds, minutes or a time like 1:32:00.',[['value','Runtime']],[['seconds','From seconds'],['minutes','From minutes'],['time','From clock time']]],
 ['cast','Cast writer','Format copied cast credits as Actor As Character, one per line.',[['copy','Cast credits','area']],[['calc','Format cast']]],
 ['metadata','Movie metadata JSON','Prepare editable metadata you can copy into your notes. Nothing is saved.',[['title','Title'],['year','Year'],['runtime','Runtime'],['rating','Rating'],['director','Director'],['genres','Genres (comma or new line)','area'],['tags','Tags (comma or new line)','area'],['desc','Description','area']],[['calc','Build JSON']]],
 ['text','Text formatter','Trim blank lines and repeated entries.',[['copy','Text','area']],[['lines','Clean lines'],['bullets','Bullets'],['paragraph','Paragraph']]],
 ['slug','Slug, filename and version','Use the V11 numbered format without losing leading zeroes.',[['title','Page title'],['version','Version, e.g. 11.002.001']],[['calc','Build names']]],
 ['mux','Mux / HLS formatter','Use only a public playback ID or plain Mux URL. Never paste keys or signed links.',[['link','Public playback ID or URL']],[['calc','Format link']]],
 ['maestro','Maestro playable link helper','Build an embed from a public Maestro link or iframe. Preview only loads when you request it.',[['link','Maestro link or iframe','area']],[['calc','Format link'],['preview','Load Maestro preview']]],
 ['links','Link check / route text helper','Extract links, flag duplicates or match old V7 filenames to V11. No network requests.',[['copy','Links or notes','area']],[['check','Check text'],['extract','Extract only']]],
 ['routes','Current route checker','Only checks the named V11 pages below. It does not test playback, accounts or database writes.',[],[['run','Check V11 routes']]],
 ['notes','Checkpoint note','Make a dated note to copy. Nothing is sent or stored.',[['title','Checkpoint title'],['body','Checkpoint notes','area']],[['calc','Build note']]],
 ['debug','Toolbox diagnostics','Shows this toolbox build and the number of known routes. No personal or account details.',[],[['calc','Show build details']]]
];
const dom=(d,routes,legacy)=>{
 const $=id=>d.getElementById(id);
 const headers=['IMDb','Rotten Tomatoes Critics','Rotten Tomatoes Audience','Metacritic','Letterboxd'];
 const make=utilities();const output=(id,val)=>{$(id+'-out').value=val;$(id+'-status').textContent='Result ready.';};
 let inFlight=false;
 async function checkRoutes(){
  if(inFlight)return;inFlight=true;
  const control=$('action-routes-run');control.disabled=true;$('routes-status').textContent='Checking…';
  try{
   const results=await Promise.all(routes.map(async([title,file])=>{
    try{const response=await fetch(new URL(file,location.href),{method:'HEAD',credentials:'same-origin',redirect:'manual',cache:'no-store',signal:AbortSignal.timeout(5000)});
     return title+' — '+(response.ok?'Available ('+response.status+')':response.status===0?'Redirect or sign-in required':'Check ('+response.status+')');
    }catch{return title+' — Not reachable';}
   }));output('routes',results.join('\n'));
  }finally{inFlight=false;control.disabled=false;}
 }
 const field=(id,k)=>$(id+'-'+k)?.value?.trim()??'';
 const show=(id,mode)=>{
  const v=k=>field(id,k),a=(...rows)=>rows.filter(Boolean).join('\n');
  if(id==='rating'){
   const rows=['imdb','critics','audience','meta','letterboxd'].map((k,i)=>[headers[i],v(k),[10,100,100,100,5][i]]);
   const x=make.rating([...rows,[v('extraName')||'Other',v('extra'),100]]);
   const grade=x.score>=85?'Excellent':x.score>=70?'Good':x.score>=50?'Okay':'Poor';
   const score=x.score+'/100 · '+grade+' · '+x.checked.length+(x.checked.length===1?' source':' sources');
   if(!$('metadata-rating').value)$('metadata-rating').value=score;
   return a(score,...x.checked.map(([k,n])=>k+': '+Math.round(n)+'/100'));
  }
  if(id==='runtime'){const r=make.runtime(mode,v('value'));return a('Seconds: '+r.seconds,'Minutes: '+r.minutes,'HH:MM:SS: '+r.clock,'Friendly: '+r.friendly);}
  if(id==='slug'){const r=make.naming(v('title'),v('version'));return a(r.slug&&'Slug: '+r.slug,r.file&&'Filename: '+r.file,r.next&&'Next page version: '+r.next);}
  if(id==='mux'){const x=make.mux(v('link'));return a('HLS: https://stream.mux.com/'+x+'.m3u8','Player: https://player.mux.com/'+x);}
  if(id==='maestro'){
   const host=$('maestro-frame');host.replaceChildren();
   const u=make.maestro(v('link'));
   if(mode==='preview'){const f=d.createElement('iframe');f.title='Maestro player preview';f.src=u;f.referrerPolicy='no-referrer';f.setAttribute('sandbox','allow-scripts allow-same-origin allow-presentation');f.allow='autoplay; fullscreen';f.allowFullscreen=true;host.append(f);}
   return a(u,'','<iframe src="'+u.replace(/&/g,'&amp;')+'" title="Maestro player" allowfullscreen></iframe>');
  }
  if(id==='cast')return make.cast(v('copy'))||'No cast pairs found. Try Actor As Character.';
  if(id==='metadata')return JSON.stringify({title:v('title'),year:v('year'),runtime:v('runtime'),stream_bandit_rating:v('rating'),description:v('desc'),genres:make.list(v('genres')),tags:make.list(v('tags')),director:v('director')},null,2);
  if(id==='text')return make.tidy(v('copy'),mode);
  if(id==='links'){const seen=new Set();return make.extract(v('copy')).map(x=>{
   const f=x.split(/[?#]/)[0].split('/').at(-1),flags=[seen.has(x)?'Duplicate':'',Object.hasOwn(legacy,f)?'V11: '+legacy[f]:''].filter(Boolean);seen.add(x);
   return mode==='extract'||!flags.length?x:x+' ['+flags.join('; ')+']';
  }).join('\n')||'No links found.';}
  if(id==='notes')return (v('title')||'Stream Bandit checkpoint')+'\n\n'+v('body')+'\n\nGenerated: '+new Date().toISOString();
  if(id==='debug')return 'Stream Bandit V11 · Build 018 · Toolbox\n'+routes.length+' fixed preview routes · no writes';
  return '';
 };
 d.addEventListener('click',e=>{
  const b=e.target.closest('button[data-tool]');if(!b)return;
  const {tool,mode}=b.dataset;
  if(mode==='copy'){const value=$(tool+'-out').value;if(!value)return;Promise.resolve().then(()=>navigator.clipboard.writeText(value)).then(()=>{$(tool+'-status').textContent='Copied.';},()=>{$(tool+'-out').focus();$(tool+'-out').select();$(tool+'-status').textContent='Selected. Press Ctrl+C to copy.';});return;}
  if(mode==='clear'){const section=$(tool);section.querySelectorAll('input,textarea').forEach(el=>{el.value='';});if(tool==='maestro')$('maestro-frame').replaceChildren();$(tool+'-status').textContent='Cleared.';return;}
  if(tool==='routes'){void checkRoutes();return;}
  try{output(tool,show(tool,mode));}catch(err){$(tool+'-out').value='';$(tool+'-status').textContent=err.message;}
 });
 $('maestro-link').addEventListener('input',()=>{$('maestro-frame').replaceChildren();});
};
export const toolScript=[utilities.toString(), '('+dom.toString()+')(document,'+JSON.stringify(routes)+','+JSON.stringify(legacy)+');'].join('\n');
const renderFields=(id,fields)=>fields.map(([key,label,kind])=>'<label for="'+id+'-'+key+'">'+label+(kind==='area'?'<textarea id="'+id+'-'+key+'" maxlength="12000" rows="4"></textarea>':'<input id="'+id+'-'+key+'" maxlength="'+(id==='mux'?'2048':'300')+'">')+'</label>').join('');
const buttons=(id,buttons)=>buttons.map(([mode,label])=>'<button type="button" id="action-'+id+'-'+mode+'" data-tool="'+id+'" data-mode="'+mode+'">'+label+'</button>').join('');
const cards=helpers.map(([id,title,desc,fields,act])=>'<section class="card" id="'+id+'"><h2>'+title+'</h2><p>'+desc+'</p><div class="fields">'+renderFields(id,fields)+'</div><div class="actions">'+buttons(id,[...act,['copy','Copy'],...(fields.length?[['clear','Clear']]:[])])+'</div><p role="status" id="'+id+'-status"></p><label for="'+id+'-out">Result<textarea id="'+id+'-out" readonly rows="4"></textarea></label>'+(id==='maestro'?'<div id="maestro-frame"></div>':'')+'</section>').join('');
const quick=routes.map(([title,file])=>'<a class="pill" href="'+file+'">'+title+'</a>').join('');
const labels=helpers.map(([id,title])=>'<a class="pill" href="#'+id+'">'+title+'</a>').join('');
export const toolsHtml=`<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Tools · Stream Bandit V11</title><style>
:root{color-scheme:light;--ink:#17274b;--muted:#435576;--line:#c8d7ed;--accent:#1a50a6}*{box-sizing:border-box}body{margin:0;background:linear-gradient(150deg,#e9f4ff,#f1eaff 50%,#eef9f4);color:var(--ink);font:1rem/1.5 system-ui,sans-serif}main{max-width:73rem;margin:auto;padding:clamp(.8rem,3vw,2.5rem)}a{color:var(--accent);text-underline-offset:.2em}a:focus-visible,button:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid var(--accent);outline-offset:3px}.hero,.card{border:1px solid var(--line);background:#fff;border-radius:1.15rem;padding:clamp(.85rem,2vw,1.35rem);min-width:0}.hero{margin:1rem 0;background:linear-gradient(115deg,#fff,#eaf3ff)}h1{font-size:clamp(2rem,7vw,3.6rem);line-height:1.12;margin:.3rem 0}h2,p{margin:.35rem 0 .7rem}.muted{color:var(--muted)}.grid,.fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,24rem),1fr));gap:.85rem}.fields{grid-template-columns:repeat(auto-fit,minmax(min(100%,10rem),1fr));margin:.8rem 0}.actions,nav{display:flex;flex-wrap:wrap;gap:.45rem}.pill,button{border:1px solid var(--line);border-radius:.65rem;background:#edf4ff;padding:.5rem .7rem;min-height:2.6rem;font:inherit;font-weight:650;color:var(--accent)}button{cursor:pointer}button[data-mode="calc"],button[data-mode="run"]{background:#1a50a6;color:white}label{font-weight:650;display:block}input,textarea{display:block;width:100%;margin:.25rem 0;border:1px solid #aebed7;border-radius:.55rem;padding:.55rem;font:inherit;color:var(--ink)}textarea{resize:vertical}textarea[readonly]{background:#f3f7fd}p[role=status]:empty{display:none}.short{max-width:67ch}iframe{width:100%;aspect-ratio:16/9;border:0;margin-top:1rem}.quick{margin:1rem 0}.card{scroll-margin-top:1rem}.top{display:flex;flex-wrap:wrap;gap:.5rem 1rem;justify-content:space-between}
</style></head><body><main><header class="top"><a href="${aboutRoute}">← Back to About</a><span class="muted">Private V11 preview</span></header><section class="hero"><p class="muted">STREAM BANDIT / TOOLBOX</p><h1>Tools</h1><p class="short">The useful V7 helpers, tidied up for V11. These tools don’t save your input. Route checks and an optional Maestro preview are the only network requests.</p><nav aria-label="Jump to a tool">${labels}</nav></section><section class="card quick"><h2>Favourite V11 routes</h2><nav aria-label="V11 route shortcuts">${quick}</nav><p class="muted">Missing an old admin link? <a href="https://chatterfriendsstreambandit.co.uk/tools-page-original-global-pass-v7-12-136-test.html">Open the original V7 Tools page</a>. This does not change or bring back V7 admin permissions.</p></section><div class="grid">${cards}</div></main><script>${toolScript}</script></body></html>`;
