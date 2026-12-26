import worker from './candidate/dist/server/index.js';import {writeFile} from 'node:fs/promises';
const name='stream-bandit-future-pricing-v11.0.001-build-018-test.html',origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';
const r=await worker.fetch(new Request(origin+'/v11/connected/'+name,{headers:{'oai-authenticated-user-id':'fictional'}}),{V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}});
if(r.status!==200)throw Error(r.status);await writeFile('fixture/dist/'+name,await r.text());
