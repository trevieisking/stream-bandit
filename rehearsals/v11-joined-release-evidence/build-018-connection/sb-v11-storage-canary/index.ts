import {makeCanary} from './canary.mjs';
Deno.serve(makeCanary({projectUrl:Deno.env.get('SUPABASE_URL') ?? '',anonKey:Deno.env.get('SUPABASE_ANON_KEY') ?? ''}));
