import fs from 'fs';
import chalk from 'chalk-template';

const data = fs.readFileSync('./input.txt', 'utf-8')
  .split('\n')
  .map((s)=> s.trim())
  .filter((s) => !!s)
  .map((line) => Number.parseInt(line, 10));

function solve() {
  const h = new Map();
  for (const n of data) {
    h.set(n, (h.get(n) ?? 0) + 1);
  }
  const ranked = [...h.entries()].sort((a, b) => b[1] - a[1]);

  console.log('puzzle 1: ', ranked[0][0] * ranked[1][0] * ranked[2][0]);
  console.log('puzzle 2: ', ranked.at(-1)[0] * ranked.at(-2)[0] * ranked.at(-3)[0]);
}


solve();
