const fs = require('node:fs/promises');
async function main() {
  const file=process.argv[2];
  if(!file) throw Error('Usage: node json-stats.js FILE');
  const raw=await fs.readFile(file,'utf8'), value=JSON.parse(raw);
  console.log({type:Array.isArray(value)?'array':value===null?'null':typeof value,entries:value!==null && typeof value==='object'?Object.keys(value).length:0,bytes:Buffer.byteLength(raw)});
}
main().catch(err=>{console.error(err.message);process.exitCode=1;});
