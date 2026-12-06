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
// links to objects
for (const l of data) {
  l.links = [...l.links.values()].map((id) => lights.get(id))
}

// console.log(data);

// calculate the coordinates
let cur = data.find((l) => l.links.length === 2); // first corner we find
let y = 0;
let x= 0;

let [next, down] = cur.links;
while (cur) {
  x= 0;
  while (cur) {
    cur.pos = [x, y];
    cur.v = true;
    // console.log(`---> ${cur.id}: ${x},${y}`);
    if (next) {
      // next already calculated
      next.e = true;
    } else {
      if (cur.links.length === 2 && x > 0) {
        // top right corner
        for (const l of cur.links) {
          l.e = true; // mark edges
        }
      } else {
        // console.log(data);
        if (y === 0) {
          // first row is special
          for (const l of cur.links) {
            if (!l.v) {
              if (l.links.length < 4) {
                next = l;
              }
              l.e = true;
            }
          }
        } else {
          for (const l of cur.links) {
            if (!l.v) {
              if (l.e) {
                next = l;
              } else {
                l.e = true;
              }
            }
          }
        }
      }
    }
    cur = next;
    next = null;
    x += 1;
  }
  // console.log(data);

  cur = down;
  if (cur) {
    const pair = cur.links.filter((l) => !l.v);
    // next is the one that was marked as edge before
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
console.log('puzzle 2:', puzzle2()) // [ 42, 57 ]
