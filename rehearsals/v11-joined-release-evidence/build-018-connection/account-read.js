(() => {
 const box=document.getElementById('v11-account-read');
 if(!box)return;
 const config=Object.freeze({project:box.dataset.authProject,key:box.dataset.authKey});
 const form=box.querySelector('form'), status=box.querySelector('[role=status]');
 const list=box.querySelector('ul'), done=box.querySelector('[data-clear]'), sign=box.querySelector('button[type=submit]');
 const email=form.querySelector('input[type=email]'), password=form.querySelector('input[type=password]');
 let generation=0, controller;
 function clear(){
  generation++; controller?.abort(); controller=undefined; form.reset();
  form.hidden=false; sign.disabled=false; done.hidden=true; list.replaceChildren();
  status.textContent='Not connected. The sample Library below is unchanged.';
 }
 done.addEventListener('click',clear);
 window.addEventListener('pagehide',clear);
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(sign.disabled)return;
  const attempt=++generation;
  controller=new AbortController();
  const signal=controller.signal;
  const timer=setTimeout(()=>controller?.abort(),16000);
  const options={cache:'no-store',redirect:'error',credentials:'omit',signal,method:'POST'};
  list.replaceChildren(); sign.disabled=true;
  status.textContent='Checking your Stream Bandit account…';
  const body=JSON.stringify({email:email.value.trim(),password:password.value});
  form.reset();
  let token;
  try{
   const login=await fetch(config.project+'/auth/v1/token?grant_type=password',{
    ...options,headers:{apikey:config.key,'content-type':'application/json'},body
   });
   if(!login.ok)throw new Error('login');
   const payload=await login.json();
   token=payload?.access_token;
   if(typeof token!=='string'||token.length>8185||!/^[-\w]+\.[-\w]+\.[-\w]+$/.test(token))throw Error('login');
   const res=await fetch('/v11/api/catalogue-read',{
    ...options,credentials:'same-origin',headers:{authorization:'Bearer '+token}
   });
   if(attempt!==generation)return;
   if(!res.ok){
    status.textContent=res.status===403?'This account doesn’t have owner access for this check.':'The Library connection check did not complete.';
    return;
   }
   const result=await res.json();
   if(attempt!==generation)return;
   if(result.ok!==true||!Array.isArray(result.titles))throw Error('response');
   for(const item of result.titles){
    const li=document.createElement('li');li.textContent=item.title+(item.year?' ('+item.year+')':'');list.append(li);
   }
   status.textContent=result.titles.length===0?'Connected. No published titles were returned.':'Connected. Showing '+result.titles.length+' published titles, read-only.';
   form.hidden=true;done.hidden=false;
  }catch(e){
   if(attempt===generation)status.textContent=e.message==='login'?'Sign-in didn’t go through. Check your Stream Bandit email and password.':'The Library connection check did not complete.';
  }finally{
   clearTimeout(timer);
   if(typeof token==='string'&&token.length<=8185&&/^[-\w]+\.[-\w]+\.[-\w]+$/.test(token)){
    void fetch(config.project+'/auth/v1/logout?scope=local',{
     method:'POST',credentials:'omit',cache:'no-store',redirect:'error',keepalive:true,
     headers:{apikey:config.key,authorization:'Bearer '+token}
    }).catch(()=>{});
   }
   token=undefined;
   if(attempt===generation){controller=undefined;sign.disabled=false;}
  }
 });
})();
