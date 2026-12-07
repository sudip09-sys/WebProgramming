const fs = require('node:fs/promises');
const path = require('node:path');

async function listFiles(directory = process.cwd()) {
  const entries = await fs.readdir(directory, {withFileTypes: true});
  const files = await Promise.all(entries.filter(entry => entry.isFile()).map(async entry => {
    const stat = await fs.stat(path.join(directory, entry.name));
    return {name: entry.name, size: stat.size};
  }));
  return files.sort((a,b) => a.name.localeCompare(b.name));
}

if (require.main === module) listFiles(process.argv[2] || process.cwd())
  .then(files => {console.table(files); console.log('Total:', files.reduce((sum,file)=>sum+file.size,0), 'bytes');})
  .catch(error => {console.error(error.message); process.exitCode = 1;});
module.exports = {listFiles};
