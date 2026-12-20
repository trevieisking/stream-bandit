import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resolveControls,validatePersonalPatch,effectiveChoices} from './controls.mjs';
const member='10000000-0000-4000-8000-000000000001';
const other='10000000-0000-4000-8000-000000000002';
const ctx={
 session:{verified:true,userId:member},
 profile:{id:member,accountStatus:'active',role:'admin',planKey:'platform_owner',permissions_json:{upload:true}},
 policy:{platform:{upload:true,accountControl:true,reviewQueue:true,invitedChannels:true,publicSignup:true,billing:true}}
};
test('a plan or profile label cannot grant owner actions',()=>{
 const {access}=resolveControls(ctx);
 assert.equal(access.personal,true);assert.equal(access.watch,true);
 for(const k of ['upload','accountControl','reviewQueue','publicSignup','billing'])assert.equal(access[k],false);
});
test('only current verified owner can upload and open account controls; grant removal wins',()=>{
 const owner={...ctx,session:{...ctx.session,ownerVerified:true}};
 assert.equal(resolveControls(owner).access.upload,true);
 assert.equal(resolveControls(owner).access.accountControl,true);
 assert.equal(resolveControls({...owner,policy:{...owner.policy,blocks:{upload:true}}}).access.upload,false);
 assert.equal(resolveControls({...owner,profile:{...owner.profile,accountStatus:'banned'}}).access.upload,false);
 assert.equal(resolveControls({...owner,profile:{...owner.profile,id:other}}).access.accountControl,false);
});
test('delegated reviewer gets the queue only when explicitly granted, not upload or account control',()=>{
 const user={...ctx,session:{...ctx.session,adminVerified:true}};
 assert.equal(resolveControls(user).access.reviewQueue,false);
 const granted={...user,policy:{...ctx.policy,grants:{reviewQueue:true}}};
 assert.equal(resolveControls(granted).access.reviewQueue,true);
 assert.equal(resolveControls(granted).access.accountControl,false);
 assert.equal(resolveControls(granted).access.upload,false);
});
test('personal options apply only to your own profile and cannot write permission fields',()=>{
 const accept=(change,targetId=member)=>validatePersonalPatch({...ctx,targetId,change});
 assert.deepEqual(accept({colour:'dark',textSize:'large',captions:false}),{colour:'dark',textSize:'large',captions:false});
 assert.equal(accept({colour:'dark'},other),null);
 for(const x of [{role:'owner'},{permissions_json:{upload:true}},{ownerVerified:true},{colour:'dark',accountStatus:'active'},JSON.parse('{"__proto__":{"role":"owner"}}')])assert.equal(accept(x),null);
});
test('invited-only visibility is opt-in; removal or platform lock immediately narrows effective visibility',()=>{
 const make=p=>({...ctx,policy:{...ctx.policy,...p}});
 const granted=make({grants:{invitedChannels:true}});
 assert.deepEqual(resolveControls(granted).channelAudiences,['only_me','invited']);
 assert.equal(validatePersonalPatch({...granted,targetId:member,change:{channelAudience:'public'}}),null);
 assert.deepEqual(validatePersonalPatch({...granted,targetId:member,change:{channelAudience:'invited'}}),{channelAudience:'invited'});
 const saved={channelAudience:'invited',colour:'dark',preferAutoplay:true};
 assert.equal(effectiveChoices(granted,saved).channelAudience,'invited');
 for(const restricted of [make({}),make({grants:{invitedChannels:true},blocks:{shareChannel:true}}),make({grants:{invitedChannels:true},platform:{invitedChannels:false}})]){
  assert.equal(effectiveChoices(restricted,saved).channelAudience,'only_me');
  assert.equal(effectiveChoices(restricted,saved).colour,'dark');
 }
 assert.equal(effectiveChoices(granted,saved).preferAutoplay,false);
});
test('signed-out or withdrawn profiles cannot save preferences or use privileged controls',()=>{
 for(const session of [undefined,{verified:false,userId:member,ownerVerified:true},{verified:true,userId:other,ownerVerified:true}]){
  const changed={...ctx,session};
  assert.equal(resolveControls(changed).access.personal,false);
  assert.equal(validatePersonalPatch({...changed,targetId:member,change:{textSize:'large'}}),null);
 }
});
