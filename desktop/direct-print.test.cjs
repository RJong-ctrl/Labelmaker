const {test}=require('node:test');
const assert=require('node:assert/strict');
const {printOpties}=require('./direct-print.cjs');
test('alleen gekozen bestaande printer, vaste A4-maat',()=>{
  assert.equal(printOpties('a4',{a4:'Kantoor'},[{name:'Kantoor'}]).deviceName,'Kantoor');
  assert.equal(printOpties('a4',{a4:'Kantoor'},[{name:'Kantoor'}]).pageSize,'A4');
  assert.throws(()=>printOpties('a4',{},[]));
  assert.throws(()=>printOpties('a4',{a4:'Verdwenen'},[{name:'Andere'}]));
  assert.throws(()=>printOpties('a3',{a3:'Kantoor'},[{name:'Kantoor'}]));
});
test('labelmaat in micrometers en validatie',()=>{
  assert.deepEqual(printOpties('label',{label:'Citizen'},[{name:'Citizen'}],{b:76,h:56}).pageSize,{width:76000,height:56000});
  assert.throws(()=>printOpties('label',{label:'Citizen'},[{name:'Citizen'}],{b:NaN,h:56}));
});
