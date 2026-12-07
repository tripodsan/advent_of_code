import fs from 'fs';
import {vec2} from '../../vec2.js';

/*
X is at 123,456
Y is -2,+8 from X
Z is between X and Y

 */
const locs = new Map();
// check for duplicate ops:
const ops = new Map();

function ops_key(op) {
  return [op.op, op.l0, op.l1, op.v].filter(Boolean).join(':');
}

const ori_graph = [
  'digraph G {',
  'X [style=filled, fillcolor=yellow, color=red, penwidth=3]',
  // 'SHOVEL [style=filled, fillcolor=yellow, color=red, penwidth=3]',
  'layout=twopi',
  'root=X',
  'ranksep=1.5',
];

function add_rev(loc, op) {
  let key = ops_key(op);
  let rev = ops.get(key);
  if (!rev) {
    rev = {
      key,
      locs: [],
    }
    ops.set(key, rev);
  }
  rev.locs.push(loc);
}

function add_op(id, op) {
  let loc = locs.get(id);
  if (!loc) {
    loc = {
      id,
      ops: [],
    }
    locs.set(id, loc)
  }
  if (op.op !== 'set') {
    loc.ops.push(op);
    add_rev(loc, op);
  }
}

fs.readFileSync('./input.txt', 'utf-8')
  .split('\n')
  .map((s)=> s.trim())
  .filter((s) => !!s)
  .forEach((s) => {
    const [id,,cmd, ...rest] = s.split(/[ ,]+/);
    if (cmd === 'at') {
      const pos = [parseInt(rest[0], 10), parseInt(rest[1], 10)];
      add_op(id, {
        op: 'set',
        v: pos,
      });
      locs.get(id).pos = pos;
    } else if (cmd === 'between') {
      const locs = [rest[0], rest[2]].sort((a,b) => a.localeCompare(b));
      ori_graph.push(`  ${id} -> ${locs[0]} [label="bet"]`)
      ori_graph.push(`  ${id} -> ${locs[1]} [label="bet"]`)
      // a = (b + c) / 2
      add_op(id, {
        op: 'bet',
        l0: locs[0],
        l1: locs[1],
      });
      // b = 2*a - c
      add_op(locs[0], {
        op: 'ext',
        l0: id,
        l1: locs[1],
      });
      // c = 2*a - b
      add_op(locs[1], {
        op: 'ext',
        l0: id,
        l1: locs[0],
      });
    } else {
      const x = parseInt(cmd, 10);
      const y = parseInt(rest[0], 10);
      ori_graph.push(`  ${id} -> ${rest[2]} [label="add ${x},${y}"]`);
      ori_graph.push(`  ${rest[2]} -> ${id} [label="add ${-x},${-y}"]`);
      add_op(id, {
        op: 'add',
        l0: rest[2],
        v: [x, y],
      });
      // inverse
      add_op(rest[2], {
        op: 'add',
        l0: id,
        v: [-x, -y],
      });
    }
  });

ori_graph.push('}');
fs.writeFileSync('graph_ori.dot', ori_graph.join('\n'))


function clean_ops(loc) {
  const lops = new Map();
  for (const op of loc.ops) {
    lops.set(ops_key(op), op);
  }
  loc.ops = [...lops.values()];
}


function collapse() {
  // collapse duplicates
  let modified = false;
  ops.values().forEach((rev) => {
    if (rev.locs.length === 2) {
      modified = true;
      let [l0, l1] = rev.locs;
      if (l1.id === 'X') {
        [l1, l0] = rev.locs;
      }
      const id0 = l0.id;
      const id1 = l1.id;
      console.log('merging', l0.id, l1.id)
      for (const op of l1.ops) {
        const o1key = ops_key(op);
        if (!l0.ops.find((o) => ops_key(o) === o1key)) {
          l0.ops.push(op)
        }
      }
      if (l1.pos) {
        l0.pos = l1.pos;
      }
      l1.id = id0;
      locs.delete(id1);
      locs.values().forEach((loc) => {
        loc.ops.values().forEach((op) => {
          if (op.l0 === id1) op.l0 = id0;
          if (op.l1 === id1) op.l1 = id0;
        });
        clean_ops(loc);
      });
      ops.values().forEach((rev) => {
        if (rev.locs[0] === l1) {
          rev.locs[0] = l0;
        }
        if (rev.locs[1] === l1) {
          rev.locs[1] = l0;
        }
      })
      // console.log('merged', l0)
    }
  })
  // recalc
  ops.clear();
  locs.values().forEach((loc) => {
    loc.ops.values().forEach((op) => {
      if (op.op !== 'set') {
        add_rev(loc, op);
      }
    });
  });

  return modified;
}

