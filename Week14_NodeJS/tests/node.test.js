const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const {createServer}=require('../server');
const {calculateGrades,gradeFor}=require('../shared/grades');
const {compareReads}=require('../exercises/read-modes');
const {inspectExports}=require('../exercises/module-check');
const {listFiles}=require('../exercises/list-files');
const {run}=require('../grades');
const students=require('../students.json');
test('grade boundaries and exactly five valid records',()=>{
  assert.deepEqual([90,80,70,60,59.99].map(gradeFor),['A','B','C','D','F']);
  assert.deepEqual(calculateGrades(students).map(x=>x.grade),['A','B','C','D','F']);
  assert.throws(()=>calculateGrades(students.slice(1)));
  assert.throws(()=>calculateGrades([{name:'x',scores:[101,80,90]},...students.slice(1)]));
});
test('CLI writes actual JSON',async()=>{
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'grades-'));
  try { const output=path.join(dir,'grades.json');const results=await run(path.join(__dirname,'../students.json'),output);assert.deepEqual(JSON.parse(await fs.readFile(output,'utf8')),results);}
  finally {await fs.rm(dir,{recursive:true,force:true});}
});
test('read order and matching bytes',async()=>{
  const r=await compareReads();assert.equal(r.identical,true);
  assert.equal(r.sync[1],'File contents available');assert.equal(r.asynchronous[1],'Next statement can run');
});
test('CommonJS aliases and reassignment',()=>{
  const [good,bad,direct]=inspectExports();assert.equal(good.output,7);assert.deepEqual(bad.keys,[]);assert.equal(direct.type,'function');
});
test('scanner lists files, not directories',async()=>{
  const files=await listFiles(path.join(__dirname,'../exercises'));
  assert.ok(files.some(x=>x.name==='list-files.js'&&x.size>0));assert.ok(!files.some(x=>x.name==='modules'));
});
test('HTTP lab and guarded static routes',async()=>{
  const server=createServer();
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port;
  try {
    let r=await fetch(base+'/');assert.equal(r.status,200);assert.equal(await r.text(),'Welcome');
    r=await fetch(base+'/time');assert.equal(r.status,200);assert.ok(Number.isFinite(Date.parse((await r.json()).time)));
    r=await fetch(base+'/data');assert.equal((await r.json()).owner,'Sudip Sah');
    r=await fetch(base+'/unknown');assert.equal(r.status,404);assert.equal(await r.text(),'Not Found');
    r=await fetch(base+'/time',{method:'POST'});assert.equal(r.status,405);
    r=await fetch(base+'/.env');assert.equal(r.status,404);
    r=await fetch(base+'/api/files');assert.equal((await r.json()).length,3);
    r=await fetch(base+'/api/runtime');assert.equal((await r.json()).mode,'live');
    r=await fetch(base+'/lab/');assert.equal(r.status,200);
  } finally {await new Promise(resolve=>server.close(resolve));}
});
