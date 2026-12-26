import {studioGroupPlayer,parseStudioGroupParams} from './studio-group-player018.mjs';
// Separate route and return target; never treat a playlist ID as a website page ID.
export function parsePrivatePlaylistParams(params){
 const id=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i,keys=['source','id','draft','legacy','draftRevision','list'];
 if(params.get('source')!=='private-playlist-draft'||keys.some(k=>params.getAll(k).length!==1)||[...params.keys()].some(k=>!keys.includes(k)&&k!=='play')||params.getAll('play').length>1||params.has('play')&&params.get('play')!=='1')return null;
 const draft=params.get('draft'),legacy=params.get('legacy'),current=params.get('id'),revision=Number(params.get('draftRevision')),ids=params.get('list').split(',');
 if(!id.test(draft)||legacy!=='none'&&!id.test(legacy)||!id.test(current)||!Number.isSafeInteger(revision)||revision<1||String(revision)!==params.get('draftRevision')||!ids.length||ids.length>50||ids.some(x=>!id.test(x))||new Set(ids).size!==ids.length||!ids.includes(current))return null;
 return {block:draft,draftId:draft,legacyId:legacy==='none'?null:legacy,revision,ids,current};
}
export function samePrivatePlaylist(d,scope,verified){
 if(d?.ok!==true||d.draftId!==scope.draftId||d.revision!==scope.revision||d.groupType!=='draft-playlist'||d.expectedCount!==scope.ids.length||d.unchecked!==0||!Array.isArray(d.queue)||d.queue.length!==scope.ids.length||!Array.isArray(d.blocks)||d.blocks.length!==1||d.blocks[0]?.blockId!==scope.draftId||!Array.isArray(d.blocks[0].items)||d.blocks[0].items.length!==scope.ids.length)return false;
 return d.queue.every((m,i)=>m?.id===scope.ids[i]&&m.id===verified.items[i]?.id&&m.title===verified.items[i]?.title&&m.privateUpload===verified.items[i]?.privateUpload&&m.id===d.blocks[0].items[i]?.id&&m.title===d.blocks[0].items[i]?.title&&m.privateUpload===d.blocks[0].items[i]?.privateUpload);
}
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Private playlist player anchor moved: '+a.slice(0,100));return s.replace(a,()=>b);};
let script=studioGroupPlayer;
script=once(script,parseStudioGroupParams.toString(),parsePrivatePlaylistParams.toString()+'\n'+samePrivatePlaylist.toString());
script=once(script,'const typedScope=parseStudioGroupParams(params);','const typedScope=parsePrivatePlaylistParams(params);');
script=once(script,"const studioReturn=params=>{const p=params.get('studioPage');return params.getAll('studioPage').length===1&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(p??'')?href('site-preview',{mode:'account-pages',page:p}):null;};","const studioReturn=params=>{const scope=parsePrivatePlaylistParams(params);return scope?href('playlists',{privateDraft:scope.draftId}):null;};");
script=once(script,"fetch('/v11/api/private-studio-sites'","fetch('/v11/api/private-mixed-playlist-draft'");
script=once(script,"const page=await studioRead({action:'page-view',pageId:typedScope.page});return active()&&sameStudioGroupPage(page,typedScope,verifiedGroup);","const d=await studioRead({action:'playback-scope',draftId:typedScope.draftId,legacyId:typedScope.legacyId,revision:typedScope.revision,order:typedScope.ids});return active()&&samePrivatePlaylist(d,typedScope,verifiedGroup);");
script=once(script,"try{verifiedGroup=exactStudioGroupQueue(await studioRead({action:'playback-check',pageId:typedScope.page,blockId:typedScope.block,revision:typedScope.revision}),typedScope);}catch{}","try{const d=await studioRead({action:'playback-check',draftId:typedScope.draftId,legacyId:typedScope.legacyId,revision:typedScope.revision,order:typedScope.ids});const group=exactStudioGroupQueue(d,typedScope);if(group&&samePrivatePlaylist(d,typedScope,group))verifiedGroup=group;}catch{}");
script=script.replaceAll('saved page','private playlist').replaceAll('saved group','private playlist').replaceAll('private group','private playlist');
export const privatePlaylistPlayer=script;
export const privatePlaylistPlayerHash="'sha256-D+8iiXj0oFVDCOOOQXtXvWAK3KRJSRHCGVlHuBYZ/+c='";
