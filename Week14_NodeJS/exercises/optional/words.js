const fs = require('node:fs/promises');
async function main() {
  const file = process.argv[2];
  if (!file) throw Error('Usage: node words.js FILE');
  const text = await fs.readFile(file,'utf8');
  console.log({words: text.trim() ? text.trim().split(/\s+/u).length : 0, characters: Array.from(text).length});
}
main().catch(err => {console.error(err.message);process.exitCode=1;});
