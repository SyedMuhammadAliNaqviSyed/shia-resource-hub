const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const sandbox = {
  window: {},
  document: { addEventListener() {} }
};
vm.runInNewContext(fs.readFileSync('js/smart-query.js', 'utf8'), sandbox);
const parse = sandbox.window.SRHSmartQuery;
assert.equal(typeof parse, 'function', 'smart query parser should be exposed');

const cases = [
  { input: '7 saal ke bachay', q: 'kids', age: '6–8' },
  { input: 'Urdu lecture', q: 'lecture', language: 'Urdu' },
  { input: 'kids video for 7 saal', q: 'kids', age: '6–8', type: 'Video' },
  { input: 'Karbala Ashura', q: 'karbala' },
  { input: 'Arabic Quran', q: 'quran', language: 'Arabic' },
  { input: 'bache ke liye books', q: 'kids books', type: 'Book' },
  { input: 'Imam Hussain', q: 'Imam Hussain' },
  { input: 'اردو', q: '', language: 'Urdu' }
];

for (const test of cases) {
  const actual = parse(test.input);
  for (const key of ['q', 'age', 'language', 'type']) {
    if (Object.hasOwn(test, key)) {
      assert.equal(actual[key], test[key], test.input + ' → ' + key);
    }
  }
}
process.stdout.write('Smart-query tests passed: ' + cases.length + ' cases.\\n');
