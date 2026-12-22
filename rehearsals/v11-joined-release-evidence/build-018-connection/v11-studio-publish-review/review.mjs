export function checkStudioDraft(d,{unsaved=false,changedElsewhere=false}={}){
 const list=[],push=(name,status,detail)=>list.push({name,status,detail});
 if(unsaved||changedElsewhere){
  push('Saved draft','Needs attention',changedElsewhere?'This draft changed elsewhere. Reload Studio to review the latest saved version.':'Save your changes, then run the check again.');
  return list;
 }
 const title=String(d.title??'').trim(),description=String(d.description??'').trim();
 push('Site name and description',title&&description?'Checked':'Needs attention',title&&description?'The draft has both.':'Fill in the site name and description in Draft settings.');
 const pages=Array.isArray(d.pages)?d.pages:[],nav=pages.filter(p=>p.inMenu);
 const labels=['Home',...nav.map(p=>p.title)].map(x=>String(x??'').trim().toLowerCase());
 const unique=labels.every(Boolean)&&new Set(labels).size===labels.length;
 push('Menu labels',!unique?'Needs attention':nav.length?'Checked':'Review',!unique?'Rename duplicate or empty menu labels in Pages & menu.':nav.length?nav.length+' additional '+(nav.length===1?'page appears':'pages appear')+' in the menu.':'Only Home appears in the menu. That’s fine for a one-page site.');
 const luminance=x=>{
  if(typeof x!=='string'||!/^#[0-9a-f]{6}$/i.test(x))return null;
  const c=[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);
  return c[0]*0.2126+c[1]*0.7152+c[2]*0.0722;
 };
 const contrast=(a,b)=>{
  const x=luminance(a),y=luminance(b);return x===null||y===null?null:(Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);
 };
 const ratioText=value=>value===null?'not checked':value.toFixed(2)+':1';
 const site=contrast(d.theme?.text,d.theme?.background),menu=contrast(d.theme?.menuText,d.theme?.menu);
 const pass=site!==null&&menu!==null&&site>=4.5&&menu>=4.5;
 push('Text and menu contrast',pass?'Checked':'Needs attention','Page '+ratioText(site)+' · Menu '+ratioText(menu)+'. Aim for at least 4.5:1 for normal text. This is a colour check, not a full accessibility test.');
 const blocks=[...(Array.isArray(d.homeBlocks)?d.homeBlocks:[]),...pages.flatMap(p=>Array.isArray(p.blocks)?p.blocks:[])];
 const count=blocks.filter(b=>b?.type==='form').length;
 push('Visitor forms',count?'Wiring pending':'Not used',count?count+' form '+(count===1?'block is':'blocks are')+' in this draft. Preview test receipts only; real delivery to the creator’s inbox is not connected.':'No form blocks in this draft.');
 const video=blocks.filter(b=>['video','playlist','channel','collection','player'].includes(b?.type)).length;
 push('Video and list access',video?'Wiring pending':'Not used',video?'Real publishing still needs server checks for each title and group. A private upload must stay private.':'No video or list blocks in this browser draft. The separate private Group blocks area is not included.');
 return list;
}
