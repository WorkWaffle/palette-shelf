// Usage: node tests/migration.js <old page.html> <new page.html>   (absolute paths; uses Playwright Chromium)
// Migration test: old build (2.1.0 / PR A) and new build exchange backups and localStorage data.
const {chromium}=require('playwright');const [OLD,NEW]=process.argv.slice(2);
(async()=>{const b=await chromium.launch(),out=[];
const open=async(file,ls)=>{const ctx=await b.newContext();const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e)));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await pg.goto('file://'+file);if(ls!==undefined){await pg.evaluate(v=>{localStorage.setItem('palette-shelf-v1',v)},ls);await pg.reload()}return{pg,errs,ctx}};
const backup=pg=>pg.evaluate(()=>JSON.stringify({app:'palette-shelf',version:typeof SCHEMA!=='undefined'?SCHEMA:1,palettes:state.palettes,uss:state.uss||[]},null,1));
const restore=(pg,text,replace)=>pg.evaluate(([t,r])=>{const d=readBackup(t);if(!d)return 'unreadable';restoreBackup(d,r);render();return state.palettes.map(p=>[p.name,'folder' in p?p.folder:'(none)',p.source?p.source.kind+':'+p.source.id:'-'])},[text,replace]);
// 1. a backup made by the old build
let o=await open(OLD);await o.pg.click('#addPal');const oldBackup=await backup(o.pg);const oldLS=await o.pg.evaluate(()=>localStorage.getItem('palette-shelf-v1'));
out.push(['old backup has folder/source fields',/"folder"|"source"/.test(oldBackup)]);await o.ctx.close();
// 2. new build restores it (add and replace), and loads old localStorage
let n=await open(NEW);out.push(['new: restore old backup (add)',JSON.stringify(await restore(n.pg,oldBackup,false))]);
out.push(['new: restore old backup (replace)',JSON.stringify(await restore(n.pg,oldBackup,true))]);
out.push(['new: errors',JSON.stringify(n.errs)]);await n.ctx.close();
n=await open(NEW,oldLS);out.push(['new: old localStorage loads',JSON.stringify(await n.pg.evaluate(()=>[state.schema,state.palettes.map(p=>[p.name,p.folder])]))]);
// odd field values from a hand-edited file
const odd=JSON.stringify({palettes:[{name:'Odd',folder:5,source:'x',groups:[{name:'A',colors:['#123456']}]},{name:'Foldered',folder:'  Class 7B ',source:{kind:'delphi',id:7},groups:[{name:'A',colors:['#abcdef']}]}]});
out.push(['new: odd fields',JSON.stringify(await restore(n.pg,odd,true))]);
out.push(['new: byFolder',JSON.stringify(await n.pg.evaluate(()=>[...byFolder(state.palettes)].map(([k,v])=>[k,v.map(p=>p.name)])))]);
// 3. a backup made by the new build, with collection palettes
await n.pg.click('#openColl');await n.pg.click('[data-cadd="mayfair"]');await n.pg.click('[data-cadd="mayfair"]');
const newBackup=await backup(n.pg);const newLS=await n.pg.evaluate(()=>localStorage.getItem('palette-shelf-v1'));out.push(['new backup version',JSON.parse(newBackup).version]);
out.push(['new: errors 2',JSON.stringify(n.errs)]);await n.ctx.close();
// 4. old build restores it and loads new localStorage
o=await open(OLD);out.push(['old: restore new backup (add)',JSON.stringify(await restore(o.pg,newBackup,false))]);
out.push(['old: restore new backup (replace)',JSON.stringify(await restore(o.pg,newBackup,true))]);
await o.pg.click('[data-view="generate"]').catch(()=>{});out.push(['old: errors',JSON.stringify(o.errs)]);await o.ctx.close();
o=await open(OLD,newLS);out.push(['old: new localStorage loads',JSON.stringify(await o.pg.evaluate(()=>state.palettes.map(p=>p.name)))]);await o.pg.click('#openRandom');
out.push(['old: errors 2',JSON.stringify(o.errs)]);await o.ctx.close();
for(const [k,v] of out)console.log(k.padEnd(38),v);await b.close()})();
