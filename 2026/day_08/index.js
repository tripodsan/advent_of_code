import chalk from 'chalk';

// example
// const seed = 'abcde';
// const pwdStart = 60;
// const pwdLength = 8;

const shift = 100000000000000n;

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

function solve(seed, start, length) {
  const max = start + length;
  let str = seed.split('');
  let n = 0;
  while (str.length < max) {
    for (let i = 2*n; i >= n; i -= 1) {
      str.push(str[i]);
    }
    n += 1;
    const pos = str.length - 200;
    console.log(String(pos).padStart(6), str.slice(pos).map(colorize).join(''));
  }
  // for (const c of seed) {
  //   let i = -1;
  //   let out = `${c}: `;
  //   do {
  //     i = str.indexOf(c, i + 1);
  //     out += String(i).padStart(4, ' ');
  //   } while (i >= 0 && i < 150);
  //   console.log(out);
  // }
  return str.slice(start -1, max - 1).join('');
}


console.log('puzzle 1:', solve('pwbtjcvn', 1344000, 16)); // tpnvcjwbjtbvcjtp
// console.log('puzzle 2:', puzzle2()) // [ 42, 57 ]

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
