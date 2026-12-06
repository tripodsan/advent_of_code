import fs from 'fs';
import {vec2} from '../../vec2.js';

// 695-387,1005,1000
const lights = new Map();
const data = fs.readFileSync('./input.txt', 'utf-8')
  .split('\n')
  .map((s)=> s.trim())
  .filter((s) => !!s)
  .map((s) => {
    const [id, ...links] = s.split(/[-,]/).map((d) => parseInt(d, 10));
    const light = {
      id,
      links: new Set([...links]),
      pos: [-1, -1],
    };
    lights.set(id, light);
    return light;
  });


// connect all lights
for (const l of data) {
  for (const s of l.links) {
    let o = lights.get(s);
    if (!o) {
      o = {
        id: s,
        links: new Set(),
        pos: [-1, -1],
      }
      lights.set(s, o);
      data.push(o);
    }
    o.links.add(l.id)
  }
}

console.log(data);

function num_unvisited(light) {
  let n = 0;
  for (const id of light.links.values()) {
    if (!lights.get(id).v) {
      n += 1;
    }
  }
  return n;
}

// calculate the coordinates
let id = data.find((l) => l.links.size === 2).id;
let cur = lights.get(id);
let y = 0;
let x= 0;

let next = lights.get([...cur.links.values()][0]);
let down = lights.get([...cur.links.values()][1]);
while (cur) {
  x= 0;
  while (cur) {
    cur.pos = [x, y];
    cur.v = true;
    console.log(`---> ${cur.id}: ${x},${y}`);
    if (x === 0) {
      // next already calculated
      next.e = true;
    } else {
      if (cur.links.size === 2 && x > 0) {
        // top right corner
        for (const n of cur.links.values()) {
          const l = lights.get(n);
          l.e = true;
        }
        next = null;
      } else {
        // console.log(data);
        id = -1;
        if (y === 0) {
          // first row is special
          for (const n of cur.links.values()) {
            const l = lights.get(n);
            if (!l.v) {
              if (l.links.size < 4) {
                id = l.id;
              }
              l.e = true;
            }
          }
        } else {
          for (const n of cur.links.values()) {
            const l = lights.get(n);
            if (!l.v) {
              if (l.e) {
                id = l.id;
              } else {
                l.e = true;
              }
            }
          }
        }
        // console.log(`${cur.id} => next ${id}`)
        next = lights.get(id);
      }
    }
    cur = next;
    x += 1;
  }
  // console.log(data);

  cur = down;
  if (cur) {
    const pair = [...cur.links].map((i) => lights.get(i)).filter((l) => !l.v);
    // console.log(`---> ${cur.id}: pair: `, pair)
    // next is the one that link to a visited one
    next = pair[0];
    if (next?.e) {
      down = pair[1];
    } else {
      down = next;
      next = pair[1];
    }
  }
  // console.log(`---> down: ${down?.id}, next: ${next?.id}`)
  y += 1;
}


// console.log(data);
// console.log(x, y);


function puzzle1() {
  const cx = Math.trunc(x / 2);
  const cy = Math.trunc(y / 2);
  return data.find((l) => l.pos[0] === cx && l.pos[1] === cy).id;
}

function tx(v, a, b) {
  const vp = vec2.matrixMult([0,0], a, v);
  return vec2.add(vp, vp, b);
}

function puzzle2() {
  /*
  The light with ID 1 goes at coordinates 47,30.
  The light with ID 2 goes at coordinates 29,59.
  The light with ID 3 goes at coordinates 56,35.
   */
  const c1 = [47, 30];
  const c2 = [29, 59];
  const c3 = [56, 35];

  const a = [[1, 0], [-0, 1]]
  const b = [0, 0];

  const l1 = lights.get(1).pos;
  const l2 = lights.get(2).pos;
  const l3 = lights.get(3).pos;
  const l2026 = lights.get(2026).pos;
  console.log(1, l1);
  console.log(2, l2);
  console.log(2026, l2026);

  const d1 = vec2.sub([0, 0], c1, l1);
  const m1 = vec2.add([0, 0], l2, d1);
  const m2 = vec2.add([0, 0], l3, d1);
  console.log(l1, '->', c1)
  console.log(l2, '->', m1)
  console.log(l3, '->', m2)
  // console.log(l1, tx(l1, a, b))
  return vec2.add([0, 0], l2026, d1);
}


console.log('puzzle 1:', puzzle1()) // 1655
console.log('puzzle 2:', puzzle2()) // 38828852

// const code = Number.parseInt(process.argv[2], 10)
// console.log(code, `->`, data[0](code));
