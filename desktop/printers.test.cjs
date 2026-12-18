const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {lees,bewaar}=require('./printers.cjs');
test('printerkeuzes lokaal bewaren, vervangen en wissen',()=>{
  const map=fs.mkdtempSync(path.join(os.tmpdir(),'labelmaker-'));
  try {
    assert.deepEqual(lees(map),{});
    bewaar(map,'label','Citizen'); bewaar(map,'a4','Kantoor');
    assert.deepEqual(lees(map),{label:'Citizen',a4:'Kantoor'});
    bewaar(map,'label','Citizen 2'); bewaar(map,'a4','');
    assert.deepEqual(lees(map),{label:'Citizen 2'});
    assert.throws(()=>bewaar(map,'__proto__','x'));
  } finally {fs.rmSync(map,{recursive:true,force:true});}
});
