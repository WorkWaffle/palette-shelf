// Usage: node tests/basecmp.js old.json new.json
// Compares two baseline.js snapshots. Generator entries for styles that exist only in the new snapshot are
// reported as additions and left out; everything else must be byte-identical. Exit code 1 on any other difference.
const fs=require('fs');
const [A,B]=process.argv.slice(2).map(f=>JSON.parse(fs.readFileSync(f,'utf8')));
const keyOf=g=>typeof g[0]==='string'&&typeof g[1]==='string'&&typeof g[2]==='number'?g[0]:null;
const oldStyles=new Set(A.gens.map(keyOf).filter(Boolean));
const added=B.gens.filter(g=>keyOf(g)&&!oldStyles.has(keyOf(g)));
const B2={...B,gens:B.gens.filter(g=>!added.includes(g))};
const keys=[...new Set([...Object.keys(A),...Object.keys(B2)])];let bad=0;
for(const k of keys){const a=JSON.stringify(A[k]),b=JSON.stringify(B2[k]);if(a!==b){bad++;console.log('DIFF in',k)}}
const styles=[...new Set(added.map(keyOf))];
console.log(`added ${added.length} generator entries for ${styles.length} new styles${styles.length?': '+styles.join(', '):''}`);
console.log(bad?`${bad} section(s) differ`:'all other sections identical');process.exit(bad?1:0);