console.log('collaps................')
collapse();
console.log('collaps................')
collapse();

function resolve(id, path = new Set()) {
  const loc = locs.get(id);
  if (!loc) {
    throw Error(`${id} missing`);
  }
  if (loc.pos) {
    // already set
    return loc;
  }
  if (path.has(id)) {
    // resolving...
    // console.log(`${id} <--- rej`);
    return null;
  }
  // console.log(id, loc)
  path.add(id);
  for (const op of loc.ops) {
    if (op.op === 'add') {
      const l0 = resolve(op.l0, path);
      if (!l0) {
        continue;
      }
      loc.pos = vec2.add([0, 0], l0.pos, op.v);
      console.log(`${id} -> ${op.l0} + ${op.v} -> ${loc.pos}`)
      path.delete(id);
      return loc;
    }
    if (op.op === 'sub') {
      const l0 = resolve(op.l0, path);
      if (!l0) {
        continue;
      }
      loc.pos = vec2.sub([0, 0], l0.pos, op.v);
      console.log(`${id} -> ${op.l0} + ${op.v} -> ${loc.pos}`)
      path.delete(id);
      return loc;
    }
    if (op.op === 'bet') {
      const l0 = resolve(op.l0, path);
      const l1 = resolve(op.l1, path);
      if (!l0 || !l1) {
        continue;
      }
      loc.pos = vec2.add([0, 0], l0.pos, l1.pos);
      vec2.scale(loc.pos, loc.pos, 0.5);
      console.log(`${id} -> (${op.l0} + ${op.l1})/2 -> ${loc.pos}`)
      path.delete(id);
      return loc;
    }
    if (op.op === 'ext') {
      const l0 = resolve(op.l0, path);
      const l1 = resolve(op.l1, path);
      if (!l0 || !l1) {
        continue;
      }
      // a = 2*l0 - l1
      loc.pos = vec2.scale([0, 0], l0.pos, 2);
      vec2.sub(loc.pos, loc.pos, l1.pos);
      console.log(`${id} -> 2*${l0.pos} - ${l1.pos})/2 -> ${loc.pos}`)
      path.delete(id);
      return loc;
    }
    console.error(loc)
    throw Error('unexpected op: ' + loc)
  }
  // path.delete(id);
  return null;
}

function puzzle1() {
  const s = resolve('SHOVEL');
  return s.pos;
}

function print_num_resolved() {
  const resolved = [...locs.values().filter((l) => !!l.pos)].length;
  const total = locs.size;
  console.log(`${resolved} / ${total}`);
}

function write_dot() {
  /*
  digraph G {
  A -> B [label="calls"]
  B -> C [label="returns"]
  A -> C [label="uses"]
}
   */
  const lines = [
    'digraph G {',
    'X [style=filled, fillcolor=yellow, color=red, penwidth=3]',
    'TBPWM [color=blue, penwidth=3]',
    // 'SHOVEL [style=filled, fillcolor=yellow, color=red, penwidth=3]',
    'layout=twopi',
    'root=X',
    'ranksep=1.5',
  ];
  locs.values().forEach((loc) => {
    for (const op of loc.ops) {
      if (op.op === 'add') {
        lines.push(`  ${loc.id} -> ${op.l0} [label="${op.op} ${op.v}"]`);
      }
      if (op.op === 'bet' || op.op === 'ext1') {
        const i = loc.ops.indexOf(op);
        lines.push(`  ${loc.id} -> ${op.l0} [label="${op.op}${i}"]`);
        lines.push(`  ${loc.id} -> ${op.l1} [label="${op.op}${i}"]`);
      }
      if (loc.pos) {
        lines.push(`${loc.id} [color=green, penwidth=3]`)
      }
    }
  });

  lines.push('}');
  fs.writeFileSync('graph.dot', lines.join('\n'))
}

