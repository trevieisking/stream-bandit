import {readFileSync} from 'node:fs';
import {test} from 'node:test';
const source=readFileSync(new URL('../manic-studio-v3.js',import.meta.url),'utf8');
const build=new Function("return function(source){\n  const part=source.slice(source.indexOf('const pendingCustomSamples='),source.indexOf('\\n',source.indexOf('\\n}',source.indexOf('async function loadCustomSample('))+2));\n  return new Function(\"let selected=0; const customSamples={},customSampleNames={}, status={}; const channels=[{name:'Drums'},{name:'Bass'}]; const ctx={decodeAudioData:async data=>data}; function audio(){} function setText(key,value){status[key]=value} \"+part+\";return {loadCustomSample, clearCustomSample, select(row){selected=row},customSampleNames,status}\")();\n}")();
async function verify(source){
 const test=[];const file=(name)=>({name,arrayBuffer:async()=>new ArrayBuffer(1)});
 const delayed=(name)=>{let resolve;const waiting=new Promise(r=>resolve=r);return {file:{name,arrayBuffer:()=>waiting},finish:()=>resolve(new ArrayBuffer(1))}};
 const eq=(v,m)=>{if(!v)throw Error(m);test.push(m)};
 let s=build(source),a=delayed("Kick.wav");let x=s.loadCustomSample(a.file);s.select(1);a.finish();await x;
 eq(s.customSampleNames[0]==="Kick.wav"&&!s.customSampleNames[1],"Switching instruments does not redirect the recording");
 eq(!s.status.sampleName,"Finishing a different instrument does not replace the editor label");
 s=build(source);a=delayed("Old.wav");x=s.loadCustomSample(a.file);await s.loadCustomSample(file("New.wav"));a.finish();await x;
 eq(s.customSampleNames[0]==="New.wav","Newest selection wins even if an older read finishes last");
 s=build(source);a=delayed("Cancelled.wav");x=s.loadCustomSample(a.file);s.clearCustomSample(0);a.finish();await x;
 eq(!s.customSampleNames[0],"Remove or reset cannot be undone by a pending read");
 eq(source.includes("pendingCustomSamples.clear();const legacy"),"Loading a compatible project invalidates pending reads");
 return test;
}
test('custom recordings stay with the intended Manic Studio instrument',async()=>{await verify(source)});
