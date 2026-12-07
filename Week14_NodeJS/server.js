const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const dotenv = require('dotenv');
const {compareReads} = require('./exercises/read-modes');
const {inspectExports} = require('./exercises/module-check');
const {listFiles} = require('./exercises/list-files');
const {calculateGrades} = require('./shared/grades');

dotenv.config({path: path.join(__dirname,'.env'), quiet: true});
const publicFiles = new Map([
  ['/lab/', 'index.html'], ['/lab/index.html', 'index.html'],
  ['/lab/style.css','style.css'], ['/lab/app.js','app.js'],
  ['/lab/shared/grades.js','shared/grades.js'], ['/lab/students.json','students.json'],
  ['/lab/evidence.json','evidence.json']
]);
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8'};
function respond(res,status,body,type='text/plain; charset=utf-8') {
  res.writeHead(status, {'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
  res.end(body);
}
function json(res,status,value) {respond(res,status,JSON.stringify(value,null,2),types['.json']);}
async function createHandler(req,res) {
  try {
    const url = new URL(req.url,'http://localhost');
    if(req.method !== 'GET') return respond(res,405,'Method Not Allowed');
    switch(url.pathname) {
      case '/': return respond(res,200,'Welcome');
      case '/time': return json(res,200,{time:new Date().toISOString()});
      case '/data': return json(res,200,JSON.parse(await fs.readFile(path.join(__dirname,'data.json'),'utf8')));
      case '/api/runtime': return json(res,200,{node:process.version,platform:process.platform,uptime:Math.floor(process.uptime()),mode:'live'});
      case '/api/read-modes': return json(res,200,await compareReads());
      case '/api/modules': return json(res,200,inspectExports());
      case '/api/files': return json(res,200,await listFiles(path.join(__dirname,'exercises','modules')));
      case '/lab': res.writeHead(302,{Location:'/lab/'});return res.end();
    }
    const file=publicFiles.get(url.pathname);
    if(file) return respond(res,200,await fs.readFile(path.join(__dirname,file)),types[path.extname(file)]);
    return respond(res,404,'Not Found');
  } catch(error) {
    console.error(error.message);
    if(!res.headersSent) return json(res,500,{error:'Could not process request'});
    res.end();
  }
}
function createServer() {return http.createServer(createHandler);}
if(require.main===module) {
  const port=Number(process.env.PORT||3000);
  if(!Number.isInteger(port)||port<1||port>65535) {console.error('PORT must be a valid port number');process.exitCode=1;}
  else createServer().listen(port,process.env.HOST||'127.0.0.1',()=>console.log('Node Workshop: http://localhost:'+port+'/lab/'));
}
module.exports={createServer};