function remove_subtree(id) {
  console.log('removing', id)
  locs.delete(id);
  locs.values().forEach((loc) => {
    for (let i = 0; i< loc.ops.length; i+= 1) {
      const op = loc.ops[i];
      if (op.l0 === id || op.l1 === id) {
        loc.ops.splice(i, 1);
        i -= 1;
      }
    }
  });
  // find partitions
  const partitions = new Map();
  let p = 0;
  const traverse = (id) => {
    if (partitions.has(id)) {
      return;
    }
    partitions.set(id, p);
    const loc = locs.get(id);
    if (loc) {
      for (const op of loc.ops) {
        traverse(op.l0);
        traverse(op.l1);
      }
    }
  }
  for (const id of locs.keys()) {
    if (!partitions.has(id)) {
      traverse(id);
      p += 1;
    }
  }
  const px = partitions.get('X');
  console.log(p, 'partitions. x=', px)
  for (const [id, nr] of partitions.entries()) {
    if (nr !== px) {
      console.log(' pruning', id)
      locs.delete(id);
    }
  }
}

function detect_quads() {
  locs.values().forEach((loc) => {
    const bo = loc.ops.find((o) => o.op === 'bet');
    if (bo) {
      const l0 = locs.get(bo.l0);
      const l1 = locs.get(bo.l1);
      if (l0 && l1) {
        const o0 = l0.ops.find((o) => o.op === 'add');
        const o1 = l1.ops.find((o) => o.op === 'add');
        if (o0 && o1 && vec2.equals(o0.v, o1.v)) {
          const ll0 = locs.get(o0.l0);
          const ll1 = locs.get(o1.l0);
          const t0 = ll0.ops.find((o) => o.op === 'ext');// && o.l1 === l0.id);
          const t1 = ll1.ops.find((o) => o.op === 'ext');// && o.l1 === l1.id);
          const oid = t0.l0;
          console.log('quad:', loc.id, l0.id, l1.id, ll0.id, ll1.id, t0.l0, t1.l0, oid);
          add_op(loc.id,{
            op: 'add',
            v: o0.v,
            l0: oid,
          })
          add_op(oid,{
            op: 'add',
            v: [-o0.v[0], -o0.v[1]],
            l0: loc.id,
          })
          clean_ops(loc);
          clean_ops(locs.get(oid));
        }
      }
    }
  })
}

function resolve_all() {
  locs.keys().forEach((id) => resolve(id));
}

function puzzle2() {
  print_num_resolved();
  remove_subtree('SHOVEL')
  print_num_resolved();
  // console.log(resolve('DSWJV'));
  // print_num_resolved();
  detect_quads();
  remove_subtree('VRTKCV')
  resolve_all();
  print_num_resolved();
  // remove_subtree('GSHP')
  // remove_subtree('NSSQ')
  // remove_subtree('SPFNG')
  // remove_subtree('RJ')
  // remove_subtree('MDT')
  // remove_subtree('PCS')
  // remove_subtree('MDNGBJ')
  // remove_subtree('CB')
  print_num_resolved();
  // solve();
  // print_num_resolved();
  // solve();
  // print_num_resolved();
  // solve();
  // print_num_resolved();
  // solve();
  // print_num_resolved();
  // solve();
  // print_num_resolved();

  write_dot();

  // locs.values().filter((l) => !l.pos).forEach((l) => {
  //   console.log(l);
  // })
  const s = resolve('X');
  print_num_resolved();
  return s.pos;
}


console.log('puzzle 1:', puzzle1()) //  10353, 11370
console.log('puzzle 2:', puzzle2()) // [ 42, 57 ]
