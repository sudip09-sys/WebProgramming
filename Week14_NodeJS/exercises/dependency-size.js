const fs=require('node:fs/promises');
const path=require('node:path');
async function directoryFootprint(directory){
 let bytes=0,files=0;
 async function walk(dir){
  const entries=await fs.readdir(dir,{withFileTypes:true});
  for(const entry of entries){
   const p=path.join(dir,entry.name);
   if(entry.isDirectory())await walk(p);
   else if(entry.isFile()){files++;bytes+=(await fs.stat(p)).size;}
  }
 }
 await walk(directory);
 return {files,bytes};
}
if(require.main===module)directoryFootprint(path.join(__dirname,'../node_modules')).then(console.log).catch(err=>{console.error(err.message);process.exitCode=1;});
module.exports={directoryFootprint};