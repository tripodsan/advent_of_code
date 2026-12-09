import chalk from 'chalk';

// example
// const seed = 'abcde';
// const pwdStart = 60;
// const pwdLength = 8;

const SHIFT = 100_000_000_000_000;

// pwbtjcvn
const colors = {
  p: chalk.rgb(255, 0, 0),
  w: chalk.rgb(255, 191, 0),
  b: chalk.rgb(128, 255, 0),
  t: chalk.rgb(0, 255, 64),
  j: chalk.rgb(0, 255, 255),
  c: chalk.rgb(0, 64, 255),
  v: chalk.rgb(128, 0, 255),
  n: chalk.rgb(255, 0, 191),
}

function colorize(c) {
  return colors[c](c);
}

function num_iter(s0, len) {
  return -0.5 + Math.sqrt(0.25 + 2*(len - s0));
}

function solve(seed, start, length) {
  const max = start + length;
  let str = seed.split('');
  let n = 0;
  while (str.length < max) {
    for (let i = 2*n; i >= n; i -= 1) {
      str.push(str[i]);
    }
    n += 1;
    // const len = seed.length + (n * (n + 1)) / 2.0;
    // const x = -0.5 + Math.sqrt(0.25 - 2*(seed.length - str.length))
    // console.log(str.length, len, x);
    // const pos = str.length - 200;
    // console.log(String(pos).padStart(6), str.slice(pos).map(colorize).join(''));
  }
  return str.slice(start -1, max - 1).join('');
}

function backtrack(pos, len) {
  console.log('backtrack', pos, len);
  while (pos > 0) {

  }
  return 0;
}

function solve2(seed, start, length) {
  const ret = [];
  const len = seed.length;
  for (let i = 0; i < length; i+= 1) {
    const p = backtrack(start + i, len);
    ret.push(seed.at(p));
  }
  return ret.join('');
}


console.log('puzzle 1:', solve('pwbtjcvn', 1344, 16)); // tpnvcjwbjtbvcjtp
console.log('puzzle 1:', solve2('pwbtjcvn', 1344 + SHIFT, 16)); // tpnvcjwbjtbvcjtp
// console.log('puzzle 2:', puzzle2()) // [ 42, 57 ]
console.log(num_iter(8, SHIFT + 16))

/*
*

pwbtjcvn

pwbtjcvn p
^
pwbtjcvn p bw
 ^^
pwbtjcvn p bw jtb
  ^^^
pwbtjcvn p bw vcjt
   ^^^^
pwbtjcvn p bw vcjt pnvcj
    ^^^^ ^
pwbtjcvn p bw vcjt pnvcj wbpnvc
     ^^^ ^ ^^
pwbtjcvn p bw vcjt pnvcj wbpnvc vcbwpnv
      ^^ ^ ^^ ^^
pwbtjcvn p bw vcjt pnvcj wbpnvc vcbwpnv tjcvwbp
       ^ ^ ^^ ^^^^
pwbtjcvn p bw vcjt pnvcj wbpnvc vcbwpnv tjcvwbp nptjcvwbp
         ^ ^^ ^^^^ ^^
 */
