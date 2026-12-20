const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const sandbox = { window: {}, document: { addEventListener() {} } };
vm.runInNewContext(fs.readFileSync('js/search.js', 'utf8'), sandbox);
const matching = sandbox.window.SRHSearchMatching;
assert.equal(typeof matching?.matchDetails, 'function', 'search matching helpers should be exposed for regression tests');

const beginner = { name: 'Shia learning resource', description: 'Introductory material about Shia beliefs and the Ahlulbayt', type: 'Website', categories: ['Learning'], languages: ['English'], tags: ['Education'], audience: ['Beginners'] };
const tokens = matching.expandedQueryTokens('beginner Shia', {});
const partial = matching.matchDetails(beginner, tokens);
assert.deepEqual(Array.from(partial.matched), ['beginner', 'shia']);
assert.deepEqual(Array.from(partial.unmatched), []);

const quran = { name: 'Quran study library', description: 'Read and study the Quran with translations', type: 'Library', categories: ['Quran'], languages: ['Arabic', 'English'], tags: ['Quran'], audience: ['Students'] };
const mixedTokens = matching.expandedQueryTokens('quran hadith beginner', {});
const mixed = matching.matchDetails(quran, mixedTokens);
assert.ok(mixed.matched.includes('quran'));
assert.ok(mixed.unmatched.includes('hadith'));
assert.ok(mixed.unmatched.includes('beginner'));


const datasetPaths = [
  'data/resources.json',
  'data/additional-resources.json',
  'data/research-resources.json',
  'data/urdu-south-asia-resources.json',
  'data/expansion-batch-01.json',
  'data/expansion-batch-02.json',
  'data/expansion-batch-03.json',
  'data/expansion-batch-04-iran.json'
];
const resources = datasetPaths.flatMap(path => JSON.parse(fs.readFileSync(path, 'utf8')));
const byId = id => resources.find(resource => resource.id === id);
const focusedCases = [
  { id: 'balagha-app', query: 'Nahj al-Balagha Urdu translations' },
  { id: 'ziaraat', query: 'nohay majalis' },
  { id: 'al-islam-imam-ali-collection', query: 'Imam Ali Ghadir Wilayah' }
];
for (const test of focusedCases) {
  const resource = byId(test.id);
  assert.ok(resource, 'expected resource record: ' + test.id);
  const queryTokens = matching.expandedQueryTokens(test.query, {});
  const result = matching.matchDetails(resource, queryTokens);
  assert.deepEqual(Array.from(result.unmatched), [], test.query + ' should match every query term');
}


const appResource = byId('maktabat-al-wilayah');
assert.ok(appResource, 'Maktabat al-Wilayah should be in the resource directory');
assert.equal(appResource.publisher, 'Team Wilayat TV');
const appTokens = matching.expandedQueryTokens('Urdu Hawza Shia library', {});
const appMatches = matching.matchDetails(appResource, appTokens);
assert.deepEqual(Array.from(appMatches.unmatched), [], 'Maktabat al-Wilayah should support its focused discovery terms');

const urduQuranCases = [
  { id: 'yellowknife-shia-quran-tafsir', query: 'Urdu Quran Tafsir' },
  { id: 'shia-quran-android-app', query: 'Shia Quran Urdu translations' }
];
for (const test of urduQuranCases) {
  const resource = byId(test.id);
  assert.ok(resource, 'expected resource record: ' + test.id);
  const result = matching.matchDetails(resource, matching.expandedQueryTokens(test.query, {}));
  assert.deepEqual(Array.from(result.unmatched), [], test.query + ' should match every query term');
}
assert.equal(byId('shiaviews-urdu-majalis-lectures').primaryLanguage, 'Urdu');

const primaryUrdu = { name: 'Urdu resource', description: 'Urdu learning material', type: 'Website', categories: ['Learning'], languages: ['Urdu', 'English'], primaryLanguage: 'Urdu', tags: [], audience: [] };
const UrduAvailable = { ...primaryUrdu, primaryLanguage: undefined };
const UrduToken = matching.expandedQueryTokens('Urdu', {});
assert.ok(matching.score(primaryUrdu, 'Urdu', {}) > matching.score(UrduAvailable, 'Urdu', {}), 'primary-language resources should rank above resources where Urdu is only an available language');

const moreFocusedCases = [
  { id: 'azadariverse-devotional-archive', query: 'Urdu noha lyrics' },
  { id: 'shiaviews-urdu-majalis-lectures', query: 'Urdu majalis lectures' },
  { id: 'shia-maktab', query: 'Urdu Arabic library books' }
];
for (const test of moreFocusedCases) {
  const resource = byId(test.id);
  assert.ok(resource, 'expected resource record: ' + test.id);
  const result = matching.matchDetails(resource, matching.expandedQueryTokens(test.query, {}));
  assert.deepEqual(Array.from(result.unmatched), [], test.query + ' should match every query term');
}

process.stdout.write('Search matching tests passed: OR matching, unmatched-term detection and Urdu topic and devotional discovery cases.\\n');
