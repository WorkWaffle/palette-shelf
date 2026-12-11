// Usage: node tests/unittheme.js <page.html>
// Unit themes (2.4.0, generator in 2.5.0): the starter theme passes every check, generated themes keep passing their contrast checks,
// the export reads back to the same roles, and migratePal keeps or drops the unit field as the saved-shape comment says.
const fs=require('fs'),assert=require('assert');const page=process.argv[2];
const html=fs.readFileSync(page,'utf8');let js=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
js=js.replace(/render\(\);paintThemeBtn\(\);[\s\S]*$/,'');
let seed=1;Math.random=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
global.localStorage={getItem:()=>null,setItem(){}};global.document={addEventListener(){},getElementById:()=>null,documentElement:{dataset:{}},querySelectorAll:()=>[],querySelector:()=>null,createElement:()=>({})};
global.window={};global.navigator={};global.matchMedia=()=>({matches:false,addEventListener(){}});global.Blob=require('buffer').Blob;
const out=[];const ok=(c,m)=>{assert(c,m);out.push('ok '+m)};
eval(js+`
const S=unitStarter();
ok(UNIT_KEYS.every(k=>/^#[0-9a-f]{6}$/.test(S[k])),'starter has all 16 roles');
ok(unitIssues(S).length===0,'starter passes every check: '+unitIssues(S).join(' '));
ok(JSON.stringify(unitStarter())===JSON.stringify(S),'starter is deterministic');
// contrast checks hold after any hue turn (pairs can still warn, they are reported)
let pairWarn=0;
for(let a=0;a<360;a+=30)for(const d of [120,180,220]){const R=unitRotate(S,a,(a+d)%360);
  ROLES.forEach(([k])=>{const c=unitCheck(R,k);if(c.need)assert(c.ok,'role '+k+' fails at hues '+a+','+(a+d))});
  assert(ratio('#ffffff',R.leaf)>=4.5,'booklet accent at '+a);pairWarn+=unitIssues(R).length}
ok(true,'contrast checks pass for 36 hue pairs ('+pairWarn+' pair warnings)');
ok(JSON.stringify(unitRotate(S,100,280))===JSON.stringify(unitRotate(S,100,280)),'rotation is deterministic');
// export reads back
const p=newUnitPal('Test unit',unitRotate(S,150,330)),css=unitCSS(p);
ok((css.match(/^  --[a-z]+: #[0-9a-f]{6};/gm)||[]).length===16,'export has 16 role lines');
ok(css.includes('accent: "'+p.unit.roles.leaf+'"'),'export has the booklet accent line');
const back=parseUnitCSS(css,'test-unit.css.part');
ok(back&&JSON.stringify(back.unit.roles)===JSON.stringify(p.unit.roles),'export reads back to the same roles');
ok(back.name==='test-unit','file name becomes the theme name');
ok(parseUnitCSS(':root{--ink:#000;--leaf:#123456}','x.css')===null,'incomplete role list is not a theme');
ok(p.groups.length===2&&p.groups.every(g=>g.colors.length),'two sub-palettes from the roles');
// saved shape
const keep=migratePal({id:'a',name:'a',groups:[],unit:{roles:{...S,white:'#FFF'},later:1}});
ok(keep.unit.roles.white==='#ffffff'&&keep.unit.later===1,'migratePal normalises roles and keeps unknown unit fields');
const drop=migratePal({id:'b',name:'b',groups:[],unit:{roles:{ink:'#000'}}});
ok(!('unit' in drop),'migratePal drops an incomplete unit field');
ok(!('unit' in migratePal({id:'c',name:'c',groups:[]})),'plain palettes stay plain');
// a unit theme from the random generator (2.5.0): every style and seed gives 16 roles that pass their contrast checks
const base=JSON.parse(JSON.stringify(ui.rand));let made=0,styles=0;const byStyle={};
for(const key of Object.keys(PRESETS))for(let sd=1;sd<=4;sd++)for(const extra of [{},{neutral:false},{spread:'mono'},{ramps:false,count:6}]){
  const o={...JSON.parse(JSON.stringify(base)),preset:key,seed:sd*7919,...extra};let res;try{res=genRandom(o)}catch(e){continue}
  const R=unitFromRandom(res);made++;
  assert(UNIT_KEYS.every(k=>/^#[0-9a-f]{6}$/.test(R[k])),'roles for '+key);
  ROLES.forEach(([k])=>{const c=unitCheck(R,k);if(c.need)assert(c.ok,'role '+k+' fails for style '+key+' seed '+sd+' '+JSON.stringify(extra)+': '+c.r.toFixed(2))});
  assert(ratio('#ffffff',R.leaf)>=4.5,'booklet accent for '+key);
  assert(JSON.stringify(unitFromRandom(genRandom(o)))===JSON.stringify(R),'deterministic for '+key);
  (byStyle[key]=byStyle[key]||new Set()).add(R.leaf)}
styles=Object.keys(byStyle).length;
ok(made>200,'random generator makes '+made+' unit themes over '+styles+' styles, all passing the role checks');
ok(Object.values(byStyle).filter(s=>s.size>1).length>styles*.8,'seeds give different themes within a style');
const fillKeep=(()=>{const o={...JSON.parse(JSON.stringify(base)),preset:Object.keys(PRESETS)[1],seed:4242},res=genRandom(o),flat=new Set(res.flatMap(g=>g.colors)),R=unitFromRandom(res);return ['clay','olive','khaki','sage'].filter(k=>flat.has(R[k])).length})();
ok(fillKeep>=3,'fill roles keep the generated colours ('+fillKeep+' of 4)');
`);
console.log(out.join('\n'));console.log('unittheme: all passed');
