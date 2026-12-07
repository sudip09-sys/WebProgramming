const fs = require('node:fs/promises');
async function main() {
  const file = process.argv[2];
  if (!file) throw Error('Usage: node lines.js FILE');
  const text = await fs.readFile(file,'utf8');
  const lines = text ? text.split(/\r?\n/) : [];
  if (lines.length && lines.at(-1)==='') lines.pop();
  console.log({lines:lines.length,blank:lines.filter(line=>!line.trim()).length,bytes:Buffer.byteLength(text)});
}
main().catch(err=>{console.error(err.message);process.exitCode=1;});
