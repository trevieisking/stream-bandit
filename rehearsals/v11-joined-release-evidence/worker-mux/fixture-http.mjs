// Private isolated pilot wiring. Do not include in the locked host package.
const pass=/^Bearer [\w.-]{20,4200}$/;
const routes=new Map([['/v11/api/fixture-transfer','/api/fixture-transfer'],['/v11/api/fixture-playback','/api/fixture-playback']]);
export function makeFixtureHttp({enabled=false,origin,getHostVisitor,expectedVisitor,flow}){
 const headers={'cache-control':'no-store, private','referrer-policy':'no-referrer','content-type':'application/json',
  'x-content-type-options':'nosniff','vary':'Authorization'};
 const fail=status=>new Response('{"error":"Private playback test unavailable."}',{status,headers});
 let ok=false;
 try{ok=enabled===true&&new URL(origin).origin===origin&&origin.startsWith('https://')&&typeof expectedVisitor==='string'&&
  expectedVisitor.length>0&&typeof getHostVisitor==='function'&&typeof flow==='function';}catch{}
 return {async fetch(req){
  try{
   const u=new URL(req.url),path=routes.get(u.pathname);
   if(!ok||!path||u.search||u.origin!==origin)return fail(404);
   if(await getHostVisitor(req)!==expectedVisitor)return fail(404);
   if(req.method!=='POST')return fail(405);
   if(req.headers.get('origin')!==origin||req.headers.get('content-type')?.split(';')[0]!=='application/json')return fail(400);
   const bearer=req.headers.get('authorization')??'';
   if(!pass.test(bearer))return fail(401);
   if(!req.body)return fail(400);
   const reader=req.body.getReader();let size=0;const parts=[];
   try{
    while(true){const {done,value}=await reader.read();if(done)break;
     size+=value.byteLength;if(size>2){void reader.cancel().catch(()=>{});return fail(400);}parts.push(...value);}
   }finally{reader.releaseLock();}
   if(parts.length!==2||parts[0]!==123||parts[1]!==125)return fail(400);
   const result=await flow({path,method:'POST',requestOrigin:origin,body:'{}',bearer});
   if(![200,202,400,401,403,409,502,503].includes(result?.status))return fail(502);
   if(await getHostVisitor(req)!==expectedVisitor)return fail(404);
   const status=result.status;
   if(status===202)return Response.json({state:'processing'},{status,headers});
   if(status!==200||path!=='/api/fixture-playback')return fail(status===200?502:status);
   const media=new URL(result.body?.url);
   if(media.origin!=='https://stream.mux.com'||media.username||media.password||media.hash||
      !/^\/[a-zA-Z0-9]{8,128}\.m3u8$/.test(media.pathname)||
      [...media.searchParams].length!==1||!media.searchParams.get('token')||
      !Number.isFinite(result.body.expiresAt))return fail(502);
   return Response.json({url:media.href,expiresAt:result.body.expiresAt},{headers});
  }catch{return fail(502);}
 }};
}
