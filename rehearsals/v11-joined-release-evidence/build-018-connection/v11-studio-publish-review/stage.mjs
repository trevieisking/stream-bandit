import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {checkStudioDraft} from './review.mjs';
const dest=process.argv[2];assert(dest&&!dest.includes('.sites-checkout'));
const swap=(s,a,b)=>{assert.equal(s.split(a).length,2,a);return s.replace(a,()=>b);};
let {templateScript:s}=await import(pathToFileURL(join(dest,'form-template-picker.mjs')).href);
s=swap(s,"const releasePanel=(d,j)=>{",checkStudioDraft.toString()+`
const draftReview=()=>'<section class="panel sidefield studio-inline" aria-labelledby="draftReviewHeading"><p class="eyebrow">Creator publishing</p><h3 id="draftReviewHeading">Before you publish</h3><p>Check the saved draft in this browser. This does not publish or change your site.</p><div class="actions"><button type="button" class="action" id="runDraftReview">Check saved draft</button></div><div id="draftReviewResults" aria-live="polite"></div><details><summary>What still needs connecting</summary><ul class="safe-list"><li>Account-backed draft and approved release, with a rollback.</li><li>Site address and HTTPS verification.</li><li>Server-side plan checks. Free sites keep Stream Bandit branding.</li><li>Creator inbox delivery and eligible video blocks only.</li></ul></details></section>';
const releasePanel=(d,j)=>{`);
s=swap(s,"+pageManager(d)+formDesigner(d)+releasePanel(d,journal)", "+pageManager(d)+formDesigner(d)+draftReview()+releasePanel(d,journal)");
const anchor=" q(root,'#publishDraft').onclick=()=>askRelease('publish');";
s=swap(s,anchor,` q(root,'#runDraftReview').onclick=()=>{
  const out=q(root,'#draftReviewResults'),current=own(s.id);
  if(!current){out.textContent='Open a draft you own to run the check.';return;}
  const latest=draft(current),isStale=latest.revision!==d.revision,unsaved=dirty();
  const list=document.createElement('ul');list.className='safe-list';
  for(const row of checkStudioDraft(latest,{unsaved,changedElsewhere:isStale})){
   const item=document.createElement('li'),label=document.createElement('strong');
   label.textContent=row.name+' · '+row.status;item.append(label,document.createTextNode(' — '+row.detail));list.append(item);
  }
  out.replaceChildren(list);
 };
 q(root,'#editor').addEventListener('input',()=>{const out=q(root,'#draftReviewResults');if(out.childNodes.length)out.textContent='Draft settings changed. Save and check again.';});
`+anchor);
new Function(s);
const hash="'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
writeFileSync(join(dest,'studio-publish-review018.mjs'),'export const publishReviewScript='+JSON.stringify(s)+';\nexport const publishReviewHash='+JSON.stringify(hash)+';\n');
const route=join(dest,'connected018.mjs');
let r=readFileSync(route,'utf8');
r="import {publishReviewScript,publishReviewHash} from './studio-publish-review018.mjs';\n"+r;
r=swap(r,"   const controlSample=", "   const studioReview=testReceiptView&&name==='stream-bandit-studio-v11.0.001-build-018-test.html';\n   const controlSample=");
r=swap(r,"(testReceiptView?templateScript:builderScript)","(studioReview?publishReviewScript:testReceiptView?templateScript:builderScript)");
r=swap(r,"testReceiptView?templateHash:builderHashAfter","studioReview?publishReviewHash:testReceiptView?templateHash:builderHashAfter");
writeFileSync(route,r);
