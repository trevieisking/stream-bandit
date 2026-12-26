import {jpeg} from './helpers/receipt-image.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {makeCreatorContactHandler,creatorContactPath,creatorContactEdge} from '../dist/server/creator-contact-connected018.mjs';
import {accountContactScript,accountContactHash,accountContactInboxScript,accountContactInboxHash} from '../dist/server/creator-contact-edit018.mjs';
import {beforeCreatorReceiptExport as worker,beforeReceiptHistory} from '../dist/server/index.js';
import {receiptHistoryScript,receiptHistoryHash} from '../dist/server/receipt-history-clarity018.mjs';
const a='aaaaaaaa-aaaa-4111-8111-aaaaaaaaaaaa',b='bbbbbbbb-bbbb-4111-8111-bbbbbbbbbbbb',s='cccccccc-cccc-4111-8111-cccccccccccc',t='dddddddd-dddd-4111-8111-dddddddddddd',req='eeeeeeee-eeee-4111-8111-eeeeeeeeeeee',origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',projectUrl='https://xzxqfrvqdgkzwujbkdbk.supabase.co',serviceKey='fictional private privileged credential',publishableKey='sb_publishable_fixture';
const note={topic:'bug',rating:null,body:'Fictional note',feedbackDate:'2026-12-23',senderName:'Fictional caller',replyEmail:'fictional@example.invalid',screenshot:jpeg};
function fixture(){
 let exists=true;const rows=[],calls=[];
 const fetcher=async(raw,o)=>{const u=new URL(raw),p=u.pathname,actor=o.headers.authorization==='Bearer a.b.c'?a:b;calls.push([p,o.method]);assert.equal(u.origin,projectUrl);
 if(p==='/auth/v1/user')return Response.json({id:actor,is_anonymous:false});if(p.endsWith('sb_is_owner'))return Response.json(true);if(p.endsWith('/sb_profiles'))return Response.json([{id:actor,account_status:'active'}]);
 assert.equal(o.headers.authorization,'Bearer '+serviceKey);
 if(p.endsWith('/sb_site_pages')){const owner=u.searchParams.get('owner_id').slice(3);return Response.json(exists?[{id:owner===a?s:t,owner_id:owner,design_title:'Fictional site'}]:[]);}
 if(p.endsWith('/sb_v11_site_contact_receipts'))return Response.json(rows.filter(x=>u.searchParams.get('owner_id')==='eq.'+x.owner_id&&u.searchParams.get('site_id')==='eq.'+x.site_id&&(!u.searchParams.has('request_id')||u.searchParams.get('request_id')==='eq.'+x.request_id)));
 if(p.endsWith('/sb_v11_insert_site_contact')){const x=JSON.parse(o.body);assert.equal(x.p_owner,a);assert.equal(x.p_site,s);if(rows.some(r=>r.request_id===x.p_request))return Response.json(0);rows.push({id:x.p_id,owner_id:a,site_id:s,request_id:x.p_request,created_at:'2026-12-23T19:00:00Z',contact:Object.fromEntries(Object.entries(x.p_contact).reverse())});return Response.json(1);}
 if(p.endsWith('/sb_v11_delete_site_contact')){const x=JSON.parse(o.body),i=rows.findIndex(r=>r.id===x.p_receipt&&r.owner_id===x.p_owner&&r.site_id===x.p_site);if(i<0)return Response.json(0);rows.splice(i,1);return Response.json(1);}
 throw Error('unexpected');};
 const handler=makeCreatorContactHandler({projectUrl,publishableKey,serviceKey,fetcher});
 const send=(body,auth='Bearer a.b.c')=>handler(new Request(projectUrl+'/functions/v1/'+creatorContactEdge,{method:'POST',headers:{origin,authorization:auth,'content-type':'application/json'},body:JSON.stringify({site:'account-contact',...body})}));
 return {send,calls,remove:()=>exists=false};
}
const ok=async r=>{assert.equal(r.status,200);return r.json();};
test('actual site-scoped receipt: submit once, retry idempotently, read correct inbox, other site denied, exact removal',async()=>{
 const {send,calls,remove}=fixture();assert.equal((await ok(await send({action:'contact-view'}))).site.pageId,s);
 const m={action:'contact-submit',pageId:s,requestId:req,contact:note};assert.equal((await send({...m,contact:{...note,feedbackDate:'2026-02-30'}})).status,400);assert.equal((await send(m,'Bearer d.e.f')).status,404);
 const r=await ok(await send(m));assert.deepEqual(await ok(await send(m)),r);assert.equal((await send({...m,contact:{...note,body:'Changed'}})).status,409);
 const inbox=await ok(await send({action:'inbox'}));assert.equal(inbox.receipts.length,1);assert.equal(inbox.receipts[0].replyEmail,note.replyEmail);assert.equal(inbox.receipts[0].feedbackDate,note.feedbackDate);assert.equal(inbox.receipts[0].screenshot,jpeg);assert.deepEqual((await ok(await send({action:'inbox'},'Bearer d.e.f'))).receipts,[]);
 assert.equal((await send({action:'delete-contact',pageId:t,receiptId:r.receipt.id},'Bearer d.e.f')).status,404);
 assert.equal((await ok(await send({action:'delete-contact',pageId:s,receiptId:r.receipt.id}))).deletedReceiptId,r.receipt.id);assert.deepEqual((await ok(await send({action:'inbox'}))).receipts,[]);
 remove();assert.equal((await send(m)).status,404);assert.equal((await ok(await send({action:'inbox'}))).site,null);
 assert.ok(calls.filter(x=>x[1]==='POST').every(([p])=>p.endsWith('sb_is_owner')||p.endsWith('sb_v11_insert_site_contact')||p.endsWith('sb_v11_delete_site_contact')));
});
test('exact approved contact route and account inbox share a private note connection, owner gate and CSP hashes',async()=>{
 for(const [script,hash] of [[accountContactScript,accountContactHash],[accountContactInboxScript,accountContactInboxHash]])assert.equal(hash,"'sha256-"+createHash('sha256').update(script).digest('base64')+"'");
 const env={V11_PLAYLIST_DB:{prepare(){throw Error('render must not query');}}},p=origin+'/v11/connected/stream-bandit-',req=(n,q,auth=true)=>new Request(p+n+'-v11.0.001-build-018-test.html'+q,{headers:auth?{'oai-authenticated-user-id':'fixture'}:{}});
 for(const [n,q,script,hash] of [['site-contact','?mode=account-contact',accountContactScript,accountContactHash],['site-inbox','?mode=account-pages',accountContactInboxScript,accountContactInboxHash]]){const base=await beforeReceiptHistory.fetch(req(n,q),env);assert.equal(base.status,200);assert.ok((await base.text()).includes(script));assert.ok(base.headers.get('content-security-policy').includes(hash));const r=await worker.fetch(req(n,q),env),expected=n==='site-inbox'?receiptHistoryScript:script,expectedHash=n==='site-inbox'?receiptHistoryHash:hash;assert.equal(r.status,200);assert.ok((await r.text()).includes(expected));assert.ok(r.headers.get('content-security-policy').includes(expectedHash));assert.equal((await worker.fetch(req(n,q,false),env)).status,401);}
 assert.doesNotMatch(await(await worker.fetch(req('site-contact','?mode=sample'),env)).text(),/\/v11\/api\/creator-account-contact/);
});
