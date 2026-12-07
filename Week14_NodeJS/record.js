const fs = require('node:fs/promises');
const path = require('node:path');
const {createServer} = require('./server');
const {run} = require('./grades');
const {compareReads} = require('./exercises/read-modes');
const {inspectExports} = require('./exercises/module-check');
const {listFiles} = require('./exercises/list-files');

async function record() {
  const server=createServer();
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  try {
    const origin='http://127.0.0.1:'+server.address().port;
    const routes={};
    for(const route of ['/','/time','/data','/not-found']) {
      const start=performance.now(), res=await fetch(origin+route);
      routes[route]={status:res.status,type:res.headers.get('content-type'),body:await res.text(),ms:+(performance.now()-start).toFixed(2)};
    }
    const grades=await run();
    const evidence={recordedAt:new Date().toISOString(),node:process.version,platform:process.platform,routes,
      reads:await compareReads(),modules:inspectExports(),files:await listFiles(path.join(__dirname,'exercises','modules')),
      grades,manifest:require('./package.json')};
    await fs.writeFile(path.join(__dirname,'evidence.json'),JSON.stringify(evidence,null,2)+'\n');
    console.log('Recorded real Node.js outputs to evidence.json');
  } finally {await new Promise(resolve=>server.close(resolve));}
}
record().catch(error=>{console.error(error);process.exitCode=1;});
