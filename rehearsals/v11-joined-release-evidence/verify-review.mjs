import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,readdir,mkdtemp,rm} from 'node:fs/promises';
import {join,dirname,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const root=dirname(fileURLToPath(import.meta.url));
const digest=b=>createHash('sha256').update(b).digest('hex');
const contents=(await readdir(root,{recursive:true,withFileTypes:true})).filter(e=>!e.isDirectory())
 .map(x=>resolve(x.parentPath,x.name).slice(root.length+1)).sort();
const expected=JSON.parse(await readFile(join(root,'integrity.json'),'utf8'));
const sources=JSON.parse(await readFile(join(root,'REVIEW-PINS.json'),'utf8')).files;
assert.deepEqual(contents,[...Object.keys(expected),'integrity.json'].sort(),'bundle file inventory');
for(const [filename,sha] of Object.entries(expected)){
 const actual=digest(await readFile(join(root,filename)));
 assert.equal(actual,sha,filename);
 if(Object.hasOwn(sources,filename))assert.equal(actual,sources[filename],filename+' source pin');
}
assert(process.env.PG_BIN_DIR&&process.env.CHROMIUM_EXECUTABLE,'Set PG_BIN_DIR and CHROMIUM_EXECUTABLE to local executables.');
const base=await mkdtemp(join(tmpdir(),'sb-v11-review-run-'));
const p=(...x)=>join(root,...x);
const pack=(...x)=>join(base,...x);
const env={
 PATH:process.env.PATH,HOME:process.env.HOME,TMPDIR:process.env.TMPDIR,
 PG_BIN_DIR:process.env.PG_BIN_DIR,PG_MODULE:process.env.PG_MODULE,
 PGLITE_MODULE:process.env.PGLITE_MODULE,PLAYWRIGHT_MODULE:process.env.PLAYWRIGHT_MODULE,
 CHROMIUM_EXECUTABLE:process.env.CHROMIUM_EXECUTABLE,
 V7_LEGACY_DIR:p('legacy'), V7_GENERATED_HLS_DIR:pack('playback','sample'), V7_PLAYER_DIR:pack('playback'),
 V7_HLS_JS:pack('vendor','dist','hls.min.js'), V11_MUX_CLIP:p('media','generated-fixture.mp4'),
 V11_PLAYER_DIR:p('guard'),V11_HLS_FILE:pack('vendor','dist','hls.min.js'),TEST_CLIP:p('media','generated-fixture.mp4'),
 GUARD_MODULE:p('guard','mux-guard.mjs')
};
for(const [key,value] of Object.entries(env))if(value===undefined)delete env[key];
function run(binary,args){
 const r=spawnSync(binary,args,{env,stdio:'inherit',timeout:210000});
 if(r.status!==0)throw Error(binary+' did not finish: '+(r.error??r.signal??r.status));
}
try{
 // The nested archive is known by a fixed, externally recorded digest.
 const prior=p('prior-pack','a.tgz');
 assert.equal(digest(await readFile(prior)),'290697bf4ac1cbb8d187908d70aa26b7892aa1e9afcebf1b6896bcbf9e1ddddc');
 run('tar',['-xzf',prior,'-C',base]);
 // Supply the browser adapter from the checked archive next to the separately verified server signing guard.
 const {copyFile}=await import('node:fs/promises');
 const playerDir=join(base,'playback');
 await copyFile(p('guard','mux-guard.mjs'),join(playerDir,'mux-guard.mjs'));
 env.V11_PLAYER_DIR=playerDir;
 run(process.execPath,['--test',p('privacy','media-privacy.test.mjs'),p('invite','viewer-read-fixture.test.mjs'),
  ...['atomic-write-fixture.test.mjs','atomic-write-native.test.mjs'].map(n=>p('atomic',n)),
  ...['account-writes.test.mjs','progress-fence.test.mjs','composite-policy.test.mjs','supabase-staged-writer.test.mjs'].map(n=>p('writes',n)),
  ...['fixture-flow.test.mjs','upload-test-gate.test.mjs','provider-transport.test.mjs','slot-ledger.test.mjs','upload-target.test.mjs'].map(n=>p('mux',n))]);
 run(process.execPath,[p('v7','legacy-metadata.browser.mjs')]);
 run(process.execPath,[p('mux','browser-mux-intake.test.mjs')]);
 // Re-extract before the original package runner so the original file-set check stays strict.
 await rm(join(playerDir,'mux-guard.mjs'));
 run(process.execPath,[pack('run-rehearsal-package.mjs')]);
 console.log('PASS: review bundle, supplemental tests, and the original joined browser suites.');
}finally{await rm(base,{recursive:true,force:true});}
