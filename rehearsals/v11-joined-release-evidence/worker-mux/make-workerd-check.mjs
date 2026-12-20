import {readFile,writeFile} from 'node:fs/promises';
const nodeTest=await readFile(new URL('provider-transport.test.mjs',import.meta.url),'utf8');
if(!nodeTest.includes("import assert from 'node:assert/strict';"))throw Error('Unexpected fixture shape.');
const prelude=`
const cases=[];
function test(name,fn){cases.push([name,fn]);}
function assert(value){if(!value)throw Error('Expected truthy');}
assert.equal=(actual,expected)=>{if(!Object.is(actual,expected))throw Error('Different values: '+actual+' / '+expected);};
assert.deepEqual=(actual,expected)=>{if(JSON.stringify(actual)!==JSON.stringify(expected))throw Error('Different structure');};
assert.rejects=async promise=>{let rejected=false;try{await promise;}catch{rejected=true;}if(!rejected)throw Error('Expected rejection');};
`;
const epilogue=`
import {makeConnectedServices} from "./connected-services.mjs";
test("coordinator opens only isolated Mux; disconnect and wrong environment stay closed",async()=>{
 const h=rig();
 const c=makeConnectedServices({supabaseUrl:"https://fixture.supabase.co",expectedSupabaseOrigin:"https://fixture.supabase.co",publishableKey:"sb_publishable_fixture_only",makeLibrary:()=>()=>{throw Error("Library should stay closed");},muxTransport:h.provider,fetcher:async()=>{throw Error("No database or Storage requests");}});
 assert.equal(await c.connectMux(),true);
 assert.deepEqual(c.status(),{database:"closed",storage:"closed",mux:"connected"});
 c.disconnect("mux");
 assert.deepEqual(c.status(),{database:"closed",storage:"closed",mux:"closed"});
 h.to("production");
 assert.equal(await c.connectMux(),false);
 assert(h.calls.every(x=>x.method==="GET"&&x.path.endsWith("/whoami")));
});

export default {async fetch(request){
 if(request.method!=='GET'||new URL(request.url).pathname!=='/fixture-check')return new Response(null,{status:404});
 const result=[];
 for(const [name,fn] of cases){try{await fn();result.push({name,pass:true});}catch(err){result.push({name,pass:false,error:err.message});}}
 return Response.json({cases:result},{status:result.every(c=>c.pass)?200:500});
}};
`;
await writeFile(new URL('isolated-check.mjs',import.meta.url),prelude+nodeTest.replace("import {test} from 'node:test';\n","").replace("import assert from 'node:assert/strict';\n","")+epilogue);
