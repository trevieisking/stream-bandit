export function mountToolTabs(d,win){
 const tablist=d.getElementById('tool-tabs'),tabs=[...tablist.querySelectorAll('[role="tab"]')];
 const byId=new Map(tabs.map(tab=>[tab.getAttribute('aria-controls'),tab]));
 const panels=new Map([...byId].map(([id])=>[id,d.getElementById(id)]));
 let active;
 const select=(id,{history=false,focus=false}={})=>{
  if(!byId.has(id))id='rating';
  if(active==='maestro'&&id!=='maestro')d.getElementById('maestro-frame')?.replaceChildren();
  for(const [key,tab] of byId){
   const chosen=key===id;tab.setAttribute('aria-selected',String(chosen));tab.tabIndex=chosen?0:-1;panels.get(key).hidden=!chosen;
  }
  active=id;if(history&&win.location.hash!=='#'+id)win.history.pushState(null,'','#'+id);
  if(focus)byId.get(id).focus();
 };
 const sync=()=>select(win.location.hash.slice(1));
 tablist.addEventListener('click',ev=>{
  const tab=ev.target.closest('[role="tab"]');if(!tab||!tabs.includes(tab))return;
  select(tab.getAttribute('aria-controls'),{history:true,focus:true});
 });
 tablist.addEventListener('keydown',ev=>{
  const index=tabs.indexOf(ev.target);if(index<0)return;
  const next=({ArrowRight:(index+1)%tabs.length,ArrowLeft:(index+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1})[ev.key];
  if(typeof next!=='number')return;ev.preventDefault();select(tabs[next].getAttribute('aria-controls'),{history:true,focus:true});
 });
 win.addEventListener('popstate',sync);
 win.addEventListener('hashchange',sync);
 sync();
}
