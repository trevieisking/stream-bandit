import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeFence} from './progress-fence.mjs';
const {PGlite}=await import(process.env.PGLITE_MODULE??'@electric-sql/pglite');
const a='75186ccc-6494-4eb1-a97a-f30cbd68fed1',b='ddbda0b5-34fb-4cf7-b26c-5a49df2accf7',movie='25307e29-2574-4da1-87c9-09ea39a3c933';
test('two sessions sharing one movie cannot overwrite a fresher position',async()=>{
 const d=new PGlite();try{
 await d.exec(`CREATE ROLE authenticated; CREATE SCHEMA auth;
 CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$SELECT current_setting('app.uid')::uuid$$;
 GRANT USAGE ON SCHEMA auth TO authenticated;
 CREATE TABLE sb_watch_progress(user_id uuid,movie_id uuid,progress_seconds numeric,finished boolean,last_watched_at timestamptz,PRIMARY KEY(user_id,movie_id));
 ALTER TABLE sb_watch_progress ENABLE ROW LEVEL SECURITY;
 CREATE POLICY mine ON sb_watch_progress TO authenticated USING(user_id=auth.uid()) WITH CHECK(user_id=auth.uid());
 GRANT SELECT,INSERT,UPDATE ON sb_watch_progress TO authenticated;`);
 let queue=Promise.resolve();
 const request=x=>{
  // Serialize fixture sessions only. The compare and write are a single DB statement.
  const task=queue.then(async()=>{
   const who=x.token==='A'?a:b;
   await d.exec('set role authenticated');
   await d.query("SELECT set_config('app.uid',$1,false)",[who]);
   try {
    assert.equal(x.path,'/rest/v1/sb_watch_progress');
    assert.match(x.prefer,/return=representation/);
    const p=x.body,q=x.query;
    const rows=x.method==='POST'?await d.query(
    'INSERT INTO sb_watch_progress VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING RETURNING user_id,movie_id,last_watched_at',
    [p.user_id,p.movie_id,p.progress_seconds,p.finished,p.last_watched_at]):await d.query(
    'UPDATE sb_watch_progress SET progress_seconds=$1,finished=$2,last_watched_at=$3 WHERE user_id=$4 AND movie_id=$5 AND last_watched_at=$6 RETURNING user_id,movie_id,last_watched_at',
    [p.progress_seconds,p.finished,p.last_watched_at,q.user_id.slice(3),q.movie_id.slice(3),q.last_watched_at.slice(3)]);
    return {ok:true,data:rows.rows.map(r=>({...r,last_watched_at:r.last_watched_at.toISOString()}))};
   }catch(e){if(e.code==='42501')return {ok:false,status:403};throw e;}finally{await d.exec('reset role');}
  });
  queue=task.catch(()=>{});return task;
 };
 const save=makeFence({request,now:()=>Date.parse('2026-12-19T22:01:00Z')});
 const args={access:'A',userId:a,movieId:movie,expected:null,seconds:1,finished:false};
 const [fresh,duplicate]=await Promise.all([save(args),save({...args,seconds:3})]);
 assert.equal(fresh.status,200);assert.equal(duplicate.status,409);
 const [forward,stale]=await Promise.all([save({...args,expected:fresh.revision,seconds:32}),save({...args,expected:fresh.revision,seconds:2})]);
 assert.equal(forward.status,200);assert.notEqual(forward.revision,fresh.revision);assert.equal(stale.status,409);
 const legacy=new Date('2026-12-19T22:01:00.006Z').toISOString();
 await d.query('UPDATE sb_watch_progress SET progress_seconds=45,last_watched_at=$1 WHERE user_id=$2',[legacy,a]);
 assert.equal((await save({...args,expected:forward.revision,seconds:4})).status,409);
 const denied=await save({...args,access:'B',expected:legacy,seconds:5});
 assert.equal(denied.status,409); // RLS returns no rows, not the other viewer's state.
 const independent=await save({...args,access:'B',userId:b,seconds:15});
 assert.equal(independent.status,200);
 assert.deepEqual((await d.query('SELECT progress_seconds::integer AS seconds FROM sb_watch_progress ORDER BY progress_seconds')).rows.map(r=>r.seconds),[15,45]);
 await d.query('UPDATE sb_watch_progress SET last_watched_at=NULL WHERE user_id=$1',[a]);
 assert.equal((await save(args)).status,409); // A legacy NULL row does not count as absent.
 }finally{await d.close();}
});
test('invalid revision, downstream denial and ambiguous results do not claim save',async()=>{
 const args={access:'A',userId:a,movieId:movie,expected:'bad',seconds:5,finished:false};
 let hits=0;const save=makeFence({request:async()=>{hits++;return {ok:true,data:[{user_id:b}]};}});
 assert.equal((await save(args)).status,400);assert.equal(hits,0);
 assert.equal((await save({...args,expected:null})).status,502);
 const denied=makeFence({request:async()=>({ok:false,status:403})});
 assert.equal((await denied({...args,expected:null})).status,403);
});
