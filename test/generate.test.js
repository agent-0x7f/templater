'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

// A plain script, not a module, so that index.html also works straight from disk
vm.runInThisContext(fs.readFileSync(path.join(__dirname, '../public/generate.js'), 'utf8'));

const COLUMNS = '[@0@][@1@][@2@]';

const cases = [
  // name, data, template, separator, expected
  ['whole lines', 'joe\nmary\n', 'usermod -s /sbin/nologin @0@', '', 'usermod -s /sbin/nologin joe\nusermod -s /sbin/nologin mary\n'],
  ['transforms', 'ștefan cel MARE', '@upper0@|@lower0@|@title0@|@reverse0@|@swapcase0@', '', 'ȘTEFAN CEL MARE|ștefan cel mare|Ștefan Cel Mare|ERAM lec nafetș|ȘTEFAN CEL mare\n'],
  ['reverse keeps emoji whole', 'a😀b', '@reverse0@', '', 'b😀a\n'],
  ['line numbers skip blank lines', 'a\n\n  \nb\n', '@num@@0@', '', '0a\n1b\n'],
  ['more than 10 columns', 'a,b,c,d,e,f,g,h,i,j,k,l', '@1@@10@@upper11@', ',', 'bkL\n'],
  ['spaces around fields', ' a , b ,c ', COLUMNS, ',', '[a][b][c]\n'],
  ['$ and tokens in the data', '$&,@0@,$1', COLUMNS, ',', '[$&][@0@][$1]\n'],
  ['no such column', 'a,b', COLUMNS, ',', '[a][b][@2@]\n'],
  ['not tokens', 'a', 'me@example.com @x@ @@ @upper@ @00@ @0@', '', 'me@example.com @x@ @@ @upper@ @00@ a\n'],
  ['no data', '\n', COLUMNS, ',', ''],

  ['empty columns', ',b,', COLUMNS, ',', '[][b][]\n'],
  ['all columns empty', ',,', COLUMNS, ',', '[][][]\n'],
  ['empty cells from a spreadsheet', '\tb\t\na\t\tc', COLUMNS, '\\t', '[][b][]\n[a][][c]\n'],

  ['a real tab', 'a\tb c\td', COLUMNS, '\t', '[a][b c][d]\n'],
  ['a space', ' a b c ', COLUMNS, ' ', '[a][b][c]\n'],
  ['any whitespace', '  a \t b  c ', COLUMNS, '\\s+', '[a][b][c]\n'],
  ['one of several characters', 'a,b;c', COLUMNS, '[,;]', '[a][b][c]\n'],
  ['an escaped character', 'a|b|c', COLUMNS, '\\|', '[a][b][c]\n'],
  ['several characters', 'a::b::c', COLUMNS, '::', '[a][b][c]\n'],
  ['a regex with groups', 'a, b;c', COLUMNS, '(,|(;))\\s*', '[a][b][c]\n'],
  ['a regex without a width', 'fooBarBaz', COLUMNS, '(?=[A-Z])', '[foo][Bar][Baz]\n'],
];

for (const [name, data, template, separator, expected] of cases) {
  test(name, () => assert.equal(generate(data, template, separator), expected));
}

test('a single character is never a regex', () => {
  for (const c of '|.$^*+?()[]{}\\/-') {
    assert.equal(generate(`a${c}b${c}c`, COLUMNS, c), '[a][b][c]\n', c);
  }
});

test('a bad regex throws', () => {
  assert.throws(() => generate('a', '@0@', '(('), { name: 'SyntaxError' });
});
