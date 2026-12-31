import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {privateReviewScript,privateReviewCsp,privateReviewHtml,isolatedReviewScript} from '../dist/server/creator-review-edit018.mjs';
test('private queue filter exact channel, status, title and archive; website filter uses only receipt labels and status',()=>{
 assert.match(privateReviewScript,/r\.channelId===queueChannel/);assert.match(privateReviewScript,/r\.status===queueStatus/);assert.match(privateReviewScript,/r\.status===receiptFilter\.status/);assert.match(privateReviewScript,/receiptFilter\.view==='Archived'\?r\.archived===true/);assert.match(privateReviewScript,/if\(destinationDialog!==dlg\|\|!dlg\.open\|\|!same\(identity\)\|\|busy\)return/);
 assert.match(privateReviewScript,/receiptFilter\.view=restoring\?'Active':'Archived';await read\(\)/);assert.match(privateReviewScript,/expectedRevision:row\.revision/);assert.doesNotMatch(isolatedReviewScript,/Filter submissions/);
});
test('private review exact script hash and existing no-public-publish controls remain',()=>{
 const h="'sha256-"+createHash('sha256').update(privateReviewScript).digest('base64')+"'";
 assert.ok(privateReviewCsp.includes(h));assert.ok(privateReviewHtml.includes(privateReviewScript));assert.doesNotMatch(privateReviewScript,/a\.append\(btn\('Publish to /);assert.match(privateReviewScript,/confirmPublish'\)\.disabled=true/);new Function(privateReviewScript);
});
