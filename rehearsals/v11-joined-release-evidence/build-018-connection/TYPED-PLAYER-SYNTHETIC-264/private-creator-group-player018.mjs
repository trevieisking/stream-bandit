import {privatePlaylistPlayer,parsePrivatePlaylistParams,samePrivatePlaylist} from './private-playlist-player018.mjs';
// This scope is distinct from legacy groups and saved website placements.
export function parsePrivateCreatorGroupParams(params){
 const id=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i,keys=['source','id','group','kind','stamp','list'];
 if(params.get('source')!=='private-creator-group'||keys.some(k=>params.getAll(k).length!==1)||[...params.keys()].some(k=>!keys.includes(k)&&k!=='play')||params.getAll('play').length>1||params.has('play')&&params.get('play')!=='1')return null;
 const group=params.get('group'),kind=params.get('kind'),stamp=params.get('stamp'),current=params.get('id'),ids=params.get('list').split(',');
 if(!id.test(group)||!['channel','collection'].includes(kind)||!/^[0-9a-f]{64}$/.test(stamp)||!id.test(current)||!ids.length||ids.length>100||ids.some(x=>!id.test(x))||new Set(ids).size!==ids.length||!ids.includes(current))return null;
 return {block:group,groupId:group,kind,stamp,ids,current};
}
export function samePrivateCreatorGroup(d,scope,verified){
 if(d?.ok!==true||d.id!==scope.groupId||d.kind!==scope.kind||d.stamp!==scope.stamp||d.groupType!=='draft-'+scope.kind||d.expectedCount!==scope.ids.length||d.unchecked!==0||!Array.isArray(d.queue)||d.queue.length!==scope.ids.length||!Array.isArray(d.blocks)||d.blocks.length!==1||d.blocks[0]?.blockId!==scope.groupId||!Array.isArray(d.blocks[0].items)||d.blocks[0].items.length!==scope.ids.length)return false;
 return d.queue.every((m,i)=>m?.id===scope.ids[i]&&m.id===verified.items[i]?.id&&m.title===verified.items[i]?.title&&m.privateUpload===verified.items[i]?.privateUpload&&m.id===d.blocks[0].items[i]?.id&&m.title===d.blocks[0].items[i]?.title&&m.privateUpload===d.blocks[0].items[i]?.privateUpload);
}
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Creator group player anchor moved: '+a.slice(0,100));return s.replace(a,()=>b);};
let script=privatePlaylistPlayer;
script=once(script,parsePrivatePlaylistParams.toString(),parsePrivateCreatorGroupParams.toString());
script=once(script,samePrivatePlaylist.toString(),samePrivateCreatorGroup.toString());
script=once(script,"const studioReturn=params=>{const scope=parsePrivatePlaylistParams(params);return scope?href('playlists',{privateDraft:scope.draftId}):null;};","const studioReturn=params=>{const scope=parsePrivateCreatorGroupParams(params);return scope?href(scope.kind==='channel'?'channels':'collections',{privateGroup:scope.groupId}):null;};");
script=once(script,'const typedScope=parsePrivatePlaylistParams(params);','const typedScope=parsePrivateCreatorGroupParams(params);');
script=once(script,"fetch('/v11/api/private-mixed-playlist-draft'","fetch('/v11/api/private-creator-groups'");
for(const action of ['playback-scope','playback-check']){
 script=once(script,"{action:'"+action+"',draftId:typedScope.draftId,legacyId:typedScope.legacyId,revision:typedScope.revision,order:typedScope.ids}","{action:'"+action+"',id:typedScope.groupId,kind:typedScope.kind,stamp:typedScope.stamp,expectedName:null,order:typedScope.ids}");
}
script=script.replaceAll('samePrivatePlaylist(', 'samePrivateCreatorGroup(').replaceAll('private playlist','private group');
export const privateCreatorGroupPlayer=script;
export const privateCreatorGroupPlayerHash="'sha256-0DtSopxqjdVpRBgBa7x+B5wjIcjUwskLNPxvoVNXFCA='";
