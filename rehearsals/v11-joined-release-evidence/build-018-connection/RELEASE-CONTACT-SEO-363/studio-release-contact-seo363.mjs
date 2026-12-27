import {createHash} from 'node:crypto';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html';
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
export function additionalWebsiteReleaseChecks(record){
 const pages=record?.state?.pages;if(!Array.isArray(pages))return [];
 const hosts=pages.flatMap(p=>Array.isArray(p.blocks)?p.blocks:[]).filter(b=>b?.type==='host').length;
 const visible=pages.filter(p=>p.inMenu!==false),prepared=pages.filter(p=>typeof p.seo?.slug==='string'&&p.seo.slug.length>0),title=visible.filter(p=>typeof p.seo?.title==='string'&&p.seo.title.trim()).length,description=visible.filter(p=>typeof p.seo?.description==='string'&&p.seo.description.trim()).length;
 const reserved=new Set(['admin','api','auth','assets','login','logout','signup','settings','studio','robots-txt','sitemap-xml','favicon-ico','account','checkout']);
 const paths=prepared.map(p=>p.seo.slug),valid=paths.every(s=>s.length<=60&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)&&!reserved.has(s))&&new Set(paths).size===paths.length;
 return [
  {name:'Contact the host links',status:hosts?'Public delivery pending':'Not used',detail:hosts?hosts+' saved contact link(s), including hidden pages. Private contact is connected; visitor delivery, permissions and abuse protection must be verified separately.':'No Contact the host blocks placed.'},
  {name:'Page URL & SEO',status:!valid?'Needs attention':!pages.length?'Not used':prepared.length===pages.length?'Paths prepared':'Preparation pending',detail:!valid?'A saved URL path is invalid, reserved or duplicated. Review Pages and Menus before release.':!pages.length?'No saved pages.':prepared.length+' of '+pages.length+' saved pages have a chosen URL path (including hidden pages). '+title+' of '+visible.length+' visible pages have a custom search title; '+description+' of '+visible.length+' have a search description. Search metadata is optional. No public URL or indexing has been verified.'}
 ];
}
export function enhanceReleaseContactSeo(script){
 const anchor="   const result=assessRelease(before);if(!result){out.textContent='Saved account draft unavailable. Try again.';return;}";
 if(script.split(anchor).length!==2||!script.includes('Direct private uploads')||!script.includes('Website policies · Legal review required'))throw Error('Current release readiness contract changed');
 return script.replace(anchor,()=>anchor+'\n   result.rows.push(...('+additionalWebsiteReleaseChecks.toString()+')(before));');
}
export function mountReleaseContactSeo(inner){return{async fetch(req,env,ctx){
 const r=await inner.fetch(req,env,ctx),u=new URL(req.url);
 if(r.status!==200||req.method!=='GET'||u.origin!==origin||u.pathname!==path||u.searchParams.has('mode')||!env?.V11_PLAYLIST_DB||!r.headers.get('content-type')?.includes('text/html'))return r;
 const html=await r.text(),headers=new Headers(r.headers);let csp=headers.get('content-security-policy')??'',count=0;
 const output=html.replace(/<script>([\s\S]*?)<\/script>/g,(all,s)=>{if(!s.includes('const result=assessRelease(before)')||!s.includes('Website policies · Legal review required')||!csp.includes(hash(s)))return all;const next=enhanceReleaseContactSeo(s);csp=csp.replace(hash(s),hash(next));count++;return '<script>'+next+'</script>';});
 if(count!==1)return new Response(html,r);headers.set('content-security-policy',csp);headers.delete('content-length');headers.delete('etag');return new Response(output,{status:r.status,headers});
}};}
