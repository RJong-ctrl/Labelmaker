const {test}=require('node:test');
const assert=require('node:assert/strict');
const {bestandspad}=require('./paden.cjs');
const path=require('node:path');
test('appbestand binnen de webmap',()=>assert.equal(bestandspad('/app/v2','/index.html'),path.resolve('/app/v2/index.html')));
test('weigert pad buiten webmap',()=>{for(const p of ['/../secret','/%2e%2e/secret','/..%5csecret','/%00']) assert.throws(()=>bestandspad('/app/v2',p));});
