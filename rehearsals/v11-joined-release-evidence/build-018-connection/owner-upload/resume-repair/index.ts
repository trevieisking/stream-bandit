import {makeOwnerUpload} from './owner-upload.mjs';
const env=(name:string)=>Deno.env.get(name)??'';
Deno.serve(makeOwnerUpload({projectUrl:env('SUPABASE_URL'),anonKey:env('SUPABASE_ANON_KEY'),
 enabled:true,environmentId:env('SB_V11_PROD_MUX_ENV_ID'),organizationId:env('SB_V11_PROD_MUX_ORG_ID'),
 tokenId:env('MUX_TOKEN_ID'),tokenSecret:env('MUX_TOKEN_SECRET'),keyId:env('SB_V11_PROD_SIGNING_KEY_ID'),
 privateKey:env('SB_V11_PROD_SIGNING_PRIVATE_KEY')}));
