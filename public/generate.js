'use strict';

const transforms = {
  upper: s => s.toUpperCase(),
  lower: s => s.toLowerCase(),
  title: s => s.toLowerCase().replace(/(^|\s)\S/gu, c => c.toUpperCase()),
  reverse: s => [...s].reverse().join(''),
  swapcase: s => [...s].map(c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()).join(''),
};

const TOKEN = new RegExp(`@(?:num|(${Object.keys(transforms).join('|')})?(\\d+))@`, 'g');

// Fills in the template once for each line of data that isn't blank.
// Throws a SyntaxError if the separator is a bad regex.
function generate(data, template, separator) {
  const split = splitter(separator);

  return data.split('\n')
    .filter(line => line.trim())
    .map((line, row) => fill(template, split(line).map(field => field.trim()), row) + '\n')
    .join('');
}

// A single character is taken as it is, anything longer is a regex.
function splitter(separator) {
  if (!separator) return line => [line];

  const regex = separator.length > 1 ? new RegExp(separator) : null;
  // split() also returns what the regex's groups captured: skip those
  const step = regex ? new RegExp(separator + '|').exec('').length : 1;
  const split = line => line.split(regex ?? separator).filter((_, i) => i % step === 0);

  // Where spaces separate the fields, the ones around the line don't count.
  // Tabs do: in rows copied from a spreadsheet, they are its empty cells.
  return split(' ').length > 1 ? line => split(line.trim()) : split;
}

function fill(template, fields, row) {
  return template.replace(TOKEN, (token, transform, column) => {
    if (token === '@num@') return row;
    if (!(column in fields)) return token;
    return transform ? transforms[transform](fields[column]) : fields[column];
  });
}
