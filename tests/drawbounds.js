// Usage: node tests/drawbounds.js palette-shelf.html [N]
// For every draw style (ported from delphitools-cli palette.rs), N seeded shuffles with default settings. Every colour must
// fit one of the style's ranges: L inside the range, C not above the range, hue inside the range (when C is high enough to
// have a hue), and C below the range only when sRGB cannot hold that chroma (Shelf lowers chroma to fit, keeping L and hue).
const fs=require('fs');const html=fs.readFileSync(process.argv[2],'utf8');let js=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));js=js.replace(/render\(\);paintThemeBtn\(\);[\s\S]*$/,'');
global.localStorage={getItem:()=>null,setItem(){}};global.document={addEventListener(){},getElementById:()=>null,documentElement:{dataset:{}},querySelectorAll:()=>[],querySelector:()=>null,createElement:()=>({})};global.window={};global.navigator={};global.matchMedia=()=>({matches:false,addEventListener(){}});
eval(js+`;globalThis.API={oklch,safe,genRandom,ui,PRESETS}`);
const {oklch:LCH,safe:SAFE,genRandom:GEN,ui:UI,PRESETS:PR}=API,N=+process.argv[3]||1000,tolL=.006,tolC=.006;
// 8-bit hex rounding moves a and b by up to about .003, so the hue of a low-chroma colour can move several degrees
const tolH=C=>1+.003/C*180/Math.PI;
const past=(h0,h)=>((h-h0)%360+360)%360;
let fail=0;const rows=[];
for(const [k,p] of Object.entries(PR)){if(!p.draw)continue;
  const E=p.draw.map(([w,h0,h1,l0,l1,c0,c1,label,n])=>({w,h0,span:h1>=h0?h1-h0:h1+360-h0,l0,l1,c0,c1,label}));
  let n=0,bad=0,gamut=0;const hits=E.map(()=>0),Ls=[],Cs=[];
  for(let s=1;s<=N;s++){const r=GEN({...UI.rand,preset:k,neutral:true,seed:s*104729+7});
    for(const c of r.flatMap(g=>g.colors)){n++;const o=LCH(c);Ls.push(o.L);Cs.push(o.C);
      const fits=E.map((e,i)=>{if(o.L<e.l0-tolL||o.L>e.l1+tolL||o.C>e.c1+tolC)return 0;
        if(o.C>=.02){const d=past(e.h0,o.H);if(!(d<=e.span+tolH(o.C)||d>=360-tolH(o.C)))return 0}
        // below the range only at the gamut edge (near-blacks get more room: one 8-bit step is a large chroma step there): the most chroma sRGB holds at this L and hue is no more than this colour has
        if(o.C<e.c0-tolC){const room=LCH(SAFE(o.L,e.c0,o.H)).C;return o.C>=room-tolC-(o.L<.2?.008:0)?2:0}return 1}),i=fits.findIndex(Boolean);
      if(i<0){bad++;if(bad<=3)console.log('OUT',k,c,o.L.toFixed(3),o.C.toFixed(3),o.H.toFixed(1))}else{hits[i]++;if(fits[i]===2)gamut++}}}
  fail+=bad;const q=a=>{a.sort((x,y)=>x-y);return a[0].toFixed(3)+'–'+a[a.length-1].toFixed(3)};
  rows.push({style:k,colours:n,outside:bad,gamutLimited:gamut,L:q(Ls),C:q(Cs),share:hits.map(h=>Math.round(h/n*100)).join('/')+'%',weights:E.map(e=>Math.round(e.w/E.reduce((s,x)=>s+x.w,0)*100)).join('/')+'%'})}
console.table(rows);console.log(fail?`FAIL: ${fail} colours outside their style's bounds`:'PASS: every colour inside its style bounds');process.exit(fail?1:0);
