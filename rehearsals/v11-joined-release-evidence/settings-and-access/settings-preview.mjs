import { resolveControls,effectiveChoices,validatePersonalPatch } from './controls.mjs';

const $=id=>document.getElementById(id);
const ids=Object.freeze({
 member:'10000000-0000-4000-8000-000000000001',
 owner:'10000000-0000-4000-8000-000000000002',
 reviewer:'10000000-0000-4000-8000-000000000003'
});
const states=Object.create(null);
const platform={accountControl:true,upload:true,reviewQueue:true,invitedChannels:true};
const labels={only_me:'Only me',invited:'People I invite',public:'Public'};
function context(){
 const role=$('view-as').value,id=ids[role];
 return {session:id?{userId:id,verified:true,ownerVerified:role==='owner',adminVerified:role==='reviewer'}:null,
   profile:id?{id,accountStatus:'active'}:null,
   policy:{platform,grants:{invitedChannels:role==='member'&&$('invite').checked,reviewQueue:role==='reviewer'},
   blocks:{watch:role==='member'&&$('block-watch').checked}}};
}
function render(){
 const c=context(),id=c.session?.userId;
 const view=resolveControls(c);
 if(id&&states[id]?.channelAudience&&!view.channelAudiences.includes(states[id].channelAudience)){
  states[id]={...states[id],channelAudience:'only_me'};
 }
 const current=effectiveChoices(c,states[id]);
 $('personal').hidden=!view.access.personal;
 $('personal-closed').hidden=view.access.personal;
 $('owner-panel').hidden=!view.access.accountControl;
 $('watch').textContent=view.access.watch?'Viewing: allowed':'Viewing: unavailable';
 $('upload').textContent=view.access.upload?'Media upload: allowed in the design':'Media upload: owner only';
 $('review').textContent=view.access.reviewQueue?'Review queue: allowed in the design':'Review queue: unavailable';
 $('theme').value=current.colour;$('text-size').value=current.textSize;$('captions').checked=current.captions;
 $('audience').replaceChildren(...view.channelAudiences.map(k=>new Option(labels[k],k)));
 $('audience').value=current.channelAudience;
}
$('view-as').addEventListener('change',()=>{$('saved').textContent='';render();});
for(const id of ['invite','block-watch'])$(id).addEventListener('change',()=>{
 if(!resolveControls(context()).access.accountControl)return;
 if(!$('invite').checked&&states[ids.member]?.channelAudience==='invited'){
  states[ids.member]={...states[ids.member],channelAudience:'only_me'};
 }
 $('owner-changed').textContent='Changed for the sample member in this preview.';
 render();
});
$('personal').addEventListener('submit',event=>{
 event.preventDefault();
 const c=context(),targetId=c.session?.userId||null;
 const result=validatePersonalPatch({...c,targetId,change:{
  colour:$('theme').value,textSize:$('text-size').value,captions:$('captions').checked,channelAudience:$('audience').value
 }});
 $('saved').textContent=result?'Saved for this preview only.':'That choice is not available for this sample account.';
 if(result)states[targetId]=result;
 render();
});
render();
