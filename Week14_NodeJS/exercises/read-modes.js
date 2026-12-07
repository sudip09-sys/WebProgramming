const fs = require('node:fs');
const {performance} = require('node:perf_hooks');
const path = require('node:path');

async function compareReads(file = path.join(__dirname, '../students.json')) {
  const sync = [], asynchronous = [];
  let start = performance.now();
  sync.push('Start readFileSync');
  const text = fs.readFileSync(file, 'utf8');
  sync.push('File contents available');
  sync.push('Next statement can run');
  const syncMs = performance.now() - start;
  start = performance.now();
  asynchronous.push('Start readFile');
  const task = fs.promises.readFile(file, 'utf8');
  asynchronous.push('Next statement can run');
  const asyncText = await task;
  asynchronous.push('File contents available');
  return {sync, asynchronous, syncMs: +syncMs.toFixed(3), asyncMs: +(performance.now()-start).toFixed(3), bytes: Buffer.byteLength(text), identical: text === asyncText};
}
if (require.main === module) compareReads().then(console.log).catch(error => {console.error(error.message);process.exitCode=1;});
module.exports = {compareReads};
