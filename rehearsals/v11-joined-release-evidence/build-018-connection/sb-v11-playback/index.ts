import {makePlayback} from './playback.mjs';
const env=(name:string)=>Deno.env.get(name)??'';
Deno.serve(makePlayback({
 projectUrl:env('SUPABASE_URL'),anonKey:env('SUPABASE_ANON_KEY'),
 enabled:env('SB_V11_MUX_PILOT_ENABLED')==='true',
 setupMode:env('SB_V11_MUX_PILOT_SETUP_ENABLED')==='true',
 tokenId:env('SB_V11_MUX_DEV_TOKEN_ID'),tokenSecret:env('SB_V11_MUX_DEV_TOKEN_SECRET'),
 keyId:env('SB_V11_MUX_DEV_SIGNING_KEY_ID'),privateKey:env('SB_V11_MUX_DEV_SIGNING_PRIVATE_KEY'),
 assetId:env('SB_V11_MUX_PILOT_ASSET_ID'),playbackId:env('SB_V11_MUX_PILOT_PLAYBACK_ID'),title:env('SB_V11_MUX_PILOT_TITLE')
}));
