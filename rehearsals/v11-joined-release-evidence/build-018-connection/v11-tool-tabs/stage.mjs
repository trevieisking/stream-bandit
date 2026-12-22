import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {readFileSync,writeFileSync} from 'node:fs';import {join} from 'node:path';import {pathToFileURL} from 'node:url';
import {mountToolTabs} from './tabs.mjs';
const dest=process.argv[2];assert(dest&&!dest.includes('.sites-checkout'));
const path=join(dest,'tools018.mjs'),rpath=join(dest,'connected018.mjs');
let {v11ToolsPage:page}=await import(pathToFileURL(path).href);
const swap=(s,a,b)=>{assert.equal(s.split(a).length,2,a);return s.replace(a,()=>b);};
const route=readFileSync(rpath,'utf8');
const found=page.match(/<script>([\s\S]+)<\/script>/);assert(found);
const script=found[1]+'\n('+mountToolTabs.toString()+')(document,window);';new Function(script);
const sha=x=>"'sha256-"+createHash('sha256').update(x).digest('base64')+"'";
let i=0;
page=page.replace('<nav aria-label="Jump to a tool">','<div role="tablist" id="tool-tabs" aria-label="Tools">').replace(/<div role="tablist" id="tool-tabs" aria-label="Tools">(.+?)<\/nav>/,(_,links)=>{
 const buttons=links.replace(/<a class="pill" href="#([a-z]+)">([^<]+)<\/a>/g,(_a,id,label)=>{
  i++;return '<button type="button" class="tool-tab" role="tab" id="tab-'+id+'" aria-controls="'+id+'" aria-selected="'+(id==='rating')+'" tabindex="'+(id==='rating'?0:-1)+'">'+label+'</button>';
 });assert.equal(i,12);return '<div role="tablist" id="tool-tabs" aria-label="Tools">'+buttons+'<button type="button" class="tool-tab" role="tab" id="tab-shortcuts" aria-controls="shortcuts" aria-selected="false" tabindex="-1">V11 shortcuts</button></div>';
});
const panel=(s,id)=>s+' id="'+id+'" role="tabpanel" aria-labelledby="tab-'+id+'" tabindex="0"'+(id==='rating'?'':' hidden')+'>';
page=page.replace(/(<section class="card") id="([a-z]+)">/g,(_,s,id)=>panel(s,id));
page=swap(page,'<section class="card quick">',panel('<section class="card quick"','shortcuts'));
page=swap(page,'<div class="grid">','<div class="tool-panels">');
page=swap(page,'</style>',`\n[hidden]{display:none!important}#tool-tabs{display:flex;flex-wrap:wrap;gap:.45rem;margin-top:1rem}.tool-tab[aria-selected=true]{background:#1a50a6;color:#fff;border-color:#1a50a6}.tool-tab{overflow-wrap:anywhere;max-width:100%;min-height:2.75rem}.tool-panels>.card{max-width:56rem}.tool-panels .fields:has(>label:only-child){grid-template-columns:minmax(0,1fr)}[role=tabpanel]:focus-visible{outline:3px solid var(--accent);outline-offset:4px}\n</style>`);
page=swap(page,'<script>'+found[1]+'</script>','<script>'+script+'</script>');
writeFileSync(path,'export const v11ToolsPage='+JSON.stringify(page)+';\n');
writeFileSync(rpath,swap(route,sha(found[1]),sha(script)));
