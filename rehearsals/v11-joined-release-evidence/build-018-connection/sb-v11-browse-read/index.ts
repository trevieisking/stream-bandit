import {makeBrowse} from './browse.mjs';
Deno.serve(makeBrowse({projectUrl:Deno.env.get('SUPABASE_URL') ?? '',anonKey:Deno.env.get('SUPABASE_ANON_KEY') ?? ''}));
