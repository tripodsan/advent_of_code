import fs from 'fs';

import {Grid} from "../../Grid.js";

function parse() {
  const str = fs.readFileSync('./input_test.txt', 'utf-8');
  const x_by_y = {};
  const y_by_x = {};
  str
    .split('\n')
    .map((s) => s.trim())
    .filter((s) => !!s)
    .forEach((line, y) => {
      line.split('').forEach((c, x) => {
        if (c === '#') {
          let row = x_by_y[y];
          if (!row) {
            row = {};
            x_by_y[y] = row;
          }
          row[x] = true;
          let col = y_by_x[x];
          if (!col) {
            col = {};
            y_by_x[x] = col;
          }
          col[y] = true;
        }
      });
    })
  return {
    x_by_y,
    y_by_x,
  }
}

function puzzle1() {
  const {
    x_by_y,
    y_by_x,
  } = parse();
  for (const [y, row] of Object.entries(x_by_y)) {
    const xx = row.keys();
    for (const i = 0; i < keys.length - 1; i += 1) {

    }
    for (const x of ) {
      console.log(x, y);
    }
  }
}
function puzzle2() {
}

console.log('puzzle 1:', puzzle1()) // 3798
console.log('puzzle 2:', puzzle2()) // 6313
