// Isomorphic graphs have identical sorted neighbourhoods. Reject all matches, even ambiguous
// ones. Coordinates, tile ids, colour themes and move allowances never enter this comparison.
export function newPattern(seen, adjacent, labels = adjacent.map((row) => row.length)) {
  let codes = labels;
  for (let depth = 0; depth < 2; depth++) {
    codes = adjacent.map((row, i) => codes[i] + '(' + row.map((j) => codes[j]).sort().join(',') + ')');
  }
  const key = codes.sort().join('|');
  if (seen.has(key)) return false;
  seen.add(key);
  return true;
}

// Populate only the prefix requested. Selecting a late stage directly gives the same layout
// as playing from the beginning, including any retries needed to reject equivalent graphs.
export function uniqueStages(makeLevel) {
  const seen = new Set();
  const bank = [];
  return (level) => {
    while (bank.length < level) bank.push(makeLevel(bank.length + 1, seen));
    return bank[level - 1];
  };
}
