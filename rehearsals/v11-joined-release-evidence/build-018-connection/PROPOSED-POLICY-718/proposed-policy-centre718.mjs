import {createHash} from 'node:crypto';
import {selectPolicy} from './policy-centre018.mjs';
import {proposalSource,proposedPolicyRecords,proposalPack} from './proposed-policy-text718.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-policy-centre-v11.0.001-build-018-test.html',hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const literal=v=>JSON.stringify(v).replaceAll('<','\\u003c').replaceAll('\u2028','\\u2028').replaceAll('\u2029','\\u2029');
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Exact proposal anchor changed');return s.replace(a,()=>b);};
const card=(id,heading,text,actions)=>'<section id="'+id+'" aria-label="'+esc(heading)+'" hidden><h3>'+esc(heading)+'</h3><pre class="draft" id="'+id+'Text">'+esc(text)+'</pre><div class="tools">'+actions+'</div></section>';
const btn=(id,label)=>'<button type="button" id="'+id+'">'+label+'</button>';
export function proposalMarkup(slug){
 const doc=proposedPolicyRecords[slug];if(!doc||slug==='pricing-annex'||slug==='launch-review')throw Error('Unknown proposal');
 return '<section class="card" id="v11ProposedPolicy" aria-label="Proposed V11 agreements"><h2>Proposed V11 agreement</h2><p class="eyebrow">Private review · 29 December 2026 · Not effective or published</p><p>Prepared against current Stream Bandit V11 features and Future Pricing. The archived originals and your saved drafts remain unchanged. Legal review and launch checks are required.</p><div class="tools">'+btn('v11OpenProposal','Read proposed wording')+btn('v11OpenAnnex','Pricing and feature annex')+btn('v11DownloadProposalPack','Download all eight proposed agreements')+'</div><p id="v11ProposalStatus" role="status"></p>'+card('v11ProposalView',doc.title,doc.body,btn('v11CopyProposal','Copy proposed wording')+btn('v11DownloadProposal','Download proposed wording')+btn('v11UseProposal','Load proposal into draft editor')+btn('v11CloseProposal','Close proposed wording'))+card('v11ProposalAnnex','Pricing and feature annex · Planning only',proposedPolicyRecords['pricing-annex'].body,btn('v11CopyAnnex','Copy pricing annex')+btn('v11DownloadAnnex','Download pricing annex')+btn('v11CloseAnnex','Close pricing annex'))+'<details><summary>Legal and operational review checklist</summary><pre class="draft">'+esc(proposedPolicyRecords['launch-review'].body)+'</pre></details><p><a href="stream-bandit-future-pricing-v11.0.001-build-018-test.html">Open Future Pricing</a></p></section>';
}
const wiring=String.raw`
 const proposalStatus=document.getElementById('v11ProposalStatus');
 const proposalView=document.getElementById('v11ProposalView'),proposalText=document.getElementById('v11ProposalViewText');
 const proposalAnnex=document.getElementById('v11ProposalAnnex'),proposalAnnexText=document.getElementById('v11ProposalAnnexText');
 const proposalOpen=document.getElementById('v11OpenProposal'),annexOpen=document.getElementById('v11OpenAnnex');
 function proposalVisible(card,node,doc){return !document.hidden&&card.isConnected&&!card.hidden&&node.textContent===doc.body;}
 function proposalToggle(card,node,doc,button,show){if(node.textContent!==doc.body)return;card.hidden=!show;if(show){card.tabIndex=-1;card.focus();}else {stopOfflinePolicyReader();button.focus();}}
 async function proposalCopy(card,node,doc){if(!proposalVisible(card,node,doc))return;try{await navigator.clipboard.writeText(doc.body);proposalStatus.textContent='Exact proposed wording copied. Nothing saved or published.';}catch{proposalStatus.textContent='Clipboard unavailable. Use Download instead.';}}
 function proposalDownload(value,file){if(document.hidden)return;const uri=URL.createObjectURL(new Blob([value],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=uri;a.download=file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(uri),1500);proposalStatus.textContent='Private proposal downloaded. Nothing saved or published.';}
 proposalOpen.onclick=()=>proposalToggle(proposalView,proposalText,proposedDoc,proposalOpen,true);
 annexOpen.onclick=()=>proposalToggle(proposalAnnex,proposalAnnexText,proposedAnnex,annexOpen,true);
 document.getElementById('v11CloseProposal').onclick=()=>proposalToggle(proposalView,proposalText,proposedDoc,proposalOpen,false);
 document.getElementById('v11CloseAnnex').onclick=()=>proposalToggle(proposalAnnex,proposalAnnexText,proposedAnnex,annexOpen,false);
 document.getElementById('v11CopyProposal').onclick=()=>void proposalCopy(proposalView,proposalText,proposedDoc);
 document.getElementById('v11CopyAnnex').onclick=()=>void proposalCopy(proposalAnnex,proposalAnnexText,proposedAnnex);
 document.getElementById('v11DownloadProposal').onclick=()=>{if(proposalVisible(proposalView,proposalText,proposedDoc))proposalDownload(proposedDoc.body,'stream-bandit-'+slug+'-v11-proposed.txt');};
 document.getElementById('v11DownloadAnnex').onclick=()=>{if(proposalVisible(proposalAnnex,proposalAnnexText,proposedAnnex))proposalDownload(proposedAnnex.body,'stream-bandit-v11-pricing-planning-annex.txt');};
 document.getElementById('v11DownloadProposalPack').onclick=()=>proposalDownload(proposedPack,'stream-bandit-v11-proposed-agreements-review.txt');
 document.getElementById('v11UseProposal').onclick=()=>{if(proposalVisible(proposalView,proposalText,proposedDoc)&&!dialog.open)void open(true,true);};
 addOfflinePolicyReader('proposal',proposalView,proposalText);addOfflinePolicyReader('pricing-annex',proposalAnnex,proposalAnnexText);
`;
export function patchProposalScript(s,slug){
 const doc=proposedPolicyRecords[slug];if(!doc)throw Error('Unknown proposal');
 s=once(s," const section=document.querySelector('main'),slug=section.dataset.policy, name=section.dataset.document;"," const section=document.querySelector('main'),slug=section.dataset.policy, name=section.dataset.document;\n const proposedDoc="+literal(doc)+",proposedAnnex="+literal(proposedPolicyRecords['pricing-annex'])+",proposedPack="+literal(proposalPack)+";");
 s=once(s,"async function open(edit){\n  if(busy)return;","async function open(edit,useProposal=false){\n  if(busy||dialog.open)return;");
 s=once(s,"initial=d??recovered??await source();","initial=useProposal?{body:proposedDoc.body,version:'V11-review-1'}:d??recovered??await source();");
 s=once(s,"status.textContent=recovered?'Recovered an unsaved draft from this browser tab. Save it to your account when ready.':'Edit your private draft. The original remains unchanged.';","status.textContent=useProposal?'Proposed wording loaded into the editor only. The saved draft remains unchanged until you explicitly Save.':recovered?'Recovered an unsaved draft from this browser tab. Save it to your account when ready.':'Edit your private draft. The original remains unchanged.';");
 s=once(s,"r.kind==='original'?original?.slug===slug&&original?.body===r.body:reviewed===r.shown&&reviewed?.draft?.body===r.body","r.kind==='original'?original?.slug===slug&&original?.body===r.body:r.kind==='proposal'?r.shown===proposedDoc&&proposedDoc.body===r.body:r.kind==='pricing-annex'?r.shown===proposedAnnex&&proposedAnnex.body===r.body:reviewed===r.shown&&reviewed?.draft?.body===r.body");
 s=once(s,"if(r.kind==='draft'){if(!sameReview(r.shown,fresh))throw Error();return;}","if(r.kind==='draft'){if(!sameReview(r.shown,fresh))throw Error();return;}\n  if(r.kind==='proposal'||r.kind==='pricing-annex')return;");
 s=once(s,"const account=session(),shown=kind==='original'?original:reviewed,body=kind==='original'?shown?.body:shown?.draft?.body;","const account=session(),shown=kind==='original'?original:kind==='proposal'?proposedDoc:kind==='pricing-annex'?proposedAnnex:reviewed,body=kind==='draft'?shown?.draft?.body:shown?.body;");
 s=once(s," addOfflinePolicyReader('original',archive,document.getElementById('originalText'));addOfflinePolicyReader('draft',view,text);"," addOfflinePolicyReader('original',archive,document.getElementById('originalText'));addOfflinePolicyReader('draft',view,text);\n"+wiring);
 return s;
}
export function mountProposedPolicy718(inner){return{async fetch(req,env,ctx){const r=await inner.fetch(req,env,ctx),u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==origin||u.pathname!==path||u.searchParams.has('mode')||!req.headers.get('oai-authenticated-user-id')?.trim()||!env?.V11_PLAYLIST_DB||Date.now()>=Date.UTC(2027,0,24)||r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;
 const slug=selectPolicy(u.searchParams.get('policy')),h=new Headers(r.headers),csp=h.get('content-security-policy')??'',html=await r.text(),anchor='<section class="card" id="platformPolicyPack"';if(!html.includes('<main data-policy="'+slug+'"')||html.split(anchor).length!==2)return new Response(html,r);const matches=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m=>m[2].includes('function offlinePolicyCurrent(r)')&&m[2].includes('async function open(edit)'));
 if(matches.length!==1)return new Response(html,r);const s=matches[0][2];if(csp.split(hash(s)).length!==2||html.split(s).length!==2)return new Response(html,r);let patched;try{patched=patchProposalScript(s,slug);}catch{return new Response(html,r);}
 const out=html.replace(anchor,()=>proposalMarkup(slug)+anchor).replace(s,()=>patched);h.set('content-security-policy',csp.replace(hash(s),hash(patched)));h.delete('content-length');h.delete('etag');return new Response(out,{status:r.status,headers:h});
}};}
