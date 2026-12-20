// The snippet is included in the private loopback Library fixture only.
export const logoPanelHTML='<section aria-label="Rehearsal logo storage"><h3>Generated logo test</h3><p>Sample only. This does not change your real logo.</p><div class="actions"><button type="button" id="fixture-logo-save">Save sample logo</button><button type="button" id="fixture-logo-read">Read sample logo</button></div><p id="fixture-logo-status" role="status"></p><img id="fixture-logo-preview" alt="Generated 16 pixel logo" width="16" height="16" hidden></section>';
export const logoPanelJS=`
const fixtureLogoImage=by('fixture-logo-preview'), fixtureLogoStatus=by('fixture-logo-status');
let fixtureLogoURL=null, fixtureLogoRequest=null;
function clearFixtureLogo(){
 fixtureLogoRequest?.abort();fixtureLogoRequest=null;
 if(fixtureLogoURL)URL.revokeObjectURL(fixtureLogoURL);
 fixtureLogoURL=null;fixtureLogoImage.removeAttribute('src');fixtureLogoImage.hidden=true;fixtureLogoStatus.textContent='';
}
async function sampleLogo(method){
 clearFixtureLogo();
 const revision=generation,access=token;
 if(!access)return;
 fixtureLogoRequest=new AbortController();
 const signal=fixtureLogoRequest.signal;
 const current=()=>!signal.aborted&&token===access&&generation===revision;
 try{
  if(method==='POST'){
   const saved=await fetch('/fixture-storage/header-logo',{method,credentials:'same-origin',cache:'no-store',signal});
   if(!current())return;
   if(saved.status!==201){fixtureLogoStatus.textContent=saved.status===503?'Storage disconnected.':'Sample could not be saved.';return;}
  }
  const reply=await fetch('/fixture-storage/header-logo',{credentials:'same-origin',cache:'no-store',signal});
  if(!current())return;
  if(!reply.ok){fixtureLogoStatus.textContent=reply.status===503?'Storage disconnected.':'Sample unavailable.';return;}
  if(reply.headers.get('content-type')?.split(';')[0].trim()!=='image/png')throw Error();
  const blob=await reply.blob();
  if(!current())return;
  fixtureLogoURL=URL.createObjectURL(blob);fixtureLogoImage.src=fixtureLogoURL;fixtureLogoImage.hidden=false;
  fixtureLogoStatus.textContent='Generated logo loaded.';
 }catch{if(current())fixtureLogoStatus.textContent='Sample unavailable.';}
}
by('fixture-logo-save').addEventListener('click',()=>void sampleLogo('POST'));
by('fixture-logo-read').addEventListener('click',()=>void sampleLogo('GET'));
window.addEventListener('pagehide',clearFixtureLogo);
`;
