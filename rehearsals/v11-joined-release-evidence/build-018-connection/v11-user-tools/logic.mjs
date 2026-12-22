export function utilities(){
 const fail=s=>{throw Error(s);}, clean=s=>String(s??'').trim(), lines=s=>clean(s).split(/\r?\n/).map(clean).filter(Boolean);
 const decimal=s=>{s=clean(s);return /^\d+(?:[.,]\d+)?$/.test(s)?Number(s.replace(',','.')):NaN;};
 const token=/^[A-Za-z0-9_-]{5,128}$/;
 const url=s=>{try{return new URL(s);}catch{return null;}};
 const linkOk=u=>u?.protocol==='https:'&&!u.username&&!u.password&&!u.port;
 function rating(fields){
  const checked=fields.filter(([name,value])=>clean(value)).map(([name,value,max])=>{const n=decimal(clean(value).replace(/%$/,''));if(!Number.isFinite(n)||n>max)fail(name+' must be between 0 and '+max+'.');return [name,Math.round(n/max*100)];});
  if(!checked.length)fail('Enter at least one rating.');
  return {score:Math.round(checked.reduce((a,[,n])=>a+n,0)/checked.length),checked};
 }
 function runtime(mode,value){
  const s=clean(value).toLowerCase();let n;
  if(mode==='time'&&/^\d+(?::[0-5]?\d){1,2}$/.test(s))n=s.split(':').reduce((a,v)=>a*60+Number(v),0);
  else if(mode==='time'&&/^(?:(?:\d+(?:\.\d+)?)\s*h\s*)?(?:(?:\d+(?:\.\d+)?)\s*m\s*)?(?:(?:\d+(?:\.\d+)?)\s*s)?$/.test(s)&&s){
   n=[...s.matchAll(/(\d+(?:\.\d+)?)\s*([hms])/g)].reduce((sum,[,v,k])=>sum+Number(v)*({h:3600,m:60,s:1})[k],0);
  }else n=decimal(s)*(mode==='minutes'?60:1);
  if(!Number.isFinite(n)||n<0||n>3_600_000)fail('Enter valid seconds, minutes or a time such as 1:32:00.');
  const sec=Math.round(n),h=Math.floor(sec/3600),m=Math.floor(sec/60)%60,r=sec%60,p=v=>String(v).padStart(2,'0');
  return {seconds:sec,minutes:(sec/60).toFixed(2),clock:[p(h),p(m),p(r)].join(':'),friendly:[[h,'h'],[m,'m'],[r,'s']].filter(([v])=>v).map(([v,k])=>v+k).join(' ')||'0s'};
 }
 function naming(title,version){
  const name=clean(title).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
  let next='';
  if(clean(version)){
   const p=clean(version).match(/^v?(\d{1,5})\.(\d{1,5})\.(\d{1,5})$/i);
   if(!p)fail('Enter a version like 11.002.001.');
   if(Number(p[3])>=999)fail('This number has reached 999. Choose a fresh build number deliberately.');
   next='V'+p[1]+'.'+p[2]+'.'+String(Number(p[3])+1).padStart(p[3].length,'0');
  }
  if(!name&&!next)fail('Enter a title or version.');
  return {slug:name,file:name?name+'-test.html':'',next};
 }
 function mux(input){
  const s=clean(input);if(token.test(s))return s;
  const u=url(s);if(!linkOk(u)||u.search||u.hash)fail('Use a public Mux playback ID or a plain playback URL. Do not paste signed links or keys.');
  const m=u.hostname==='stream.mux.com'?u.pathname.match(/^\/([A-Za-z0-9_-]+)\.m3u8$/):u.hostname==='player.mux.com'?u.pathname.match(/^\/([A-Za-z0-9_-]+)\/?$/):null;
  if(!m||!token.test(m[1]))fail('No Mux playback ID found.');return m[1];
 }
 function maestro(input){
  const raw=clean(input),s=raw.match(/^<iframe\b[^<>]*?\ssrc\s*=\s*(["'])(.*?)\1[^<>]*>/is)?.[2]?.replace(/&amp;/g,'&')??raw;
  const u=url(s);if(!linkOk(u)||!['maestro.tv','www.maestro.tv'].includes(u.hostname)||!/^\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*\/?$/.test(u.pathname)||u.hash||[...u.searchParams.keys()].some(k=>k!=='embed'))fail('Use a public maestro.tv page link or iframe without private query parameters.');
  u.search='';u.searchParams.set('embed','true');return u.href;
 }
 function cast(input){
  const noise=s=>/^\d+$|^more at imdb\b|^(?:photos?|videos?|trailer|poster|official site|imdbpro|credited cast|full cast|cast overview|image|photo by|getty)(?:\s*[:(]|$)|\bat an event for\b/i.test(s);
  const tidy=s=>clean(s).replace(/\s+/g,' ').replace(/[;,.]+$/,'');
  const rows=lines(input).map(tidy).filter(x=>x&&!noise(x)),result=[];
  const explicit=s=>s.match(/^(.+?)\s+(?:as|--|:|-|—|–)\s+(.+)$/i);
  for(let i=0;i<rows.length;i++){
   const x=explicit(rows[i]);if(x){result.push(x[1]+' As '+x[2]);continue;}
   if(rows[i+1]?.toLowerCase()===rows[i].toLowerCase()&&rows[i+2]&&!explicit(rows[i+2])){result.push(rows[i]+' As '+rows[i+2].replace(/^as\s+/i,''));i+=2;}
   else if(rows[i+1]&&!explicit(rows[i+1])&&rows[i].toLowerCase()!==rows[i+1].toLowerCase()){result.push(rows[i]+' As '+rows[i+1].replace(/^as\s+/i,''));i++;}
  }
  return [...new Set(result)].join('\n');
 }
 function extract(input){return (String(input??'').match(/https?:\/\/[^\s"'<>]+|\b[A-Za-z0-9._-]+\.html(?:[?#][^\s"'<>]*)?/gi)??[]).map(s=>s.replace(/[),.;]+$/,'')).slice(0,100);}
 const list=s=>[...new Set(String(s??'').split(/[,\n]/).map(clean).filter(Boolean))];
 function tidy(input,mode){
  const seen=new Set(),rows=lines(input).filter(x=>{const k=x.toLowerCase();if(seen.has(k))return false;seen.add(k);return true;});
  return mode==='paragraph'?rows.join(' '):mode==='bullets'?rows.map(x=>'• '+x).join('\n'):rows.join('\n');
 }
 return {rating,runtime,naming,mux,maestro,cast,extract,list,tidy};
}
