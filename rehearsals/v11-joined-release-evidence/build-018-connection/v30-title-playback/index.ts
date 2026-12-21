// Candidate only. Do not deploy or enable until the owner approves the exact assets and cost.
import {makeTitlePlayback} from './title-playback.mjs';
const env=(name:string)=>Deno.env.get(name)??'';
Deno.serve(makeTitlePlayback({projectUrl:env('SUPABASE_URL'),anonKey:env('SUPABASE_ANON_KEY'),
 enabled:env('SB_V11_PROD_PLAYBACK_ENABLED')==='true',bindingsJson:env('SB_V11_PROD_SIGNED_BINDINGS'),
 environmentId:env('SB_V11_PROD_MUX_ENV_ID'),organizationId:env('SB_V11_PROD_MUX_ORG_ID'),
 tokenId:env('MUX_TOKEN_ID'),tokenSecret:env('MUX_TOKEN_SECRET'),
 keyId:env('SB_V11_PROD_SIGNING_KEY_ID'),privateKey:env('SB_V11_PROD_SIGNING_PRIVATE_KEY')}));
