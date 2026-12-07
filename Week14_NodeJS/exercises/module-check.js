function inspectExports(a = 3, b = 4) {
  const good = require('./modules/good.cjs');
  const reassigned = require('./modules/reassigned.cjs');
  const direct = require('./modules/direct.cjs');
  return [
    {name: 'exports.add = function', type: typeof good, keys: Object.keys(good), output: good.add(a,b)},
    {name: 'exports = function', type: typeof reassigned, keys: Object.keys(reassigned), output: null},
    {name: 'module.exports = function', type: typeof direct, keys: Object.keys(direct), output: direct(a,b)}
  ];
}
if (require.main === module) console.table(inspectExports());
module.exports = {inspectExports};
