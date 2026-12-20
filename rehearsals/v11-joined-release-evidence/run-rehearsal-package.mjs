import {readFile,readdir} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const root=dirname(fileURLToPath(import.meta.url));
const list=(await readdir(root,{recursive:true,withFileTypes:true})).filter(x=>!x.isDirectory())
 .map(x=>resolve(x.parentPath,x.name).slice(root.length+1)).sort();
const manifest=JSON.parse(await readFile(resolve(root,'checksums.json'),'utf8'));
assert.deepEqual(list,[...Object.keys(manifest),'checksums.json'].sort());
for(const [n,hash] of Object.entries(manifest))assert.equal(createHash('sha256').update(await readFile(resolve(root,n))).digest('hex'),hash,n);
assert(process.env.CHROMIUM_EXECUTABLE,'Set CHROMIUM_EXECUTABLE to the local Chromium binary.');
const env={
 PATH:process.env.PATH,HOME:process.env.HOME,TMPDIR:process.env.TMPDIR,
 PLAYWRIGHT_MODULE:process.env.PLAYWRIGHT_MODULE,PGLITE_MODULE:process.env.PGLITE_MODULE,
 CHROMIUM_EXECUTABLE:process.env.CHROMIUM_EXECUTABLE,
 V11_VISUAL_DIR:resolve(root,'visual'),V11_ACCOUNT_DIR:resolve(root,'account'),
 V11_WRITES_DIR:resolve(root,'writes'),V11_PLAYBACK_DIR:resolve(root,'playback'),
 V11_HLS_FILE:resolve(root,'vendor/dist/hls.min.js')
};
for(const [k,v] of Object.entries(env))if(v===undefined)delete env[k];
const names=['joined-preview','joined-playback','joined-account-writes','joined-watch-bridge','joined-native-resume','joined-tab-session','two-way-tabs'];
for(const n of names){
 const r=spawnSync(process.execPath,[resolve(root,'joined',n+'.browser.mjs')],{env,stdio:'inherit',timeout:120000});
 if(r.status!==0)throw Error(n+' failed: '+(r.error??r.signal??r.status));
}
console.log('PASS: all '+names.length+' package suites; '+Object.keys(manifest).length+' files checked.');
