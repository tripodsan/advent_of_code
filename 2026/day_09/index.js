import fs from 'fs';
import chalk from 'chalk';
import {Grid} from "../../Grid.js";
import {vec2} from "../../vec2.js";

function waitForKey() {
  return new Promise((resolve) => {
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.once('data', (data) => {
      process.stdin.setRawMode(false);
      process.stdin.pause();
      resolve(data.toString());
    });
  });
}

const DIRS = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];

const PATHS = {
  '-': [0, 2],
  '|': [1, 3],
  'F': [0, 1],
  '7': [1, 2],
  'J': [2, 3],
  'L': [3, 0],
  '#': [],
  '.': [],
}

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

const CONT = [
  ['-', '7', 'J'], // ->
  ['|', 'L', 'J'], // v
  ['-', 'L', 'F'], // <-
  ['|', '7', 'F'], // ^
]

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
const R_BOX = {
  '┃': '|',
  '━': '-',
  '┏': 'F',
  '┓': '7',
  '┗': 'L',
  '┛': 'J',
  '#': '#',
  '.': '.',
}

function parse() {
  const grid = new Grid(2).init(fs.readFileSync('./input_fixed.txt', 'utf-8'),
    (x, y, c) => ({
      c: R_BOX[c] || c,
      m: CIRCUIT[R_BOX[c] || c],
    }));
  return grid;
}

function score(grid) {
  return grid
    .values()
    .reduce((sum, c) => sum + SCORE[c.c] * (c.v[1] + 1 + c.v[0] * 1000), 0);
}

function can_connect(grid, next, dir) {
  const mask = CIRCUIT[next.c];
  const d_op = (dir + 2) % 4;
  if (mask & (0b0001 << d_op)) {
    // ok
    const [e0, e1] = PATHS[next.c];
    return e0 === d_op ? e1 : e0;
  }
  return -1;
}

function get_exit(c, d_op) {
  const [e0, e1] = PATHS[c];
  return e0 === d_op ? e1 : e0;
}

async function complete(grid) {
  // assume that the 2 top left cells are known and connected.
  // virtually disconnect them and compute the "longest" path between them that has the
  // exact length of all non-obstructed tiles.
  const path_length = grid
    .values()
    .reduce((sum, c) => sum + (c.c === '#' ? 0 : 1), 0);

  const start = grid.get([0, 0]);

  // set of all visited cells that are a `.` in the grid. those are cleared if a trace fails
  const visited = new Map();

  const is_valid = (c, pos, dir) => {
    // check if exit is unknown or path
    const d_op = (dir + 2) % 4;
    const d_exit = get_exit(c, d_op);
    // console.log('validating', c, pos, dir, d_exit);
    const pp = grid.get(vec2.add([0, 0], pos, DIRS[d_exit]));
    if (!pp) {
      // console.log('reject oob');
      return false;
    }
    const cp = visited.get(pp) || pp.c;
    if (CIRCUIT[cp] & (0b0001_0000 << ((d_exit + 2) % 4))) {
      // the exit loads into an edge so would be invalid
      // console.log('reject lead edge', c, cp, pos)
      return false;
    }
    for (let d = 0; d < 4; d += 1) {
      if (d === d_exit || d === d_op) {
        // incoming direction and exits are already checked
        continue;
      }
      const o = grid.get(vec2.add([0, 0], pos, DIRS[d]));
      if (o) {
        const cp = visited.get(o) || o.c;
        if (CIRCUIT[cp] & (0b0001 << ((d + 2) % 4))) {
          // the next one has a path, so would be invalid
          // console.log('reject', c, cp, pos, d, dir, d_exit)
          return false;
        }
      }
    }
    // console.log('accept', c. pos, dir);
    return true;
  }

  const traces = [{
    len: 0,
    cell: start, // start of the trace
    cx: [start.c], // possible connections
    dir: 3, // the 'enter' direction of the trace
  }];
  let num_iter = 0;
  let stepped = false;
  let brk = 14000;
  while (traces.length) {
    num_iter += 1;
    let trace = traces.at(-1);
    let c = trace.cx.pop();
    if (!c) {
      visited.delete(trace.cell);
      traces.pop();
      continue;
    }
    visited.set(trace.cell, c);
    let pos = trace.cell.v;
    let dir = trace.dir;
    let len = trace.len;
    // console.log('trace', pos, dir, BOX[c], trace.cx)
    do {
      // console.log(len, pos, BOX[c], dir);
      // const cur = grid.get(cur);
      // grid.dump(pos, (c) => BOX[visited.get(c) || c.c]);
      if (stepped) {
        const key = await waitForKey();
        if (key === '\u0003') process.exit(130); // Ctrl+C
        if (key === 'r') {
          stepped = false;
          brk += 50;
        }
      }
      if (len === brk || stepped) {
        const cr = grid.get(pos);
        grid.dump(undefined, (c) => {
          const v = visited.get(c);
          const b = BOX[v || c.c];
          if (c === cr) {
            if (v) {
              return chalk.bgGreenBright(b)
            } else {
              return chalk.bgYellowBright(b)
            }
          } else {
            if (v) {
              return chalk.blue(b);
            } else {
              return chalk.grey(b);
            }
          }
        });
        stepped = true;
      }

      if (len % 1000 === 0) {
        console.log(len, path_length, num_iter, visited.size);
      }

      dir = get_exit(c, (dir + 2) % 4);
      pos = vec2.add([0, 0], pos, DIRS[dir]);
      len += 1;
      const next = grid.get(pos);
      if (next === start) {
        if (len === path_length) {
          console.log('win')
          traces.length = 0;
        }
        break;
      }
      if (!next || visited.has(next)) {
        // console.log('collision');
        break;
      }

      c = next.c;
      if (c === '.') {
        // find possible next ones
        const cx = CONT[dir].filter((cp) => is_valid(cp, pos, dir));
        if (cx.length) {
          traces.push({
            cell: next,
            dir,
            len,
            cx,
          })
        }
        break;
      }

      // check if can connect
      const d_op = (dir + 2) % 4;
      const mask = CIRCUIT[c];
      if ((mask & (0b0001 << d_op)) === 0) {
        // console.log('no match');
        break;
      }
    } while (true);
  }
  // mark all visited
  for (const [cell, c] of visited.entries()) {
    cell.c = c;
  }
  console.log('num iterations:', num_iter);
}

async function solve() {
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

    // grid.dump(undefined, (c) => BOX[c.c]);
  // const lines = [];
  // grid.dump(undefined, (c) => BOX[c.c], (c) => lines.push(c));
  // fs.writeFileSync('input_fixed.txt', lines.join('\n'));
  console.log('puzzle 1:', score(grid))

  await complete(grid);
  grid.dump(undefined, (c) => BOX[c.c]);

  console.log('puzzle 2:', score(grid))
}

await solve();
// puzzle 1: 7968773085
