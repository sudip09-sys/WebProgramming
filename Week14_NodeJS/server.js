const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const dotenv = require('dotenv');
const {compareReads} = require('./exercises/read-modes');
const {inspectExports} = require('./exercises/module-check');
const {listFiles} = require('./exercises/list-files');
const {directoryFootprint}=require('./exercises/dependency-size');
const {dispatch}=require('./shared/http-contract');

dotenv.config({path: path.join(__dirname,'.env'), quiet: true});
const assets=['index.html','style.css','app.js','advanced.js','runtime-data.js','shared/grades.js','shared/http-contract.js','students.json','evidence.json'];
const publicFiles=new Map(assets.map(file=>['/lab/'+file,file]));
publicFiles.set('/lab/','index.html');
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8'};
function respond(res,status,body,type='text/plain; charset=utf-8',extra={}) {
  res.writeHead(status, {'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...extra});
  res.end(body);
}
function json(res,status,value) {respond(res,status,JSON.stringify(value,null,2),types['.json']);}
const context={
 mode:'node',now:()=>new Date(),
 loadData:async()=>JSON.parse(await fs.readFile(path.join(__dirname,'data.json'),'utf8')),
 wait:ms=>new Promise(resolve=>setTimeout(resolve,ms))
};
async function createHandler(req,res) {
  try {
    const url = new URL(req.url,'http://localhost');
    if(req.method === 'GET')switch(url.pathname) {
      case '/api/runtime': return json(res,200,{node:process.version,platform:process.platform,uptime:Math.floor(process.uptime()),mode:'live'});
      case '/api/read-modes': return json(res,200,await compareReads());
      case '/api/modules': {
        const a=Number(url.searchParams.get('a')??3),b=Number(url.searchParams.get('b')??4);
        if(!Number.isFinite(a)||!Number.isFinite(b)||Math.abs(a)>100000||Math.abs(b)>100000)return json(res,400,{error:'Use finite numbers within ±100000'});
        return json(res,200,inspectExports(a,b));
      }
      case '/api/files': return json(res,200,await listFiles(path.join(__dirname,'exercises','modules')));
      case '/api/dependencies': return json(res,200,await directoryFootprint(path.join(__dirname,'node_modules')));
      case '/lab': res.writeHead(302,{Location:'/lab/'});return res.end();
    }
    const file=req.method==='GET'&&publicFiles.get(url.pathname);
    if(file) return respond(res,200,await fs.readFile(path.join(__dirname,file)),types[path.extname(file)]);
    const result=await dispatch(req.method,req.url,context);
    return respond(res,result.status,result.body,result.headers['content-type'],result.headers.allow?{Allow:result.headers.allow}:{});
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