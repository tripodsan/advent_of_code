import fs from 'fs';
import { Heap } from 'heap-js';
import {Grid} from "../../Grid.js";
import {vec2} from "../../vec2.js";

const DIRS = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];

const CIRCUIT = {
  //     EDGE PATH
  //     NWSE NWSE
  '-': 0b1010_0101,
  '|': 0b0101_1010,
  'F': 0b1100_0011,
  '7': 0b1001_0110,
  'J': 0b0011_1100,
  'L': 0b0110_1001,
  '#': 0b1111_0000,
  '.': 0b0000_0000,
};

const REVERSE_PATH = {
  0b0000_0101: '-',
  0b0000_1010: '|',
  0b0000_0011: 'F',
  0b0000_0110: '7',
  0b0000_1100: 'J',
  0b0000_1001: 'L',
};
const REVERSE_EDGE = {
  0b1010_0000: '-',
  0b0101_0000: '|',
  0b1100_0000: 'F',
  0b1001_0000: '7',
  0b0011_0000: 'J',
  0b0110_0000: 'L',
};

const SCORE = {
  '|': 2,
  '-': 3,
  'F': 5,
  '7': 7,
  'L': 11,
  'J': 13,
  '#': 0,
  '.': 0,
};

const BOX = {
  '|': '┃',
  '-': '━',
  'F': '┏',
  '7': '┓',
  'L': '┗',
  'J': '┛',
  '#': '#',
  '.': '.',

}

function parse() {
  const grid = new Grid(2).init(fs.readFileSync('./input_test.txt', 'utf-8'),
    (x, y, c) => ({
      c,
      m: CIRCUIT[c],
    }));
  return grid;
}

function score(grid) {
  let s = 0;
  grid.values().forEach((c) => {
    s += SCORE[c.c] * (c.v[1] + 1 + c.v[0] * 1000)
  });
  return s;
}

function solve() {
  const grid = parse();
  const [mx, my] = grid.length;
  const tasks = new Set();
  grid.values().forEach((c) => {
    if (c.c === '.') {
      tasks.add(c);
    }
  });

  grid.dump(undefined, (c) => BOX[c.c]);
  console.log('----------------')

  const spread = (cell) => {
    const mask = CIRCUIT[cell.c];
    for (let d = 0; d < 4; d += 1) {
      const d_op = (d + 2) % 4;
      const pos = vec2.add([0, 0], DIRS[d], cell.v);
      const n = grid.get(pos);
      if (!n || n.c !== '.') {
        continue;
      }
      let n_mask = 0;
      if (mask & (0b0001 << d)) {
        // cell has path in this direction, so mark the neighbor with the opposite path
        n_mask |= (0b0001 << d_op)
      }
      if (mask & (0b0001_0000 << d)) {
        // cell has edge in this direction, so mark the neighbor with the opposite edge
        n_mask |= (0b0001_0000 << d_op)
      }
      if (n_mask) {
        mark(n, n_mask)
      }
    }
  }

  // marks a cell with and edge and path mask
  const mark = (cell, mask) => {
    if (!cell || cell.c !== '.') {
      // already known
      return;
    }
    // mask edges and paths
    cell.m |= mask;
    // check if defined (either 2 edges or 2 paths are known)
    let rp = REVERSE_PATH[cell.m & 0x0f]
    let re = REVERSE_EDGE[cell.m & 0xf0]
    const r = rp ?? re;
    if (rp && re && rp !== re) {
      throw new Error(`unexpected ${rp} != ${re} at ${cell.v}`);
    }
    if (r) {
      // determined... mask neighbours
      cell.c = r;
      tasks.delete(cell)
      spread(cell);
    }
  }

  // mark borders (edges)
  for (let x = 0; x < mx; x += 1) {
    mark(grid.get([x,      0]), 0b1000_0000); // mark top edge of border tiles
    mark(grid.get([x, my - 1]), 0b0010_0000); // bottom
  }
  for (let y = 0; y < my; y += 1) {
    mark(grid.get([0,      y]), 0b0100_0000); // mark left edge
    mark(grid.get([mx - 1, y]), 0b0001_0000); // right edge
  }

  // process existing
  grid.values().forEach((c) => {
    spread(c);
  });

  grid.dump(undefined, (c) => BOX[c.c]);
  console.log('puzzle 1:', score(grid))
  // ----------------------------------------------------------------------------------------------------------------

  console.log('puzzle 2:', score(grid))
}

solve();
// puzzle 1: 7968773085
