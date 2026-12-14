import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import editor from '../assets/buddy-canvas-editor.js';

const {sourceContext, sameSource, replacement, check, safePath}=editor;
const file=(repo, branch, path, code)=>({project:{repo},file:{path,currentCode:code,githubSource:{owner:repo.split('/')[0],repo:repo.split('/')[1],path,branch}}});
const alpha=sourceContext(file('ow/repo','source','src/alpha.js','let a = 1;'));

test('source binding distinguishes equal-length edits, changes of ref and changes of repository',()=>{
  assert.ok(sameSource(alpha, sourceContext(file('ow/repo','source','src/alpha.js','let a = 1;'))));
  for(const args of [
    ['ow/repo','source','src/alpha.js','let a = 2;'],
    ['ow/repo','other','src/alpha.js','let a = 1;'],
    ['ow/repo','source','src/bravo.js','let a = 1;'],
    ['ow/other','source','src/alpha.js','let a = 1;']
  ]) assert.equal(sameSource(alpha,sourceContext(file(...args))),false);
});

test('local and incompatible provenance never imply a source ref',()=>{
  assert.equal(sourceContext({file:{path:'local.js',currentCode:'hi'}}).branch,'');
  const s=file('ow/repo','source','src/alpha.js','let a=1;');
  s.file.path='src/bravo.js';
  assert.equal(sourceContext(s).branch,'');
  s.file.path='src/alpha.js';s.project.repo='other/repo';
  assert.equal(sourceContext(s).branch,'');
});

test('literal replacement edits one exact hit and refuses ambiguous or absent matches',()=>{
  assert.deepEqual(replacement('a\n.* → b\nc','.* → b','safe'),{start:2,end:6,code:'a\nsafe\nc'});
  assert.equal(replacement('one one','one','new').error.includes('More than one'),true);
  assert.equal(replacement('one','ONE','new').error.includes('No exact match'),true);
  assert.equal(replacement('once once','once','',false).end,4);
  assert.equal(replacement('before DELETE after','DELETE ','').code,'before after');
});

test('candidate checks remain local and require a complete path and bounded file',()=>{
  assert.equal(check(alpha,'let a = 2;'),'');
  assert.notEqual(check(alpha,'diff --git a/x b/x\n'), '');
  assert.notEqual(check({...alpha,path:'home.html'},'<h1>snippet</h1>'), '');
  for(const p of ['../outside.js','/a.js','x//p.js','x/./p.js','x\\p.js']) assert.equal(safePath(p),false,p);
  assert.equal(safePath('src/allowed.js'),true);
  assert.notEqual(check(alpha,'x'.repeat(editor.MAX+1)), '');
});

test('rendered editor has one owner; browser assistant shadow write helper is not loaded',()=>{
  const markup=readFileSync(new URL('../buddy-canvas.html',import.meta.url),'utf8');
  assert.equal((markup.match(/src="assets\/buddy-canvas-editor\.js/g)||[]).length,1);
  assert.doesNotMatch(markup,/src="assets\/buddy-canvas-assistant-sync-v124\.js/);
  for(const id of ['clEditorStatus','clEditorUndo','clEditorReplace','clEditorDetached'])assert.ok(markup.includes(`id="${id}"`));
});
