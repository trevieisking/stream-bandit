import {createHash} from 'node:crypto';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html';
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'",known={pages:"'sha256-ulK+VlS+miMlapsdh/Oexpr2PSKz2M/TulDusSHZoSw='",forms:"'sha256-5+x9/JV96/BDk5/JVaiVB926hEw1pti24A8GCZBi3Wg='"};
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Form field copy anchor changed');return s.replace(a,()=>b);};
export function copyFormField(fields,index){
 if(!Array.isArray(fields)||fields.length>=12||!Number.isInteger(index)||index<0||index>=fields.length)return null;
 const f=fields[index];if(!f||typeof f.type!=='string')return null;
 const copy={type:f.type,label:f.label,help:f.help,required:f.required,url:f.url,options:Array.isArray(f.options)?f.options.join('\n'):f.options??''};
 return [...fields.slice(0,index+1),copy,...fields.slice(index+1)];
}
export function enhance(s){
 s=once(s,'data-remove-form-field="'+ "'+i+'"+'">Remove field '+ "'+(i+1)+'"+'</button>',"data-remove-form-field=\"'+i+'\">Remove field '+(i+1)+'</button><button class=\"action\" type=\"button\" data-copy-form-field=\"'+i+'\" '+(fields.length>=12?'disabled':'')+' aria-label=\"Duplicate field '+(i+1)+'\">Duplicate field</button>");
 s=once(s,"[data-remove-form-field],[data-move-form-up],[data-move-form-down]","[data-remove-form-field],[data-move-form-up],[data-move-form-down],[data-copy-form-field]");
 s=once(s,'  if(b.dataset.removeFormField!==undefined){',`  if(b.dataset.copyFormField!==undefined){if(!dialog.open||!own(s.id))return;const i=Number(b.dataset.copyFormField),copy=(${copyFormField.toString()})(fields,i);if(!copy)return;fields=copy;paint('[data-form-label="'+(i+1)+'"]');return;}
  if(b.dataset.removeFormField!==undefined){`);
 return s;
}
export function mountFormFieldCopy(inner){return{async fetch(req,env,ctx){const r=await inner.fetch(req,env,ctx),u=new URL(req.url),t=u.searchParams.get('tool');if(r.status!==200||req.method!=='GET'||u.origin!==origin||u.pathname!==path||u.searchParams.get('mode')!=='account-tool'||t!=='forms'||!Object.hasOwn(known,t))return r;const h=new Headers(r.headers),csp=h.get('content-security-policy')||'',html=await r.text(),m=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(x=>hash(x[1])===known[t]&&csp.includes(known[t]));if(!m)return new Response(html,r);const s=enhance(m[1]);h.set('content-security-policy',csp.replace(known[t],hash(s)));h.delete('content-length');h.delete('etag');return new Response(html.replace(m[0],()=>'<script>'+s+'</script>'),{status:r.status,headers:h});}};}
