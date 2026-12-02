import fs from 'fs';

const colors = ['-', 'o', 'y', 'g', 'b', 'v', 'r'];

const data = fs.readFileSync('./input.txt', 'utf-8')
  .trim()
  .split('')
  .map((r) => colors.indexOf(r));

function distance(program) {
  let p = 0;
  let total = 0;
  for (let i of program) {
    const d = i - p
    total += d > 0 ? d : 6 + d;
    p = i;
  }
  return total;
}

function puzzle1() {
  return distance(data)
}
function puzzle2() {
  data.sort((a,b) => b-a)
  return distance(data)
}

console.log('puzzle 1:', puzzle1()) // 3798
console.log('puzzle 2:', puzzle2()) // 6313
