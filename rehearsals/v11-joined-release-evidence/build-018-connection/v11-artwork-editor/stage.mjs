import assert from 'node:assert/strict';import {readFileSync,writeFileSync} from 'node:fs';import {createHash} from 'node:crypto';import {join} from 'node:path';import {pathToFileURL} from 'node:url';
import {script,html} from './page.mjs';
const dest=process.argv[2];assert(dest&&!dest.includes('.sites-checkout'));new Function(script);
const p=join(dest,'artwork-prep018.mjs'),r=join(dest,'connected018.mjs');let source=readFileSync(r,'utf8');
const {artworkPrepPage:before}=await import(pathToFileURL(p).href);const previous=before.match(/<script>([\s\S]+)<\/script>/)[1];
const sha=x=>"'sha256-"+createHash('sha256').update(x).digest('base64')+"'";
assert.equal(source.split(sha(previous)).length,2);source=source.replace(sha(previous),sha(script));
writeFileSync(r,source);writeFileSync(p,'export const artworkPrepPage='+JSON.stringify(html)+';\n');
