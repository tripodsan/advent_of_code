import fs from 'fs';

const data = fs.readFileSync('./input.txt', 'utf-8')
  .split('\n')
  .map((s)=> s.trim())
  .filter((s) => !!s);

function find(code, mod) {
  for (let k = 0; k < mod; k += 1) {
    let c = code[k];
    for (let p = k + mod; p < code.length; p += mod) {
      const o = code[p];
      if (c !== o) {
        if (c === '?') {
          c = o;
        } else if (o === '?') {
          // ignore
        } else if (o !== c) {
          return false;
        }
      }
    }
  }
  return true;
}

function solve(code) {
  for (let mod = 1; mod < code.length; mod += 1) {
    if (find(code, mod)) {
      // console.log(code, mod);
      return mod;
    }
  }
  return code.length;
}

function puzzle1() {
  return data.reduce((sum, code) => sum + solve(code), 0);
}

function puzzle2() {
  return solve(data.join(''));
}


console.log('puzzle 1:', puzzle1()) // 7931
console.log('puzzle 2:', puzzle2()) // 1591
