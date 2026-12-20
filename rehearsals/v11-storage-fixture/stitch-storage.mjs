import {createHash} from 'node:crypto';
const pin='f615d6a0aa3404f2e8edcb5c0c853b1ceb9fef92ae495e6d9db96dcdcb3b33e8';
export function stitchStorage(source,storageRouteURL,panelURL=null){
 if(createHash('sha256').update(source).digest('hex')!==pin)throw Error('Joined preview pin mismatch');
 function swap(from,to){if(source.split(from).length!==2)throw Error('Fixture wire changed');source=source.replace(from,to);}
 source='import {mountFixtureStorage} from '+JSON.stringify(storageRouteURL)+';\n'+source;
 swap(" const account=makeLibrary({provider,key,transport});"," const account=makeLibrary({provider,key,transport});\n const storage=mountFixtureStorage({owner:id,sessionIsActive:token=>active&&sessions.has(token),getSession,send});");
 swap("   if(playback&&(path==='/playback'||path.startsWith('/playback/')))","   if(path.startsWith('/fixture-storage/'))return await storage.route(req,res,url,origin);\n   if(playback&&(path==='/playback'||path.startsWith('/playback/')))");
 swap("  if(playback||writes)res.setHeader","  res.setHeader");
 swap(" return {origin,advance()"," return {origin,connectStorage:storage.connect,disconnectStorage:storage.disconnect,advance()");
 if(panelURL){
  source='import {logoPanelHTML,logoPanelJS} from '+JSON.stringify(panelURL)+';\n'+source;
  swap("    return send(res,200,demo,'text/html');",
   "    if(demo.split('<div id=\"items\"').length!==2)throw Error('Library image test slot changed');\n    return send(res,200,demo.replace('<div id=\"items\"','' + logoPanelHTML + '<div id=\"items\"'),'text/html');");
  swap("    if(guardTabs)source=guardLibraryTabs(source);",
   "    if(source.split('function clear(message){').length!==2)throw Error('Library clear changed');\n    source=source.replace('function clear(message){','function clear(message){clearFixtureLogo();')+logoPanelJS;\n    if(guardTabs)source=guardLibraryTabs(source);");
 }
 return source;
}
