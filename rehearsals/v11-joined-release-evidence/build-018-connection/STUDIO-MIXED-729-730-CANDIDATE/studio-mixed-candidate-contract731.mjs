// LOCAL ONLY — strict server contract for version-aware V2 candidate path.
// No provider contact, token logging, public access, restore, or legacy fallback.
const uuid=x=>typeof x==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(x);
const rev=x=>Number.isSafeInteger(x)&&x>=1&&x<9007199254740991;
const stamp=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const text=(x,n)=>typeof x==='string'&&x.length>0&&x.length<=n&&!/[\x00-\x1f\x7f]/.test(x);
const keys=(x,k)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===k;
const when=x=>typeof x==='string'&&Number.isFinite(Date.parse(x));
const intent=x=>['private','public','unrecorded'].includes(x);
const kinds=['playlist','channel','collection','existing-channel','existing-collection','video','private-playlist','private-video'];
const nativeRights=['not-recorded','current-declaration','withdrawn','source-changed','not-eligible'];
const maxJSON=(x,n)=>{try{return JSON.stringify(x).length<=n;}catch{return false;}};
export function parseMixedCandidateAction(x){
 if(keys(x,'action')&&x.action==='list-versioned')return x;
 if(keys(x,'action,confirm,requestId,reviewStamp,revision,siteId')&&x.action==='capture-mixed'&&x.confirm===true&&uuid(x.siteId)&&uuid(x.requestId)&&rev(x.revision)&&stamp(x.reviewStamp))return x;
 if(keys(x,'action,id,siteId')&&['inspect-mixed','download-mixed'].includes(x.action)&&uuid(x.siteId)&&uuid(x.id))return x;
 return null;
}
export function validVersionedList(x,siteId){
 return keys(x,'candidates,ok,revision,siteId')&&x.ok===true&&x.siteId===siteId&&uuid(x.siteId)&&rev(x.revision)&&Array.isArray(x.candidates)&&x.candidates.length<=5&&new Set(x.candidates.map(v=>v?.id)).size===x.candidates.length&&x.candidates.every(v=>keys(v,'createdAt,id,revision,version')&&uuid(v.id)&&rev(v.revision)&&v.revision<=x.revision&&when(v.createdAt)&&[1,2].includes(v.version));
}
export function validMixedCapture(x,revision){
 return keys(x,'changed,id,ok,publishEnabled,revision,version')&&x.ok===true&&x.publishEnabled===false&&x.version===2&&x.revision===revision&&uuid(x.id)&&typeof x.changed==='boolean';
}
export function validMixedRead(x,id,exporting=false){
 if(!keys(x,exporting?'comparison,createdAt,current,currentRevision,historical,id,ok,publishEnabled,restoreEnabled,revision,snapshot':'comparison,createdAt,current,currentRevision,historical,id,ok,publishEnabled,restoreEnabled,revision')||x.ok!==true||x.id!==id||!uuid(id)||!when(x.createdAt)||!rev(x.revision)||!rev(x.currentRevision)||x.revision>x.currentRevision||!['earlier','changed','matches'].includes(x.comparison)||(x.revision<x.currentRevision)!==(x.comparison==='earlier')||x.publishEnabled!==false||x.restoreEnabled!==false||!maxJSON(x,700000))return false;
 if(exporting&&(!x.snapshot||typeof x.snapshot!=='object'||Array.isArray(x.snapshot)||!Array.isArray(x.snapshot.pages)||x.snapshot.pages.length<1||x.snapshot.pages.length>12||!x.snapshot.design||typeof x.snapshot.design!=='object'||Array.isArray(x.snapshot.design)||!maxJSON(x.snapshot,512000)))return false;
 const h=x.historical,c=x.current;
 if(!keys(h,'audience,captured,groups,historicalOnly,publication,publishEnabled,version')||h.audience!=='owner-only'||h.captured!==true||h.historicalOnly!==true||h.publication!=='held'||h.publishEnabled!==false||h.version!==2||!Array.isArray(h.groups)||h.groups.length<1||h.groups.length>120||!keys(c,'groups,metadataOnly')||c.metadataOnly!==true||!Array.isArray(c.groups)||c.groups.length!==h.groups.length)return false;
 let entries=0,mixedGroups=0;
 for(let i=0;i<h.groups.length;i++){
  const g=h.groups[i],now=c.groups[i];
  if(!keys(g,'entries,kind,mixed,name')||!kinds.includes(g.kind)||!text(g.name,480)||typeof g.mixed!=='boolean'||g.mixed&&!['channel','collection','private-playlist'].includes(g.kind)||!Array.isArray(g.entries)||g.entries.length>200||g.mixed&&g.entries.length<1||!keys(now,'entries,kind')||now.kind!==g.kind||!Array.isArray(now.entries)||now.entries.length!==g.entries.length)return false;
  entries+=g.entries.length;if(entries>800)return false;if(g.mixed)mixedGroups++;
  for(let p=0;p<g.entries.length;p++){
   const v=g.entries[p],n=now.entries[p];
   if(!keys(v,'audience,historicalRightsState,hold,kind,position,requestedVisibility,title')||v.position!==p||v.audience!=='owner-only'||!text(v.title,480)||!intent(v.requestedVisibility)||!keys(n,'position,requestedVisibility,rightsState,sourceState')||n.position!==p||!intent(n.requestedVisibility))return false;
   if(v.kind==='external'){
    if(!g.mixed||v.requestedVisibility!=='private'||v.hold!=='private-external-link'||v.historicalRightsState!=='private-link-only'||n.requestedVisibility!=='private'||n.rightsState!=='private-link-only'||!['reference-match','assignment-changed','source-changed','withdrawn','unavailable'].includes(n.sourceState))return false;
   }else if(v.kind==='video'){
    if(g.mixed?(!nativeRights.includes(v.historicalRightsState)||!['private-native','separate-public-proof-required','audience-unrecorded'].includes(v.hold)):(v.historicalRightsState!=='not-captured'||v.hold!=='private-native'))return false;
    if(!nativeRights.includes(n.rightsState)||!['metadata-match','source-changed','unrecorded','unavailable'].includes(n.sourceState))return false;
   }else return false;
  }
 }
 return mixedGroups>=1&&mixedGroups<=32;
}
