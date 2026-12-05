import fs from 'fs';

// [9] [*9] [/2] [1->9] [oct] [bksp]
const data = fs.readFileSync('./input.txt', 'utf-8')
  .split(/\[([^\]]+)\]/)
  .map((s)=> s.trim())
  .filter((s) => !!s)
  .map((s) => {
    if (s === 'bksp') {
      return (code) => Math.trunc(code / 10);
    } else if (s === 'oct') {
      return (code) => Number.parseInt(code.toString(8), 10);
    } else if (s[0] === '*') {
      return (code) => code * Number.parseInt(s.substring(1), 10);
    } else if (s[0] === '/') {
      return (code) => Math.trunc(code / Number.parseInt(s.substring(1), 10));
    } else if (s[1] === '-' && s[2] === '>') {
      return (code) => Number.parseInt(String(code).replaceAll(s[0], s[3]), 10);
    } else {
      return (code) => (code * 10) + Number.parseInt(s, 10)
    }
  });

function puzzle1() {
  const codes = new Set();
  for (let i = 0; i<data.length; i += 1) {
    const code1 = data[i](0);
    codes.add(code1);
    for (let j = 0; j<data.length; j += 1) {
      const code2 = data[j](code1);
      codes.add(code2);
      for (let k = 0; k<data.length; k += 1) {
        codes.add(data[k](code2));
      }
    }
  }
  // console.log(codes)
  return [...codes.values()].reduce((v, s) => s + v, 0);
}

function visit(visited, code) {
  for (let i = 0; i < data.length; i += 1) {
    const next = data[i](code);
    if (next <= 9999 && !visited.has(next)) {
      visited.add(next);
      visit(visited, next);
    }
  }
}

function puzzle2() {
  const codes = new Set();
  visit(codes, 0);
  return [...codes.values()].reduce((v, s) => s + v, 0);
}


console.log('puzzle 1:', puzzle1()) // 24972
console.log('puzzle 2:', puzzle2()) // 38828852

// const code = Number.parseInt(process.argv[2], 10)
// console.log(code, `->`, data[0](code));
