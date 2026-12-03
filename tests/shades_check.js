// Usage: python3 tests/shades_ref.py <hex...> > ref.json && node tests/shades_check.js palette-shelf.html ref.json
// Compares twShades (Tailwind shade scale) with tests/shades_ref.py, an independent Python port of delphitools-cli shades.rs.
const fs=require('fs');const html=fs.readFileSync(process.argv[2],'utf8');let js=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));js=js.replace(/render\(\);paintThemeBtn\(\);[\s\S]*$/,'');
global.localStorage={getItem:()=>null,setItem(){}};global.document={addEventListener(){},getElementById:()=>null,documentElement:{dataset:{}},querySelectorAll:()=>[],querySelector:()=>null,createElement:()=>({})};global.window={};global.navigator={};global.matchMedia=()=>({matches:false,addEventListener(){}});
eval(js+';globalThis.TW=twShades');const ref=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));let bad=0,n=0,off1=0;
for(const [k,v] of Object.entries(ref)){const[c,m]=k.split('|'),got=TW(c,m);got.forEach((h,i)=>{n++;if(h!==v[i]){const d=Math.max(...[1,3,5].map(j=>Math.abs(parseInt(h.slice(j,j+2),16)-parseInt(v[i].slice(j,j+2),16))));if(d>1){bad++;console.log(k,i,h,v[i])}else off1++}})}
console.log(`${n} shades compared: ${n-bad-off1} exact, ${off1} off by one 8-bit step (float rounding), ${bad} different`);
