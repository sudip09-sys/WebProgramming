const fs = require('node:fs/promises');
const path = require('node:path');
const {calculateGrades} = require('./shared/grades.js');

async function run(input = path.join(__dirname, 'students.json'), output = path.join(__dirname, 'grades.json')) {
  const students = JSON.parse(await fs.readFile(input, 'utf8'));
  const results = calculateGrades(students);
  await fs.writeFile(output, JSON.stringify(results, null, 2) + '\n', 'utf8');
  console.table(results.map(({name, scores, average, grade}) => ({name, scores: scores.join(' / '), average, grade})));
  return results;
}
if (require.main === module) run().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = {run};
