import fs from 'fs';

const str = fs.readFileSync('./input.txt', 'utf-8');
const all = [];
const rows = []
str
  .split('\n')
  .map((s) => s.trim())
  .filter((s) => !!s)
  .forEach((line, y) => {
    const row = new Set();
    rows[y] = row;
    line.split('').forEach((c, x) => {
      if (c === '#') {
        row.add(x);
        all.push([x, y])
      }
    });
  })

// console.log(rows)

function puzzle1() {
  let total = 0;
  for (let y0 = 0; y0 < rows.length; y0 += 1) {
    const cols = [...rows[y0].values()].sort();
    for (let i = 0; i < cols.length - 1; i += 1) {
      const x0 = cols[i]
      for (let j = i + 1; j < cols.length; j += 1) {
        const x1 = cols[j];
        const d = x1 - x0;
        const y1 = y0 + d;
        if (rows[y1]?.has(x0) && rows[y1]?.has(x1)) {
          total += 1;
        }
      }
    }
  }
  return total;
}

/*

....#..
.......
#......
.......
......#
.......
..#....

..#....
....#..
.#....#
...#...
#....#.
..#....
....#..
 */

function puzzle2() {
  let total = puzzle1();
  // find all rotated. start with pairs where x1,y1 > x0,y0
  for (let i = 0; i < all.length; i += 1) {
    const [x0, y0] = all[i];
    for (let j = 0; j < all.length; j += 1) {
      const [x1, y1] = all[j];
      if (x1 > x0 && y1 > y0) {
        const dx = x1 - x0;
        const dy = y1 - y0;
        const x2 = x1 - dy;
        const y2 = y1 + dx;
        if (rows[y2]?.has(x2)) {
          const x3 = x2 - dx;
          const y3 = y2 - dy;
          if (rows[y3].has(x3)) {
            total += 1;
          }
        }
      }
    }
  }
  return total;
}

console.log('puzzle 1:', puzzle1()) // 402
console.log('puzzle 2:', puzzle2()) // 1929
