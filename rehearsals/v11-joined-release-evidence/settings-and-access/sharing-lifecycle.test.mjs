import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Disposable server-side storage model. Only the fictional trusted actions below
// execute SQL. This is not a Stream Bandit database migration or an Auth adapter.
const schema = `
CREATE TABLE prefs (
 account TEXT PRIMARY KEY, colour TEXT NOT NULL DEFAULT 'system',
 allowed INTEGER NOT NULL DEFAULT 0 CHECK (allowed IN (0,1)),
 generation INTEGER NOT NULL DEFAULT 0,
 consent_generation INTEGER
) STRICT;
CREATE TABLE invites (account TEXT NOT NULL, viewer TEXT NOT NULL, PRIMARY KEY(account,viewer)) STRICT;
CREATE TABLE channel (account TEXT PRIMARY KEY, title TEXT NOT NULL) STRICT;
INSERT INTO prefs(account,allowed) VALUES ('member',1),('other',1);
INSERT INTO invites VALUES ('member','invited'),('other','invited');
INSERT INTO channel VALUES ('member','Fictional one'),('other','Fictional two');
`;
function store(db) {
 return {
  readForm(account) { return db.prepare('SELECT generation, colour FROM prefs WHERE account=?').get(account); },
  changeAllowed(account, allowed) {
   return db.prepare('UPDATE prefs SET allowed=?, generation=generation+1 WHERE account=? AND allowed<>?')
    .run(allowed,account,allowed).changes;
  },
  changeColour(account, colour) {
   return db.prepare('UPDATE prefs SET colour=? WHERE account=?').run(colour,account).changes;
  },
  optIn(account, reviewedGeneration) {
   return db.prepare(`UPDATE prefs SET consent_generation=generation
     WHERE account=? AND allowed=1 AND generation=?`).run(account,reviewedGeneration).changes;
  },
  readChannel(account, viewer) {
   return db.prepare(`SELECT c.title FROM channel c JOIN prefs p ON c.account=p.account
     WHERE c.account=? AND (?=c.account OR (
       p.allowed=1 AND p.generation=p.consent_generation AND EXISTS (
         SELECT 1 FROM invites i WHERE i.account=c.account AND i.viewer=?
       )
     ))`).get(account,viewer,viewer)?.title;
  }
 };
}
function run(fn) {
 const dir=mkdtempSync(join(tmpdir(),'v11-consent-'));
 const file=join(dir,'test.sqlite');
 const dbs=[];
 try {
  const open=()=>{const db=new DatabaseSync(file);dbs.push(db);return db;};
  const db=open();db.exec(schema);
  fn(store(db),()=>store(open()));
 } finally {
  for(const db of dbs)db.close();
  rmSync(dir,{recursive:true,force:true});
 }
}
test('restoring a grant does not revive remembered consent in a fresh connection',()=>run((owner,reopen)=>{
 assert.equal(owner.changeColour('member','dark'),1);
 assert.equal(owner.optIn('member',owner.readForm('member').generation),1);
 assert.equal(owner.optIn('other',owner.readForm('other').generation),1);
 assert.equal(reopen().readChannel('member','invited'),'Fictional one');
 assert.equal(owner.changeAllowed('member',0),1);
 assert.equal(reopen().readChannel('member','invited'),undefined);
 assert.equal(owner.changeAllowed('member',1),1);
 const fresh=reopen();
 assert.equal(fresh.readChannel('member','invited'),undefined);
 assert.equal(fresh.readForm('member').colour,'dark');
 assert.equal(fresh.readChannel('other','invited'),'Fictional two');
 assert.equal(fresh.readChannel('member','member'),'Fictional one');
 assert.equal(fresh.optIn('member',fresh.readForm('member').generation),1);
 assert.equal(reopen().readChannel('member','invited'),'Fictional one');
 assert.equal(reopen().readChannel('member','uninvited'),undefined);
}));
test('stale opt-in cannot commit after revocation and restore, nor during lock',()=>run((owner,reopen)=>{
 const oldForm=reopen().readForm('member');
 owner.changeAllowed('member',0);
 assert.equal(reopen().optIn('member',owner.readForm('member').generation),0);
 owner.changeAllowed('member',1);
 assert.equal(reopen().optIn('member',oldForm.generation),0);
 assert.equal(reopen().readChannel('member','invited'),undefined);
}));
test('legacy or missing consent never shares, and no-op policy update is harmless',()=>run((owner,reopen)=>{
 const generation=owner.readForm('member').generation;
 assert.equal(owner.changeAllowed('member',1),0);
 assert.equal(owner.readForm('member').generation,generation);
 assert.equal(reopen().readChannel('member','invited'),undefined);
 assert.equal(owner.optIn('member',generation),1);
 assert.equal(owner.changeAllowed('member',1),0);
 assert.equal(reopen().readChannel('member','invited'),'Fictional one');
}));
