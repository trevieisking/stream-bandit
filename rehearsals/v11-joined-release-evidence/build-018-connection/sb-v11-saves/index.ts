import {makeSaves} from './saves.mjs';
Deno.serve(makeSaves({projectUrl:Deno.env.get('SUPABASE_URL')??'',anonKey:Deno.env.get('SUPABASE_ANON_KEY')??''}));
