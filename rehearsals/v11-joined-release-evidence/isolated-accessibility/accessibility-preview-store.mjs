// Dormant adapter: use only with a dedicated, approved private preview binding.
// Actor must come from the existing verified account handler, not from request JSON.
export function openAccessibilityPreviewStore(db,{GroupError,isUuid,revisionOk,validPreferences,defaults}){
 if(typeof db?.prepare!=='function')throw new GroupError(503);
 const readSql='SELECT revision,font,contrast,motion,sound FROM v11_preview_accessibility WHERE actor_id=?';
 const insert='INSERT INTO v11_preview_accessibility(actor_id,revision,font,contrast,motion,sound) VALUES(?,1,?,?,?,?) ON CONFLICT(actor_id) DO NOTHING';
 const update='UPDATE v11_preview_accessibility SET revision=revision+1,font=?,contrast=?,motion=?,sound=? WHERE actor_id=? AND revision=?';
 const equal=(a,b)=>a.font===b.font&&a.contrast===b.contrast&&a.motion===b.motion&&a.sound===b.sound;
 async function read(actor){
  if(!isUuid(actor))throw new GroupError(403);
  const row=await db.prepare(readSql).bind(actor).first();
  if(!row)return {revision:0,preferences:{...defaults}};
  const preferences={font:row.font,contrast:row.contrast,motion:row.motion===1,sound:row.sound};
  if(!revisionOk(row.revision)||row.revision===0||![0,1].includes(row.motion)||!validPreferences(preferences))throw new GroupError(503);
  return {revision:row.revision,preferences};
 }
 async function save(actor,expected,prefs){
  if(!revisionOk(expected)||!validPreferences(prefs))throw new GroupError(400);
  const prior=await read(actor);
  if(equal(prior.preferences,prefs))return prior;
  if(prior.revision!==expected||!revisionOk(expected+1))throw new GroupError(409);
  const values=[prefs.font,prefs.contrast,Number(prefs.motion),prefs.sound];
  const statement=expected===0?db.prepare(insert).bind(actor,...values):db.prepare(update).bind(...values,actor,expected);
  const r=await statement.run();
  if(r?.success!==true||![0,1].includes(r.meta?.changes))throw new GroupError(503);
  if(r.meta.changes===1)return {revision:expected+1,preferences:{...prefs}};
  const current=await read(actor);
  if(!equal(current.preferences,prefs))throw new GroupError(409);
  return current;
 }
 return {read,save};
}
