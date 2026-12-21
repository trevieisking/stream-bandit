// Candidate adapter. It is not imported by any deployed page.
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const uidList=ids=>Array.isArray(ids)&&ids.length<=15&&new Set(ids).size===ids.length&&ids.every(id=>typeof id==="string"&&uuid.test(id));
const titleOK=t=>typeof t==="string"&&t.trim()===t&&t.length>0&&[...t].length<=80&&!/[\x00-\x1f\x7f]/.test(t);
const bad=()=>{throw new Error("Invalid private draft response.");};
function valid(data){
 if(!data||typeof data!=="object"||Array.isArray(data))return bad();
 if(data.conflict===true&&Object.keys(data).length===1)return {conflict:true};
 if(Object.keys(data).length!==1||!Object.hasOwn(data,"draft"))return bad();
 if(data.draft===null)return {draft:null};
 const d=data.draft;
 if(!d||Object.keys(d).sort().join(",")!=="availableMovieIds,movieIds,revision,savedAt,title"||!Number.isSafeInteger(d.revision)||d.revision<1||!titleOK(d.title)||!uidList(d.movieIds)||!uidList(d.availableMovieIds)||d.availableMovieIds.some(id=>!d.movieIds.includes(id))||!Number.isFinite(Date.parse(d.savedAt)))return bad();
 return {draft:{revision:d.revision,title:d.title,movieIds:[...d.movieIds],availableMovieIds:[...d.availableMovieIds],savedAt:d.savedAt}};
}
export function createAccountDraftClient({project,apiKey,currentSession,fetcher=fetch}){
 if(typeof project!=="string"||!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(project)||!/^sb_publishable_[-\w]+$/.test(apiKey??""))throw new Error("Invalid project.");
 async function call(action,args,signal){
  const s=currentSession();
  if(typeof s?.token!=="string"||s.token.length>8185||!/^[-\w]+\.[-\w]+\.[-\w]+$/.test(s.token)||!Number.isFinite(s.until)||s.until<=Date.now())return {denied:true};
  const r=await fetcher(project+"/rest/v1/rpc/sb_v11_"+action+"_video_page_draft",{method:"POST",headers:{apikey:apiKey,authorization:"Bearer "+s.token,"content-type":"application/json"},body:JSON.stringify(args),credentials:"omit",redirect:"error",cache:"no-store",signal:signal?AbortSignal.any([signal,AbortSignal.timeout(12000)]):AbortSignal.timeout(12000)});
  if(currentSession()?.token!==s.token||currentSession()?.until!==s.until||s.until<=Date.now())return {denied:true};
  if(r.status===401||r.status===403)return {denied:true};
  if(r.status===400)return {invalid:true};
  if(!r.ok)throw new Error("Private draft service unavailable.");
  const result=valid(await r.json());
  return currentSession()?.token===s.token&&currentSession()?.until===s.until&&s.until>Date.now()?result:{denied:true};
 }
 return Object.freeze({
  read(signal){return call("get",{},signal);},
  save({expectedRevision,title,movieIds},signal){
   if(!Number.isSafeInteger(expectedRevision)||expectedRevision<0||expectedRevision>=2147483647||!titleOK(title)||!uidList(movieIds))throw new Error("Invalid draft.");
   return call("save",{expected_revision:expectedRevision,draft_title:title,ordered_movie_ids:movieIds},signal);
  }
 });
}
