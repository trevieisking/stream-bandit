import {makeRead} from './library.mjs';
Deno.serve(makeRead({projectUrl:Deno.env.get('SUPABASE_URL') ?? '',anonKey:Deno.env.get('SUPABASE_ANON_KEY') ?? ''}));
