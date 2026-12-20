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

process.stdout.write('Search matching tests passed: OR matching and unmatched-term detection.\\n');
