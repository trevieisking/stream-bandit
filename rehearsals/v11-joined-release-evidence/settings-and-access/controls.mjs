// Draft: only pass a verified server session, profile and server policy.
// This module does not establish authentication or write settings.
const UUID=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const idOk=x=>typeof x==='string'&&UUID.test(x);
const key=(o,k)=>o&&Object.hasOwn(o,k)?o[k]:undefined;
const choices={
 colour:['system','light','dark'],
 textSize:['standard','large','extra-large'],
 captions:[true,false],
 preferAutoplay:[false,true],
 notifications:[false,true],
 channelAudience:['only_me','invited','public']
};
const personalDefaults=Object.freeze({
 colour:'system',textSize:'standard',captions:true,preferAutoplay:false,notifications:false,channelAudience:'only_me'
});

export function resolveControls({session,profile,policy={}}={}){
 const active=session?.verified===true&&idOk(session.userId)&&profile?.id===session.userId&&profile.accountStatus==='active';
 const owner=!!(active&&session.ownerVerified===true);
 const delegatedAdmin=!!(active&&session.adminVerified===true&&key(policy.grants,'reviewQueue')===true);
 const open=(name)=>active&&key(policy.blocks,name)!==true;
 const platform=(name)=>key(policy.platform,name)===true;
 const access={
  personal:!!open('personal'),
  watch:!!open('watch'),
  upload:!!(open('upload')&&owner&&platform('upload')),
  reviewQueue:!!(open('reviewQueue')&&platform('reviewQueue')&&(owner||delegatedAdmin)),
  accountControl:!!(owner&&platform('accountControl')),
  publicSignup:false,
  billing:false
 };
 const channelAudiences=['only_me'];
 if(open('shareChannel')&&platform('invitedChannels')&&key(policy.grants,'invitedChannels')===true)channelAudiences.push('invited');
 if(open('shareChannel')&&platform('publicChannels')&&key(policy.grants,'publicChannels')===true)channelAudiences.push('public');
 return Object.freeze({access:Object.freeze(access),active:!!active,owner,channelAudiences:Object.freeze(channelAudiences)});
}

export function validatePersonalPatch({targetId,session,profile,policy,change}={}){
 const view=resolveControls({session,profile,policy});
 if(!view.access.personal||targetId!==session.userId||
   !change||typeof change!=='object'||[Object.prototype,null].includes(Object.getPrototypeOf(change))===false)return null;
 const names=Object.keys(change);
 if(!names.length||names.some(name=>!key(choices,name)?.includes(change[name])))return null;
 if(Object.hasOwn(change,'channelAudience')&&!view.channelAudiences.includes(change.channelAudience))return null;
 if(change.preferAutoplay===true&&key(policy?.platform,'autoplay')!==true)return null;
 if(change.notifications===true&&key(policy?.platform,'notifications')!==true)return null;
 return Object.freeze(Object.fromEntries(names.map(name=>[name,change[name]])));
}

// When an owner withdraws access, an old saved choice cannot widen exposure.
export function effectiveChoices(context,saved={}){
 const view=resolveControls(context);
 if(!view.access.personal)return personalDefaults;
 const next={...personalDefaults};
 for(const name of Object.keys(choices)){
  const value=key(saved,name);
  if(choices[name].includes(value))next[name]=value;
 }
 if(!view.channelAudiences.includes(next.channelAudience))next.channelAudience='only_me';
 if(key(context?.policy?.platform,'autoplay')!==true)next.preferAutoplay=false;
 if(key(context?.policy?.platform,'notifications')!==true)next.notifications=false;
 return Object.freeze(next);
}
