// Clicks through the New palette workflow and the side bar in Chromium, at a desktop and a phone width.
//   npm i -g playwright; NODE_PATH=$(npm root -g) node tests/newpalette.js [page.html] [1300,380] [screenshot folder]
// The page must be a full document (app/index.html after build.py).
const {chromium}=require('playwright'),path=require('path');
const page=path.resolve(process.argv[2]||path.join(__dirname,'..','app','index.html')),widths=(process.argv[3]||'1300,380').split(',').map(Number),shots=process.argv[4];
let failed=0;
async function run(browser,w){const phone=w<800,H=phone?780:900,p=await browser.newPage({viewport:{width:w,height:H},hasTouch:phone});p.setDefaultTimeout(5000);
  const ev=(f,a)=>p.evaluate(f,a),ok=(name,v,x='')=>{if(!v)failed++;console.log(`${v?'ok  ':'FAIL'} ${w} ${name}${x===''?'':' · '+x}`)};
  p.on('pageerror',e=>ok('no script error',false,e.stack.slice(0,300)));
  const still=async()=>{await p.waitForTimeout(60);await p.waitForFunction(()=>!document.getAnimations().some(a=>a.playState==='running'))};
  const shot=async n=>{if(shots)await p.screenshot({path:path.join(shots,`${w}-${n}.png`)})};
  const click=async s=>{await p.click(s);await still()};
  // the main button stays in view, nothing is wider than the page, no text under 12 px, touch targets of 44 px
  const layout=async n=>{const q=await ev(ph=>{const seen=e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(e).visibility!=='hidden'},L=[];
      const f=document.querySelector('.fact button:last-child').getBoundingClientRect();if(f.top<0||f.bottom>innerHeight||f.right>innerWidth)L.push('main button out of view');
      if(document.documentElement.scrollWidth>innerWidth)L.push('page too wide '+document.documentElement.scrollWidth);
      for(const e of document.querySelectorAll('.flow *'))if(!e.closest('.slide')&&seen(e)&&[...e.childNodes].some(c=>c.nodeType===3&&c.data.trim())&&parseFloat(getComputedStyle(e).fontSize)<12)L.push('small text '+(e.className||e.tagName));
      for(const e of document.querySelectorAll('.flow button,.flow .tog'))if(seen(e)&&e.getBoundingClientRect().height<(ph?43.5:24))L.push('small target '+(e.className||e.textContent.slice(0,12))+' '+e.getBoundingClientRect().height);
      return[...new Set(L)].slice(0,6).join('; ')},phone);ok('layout '+n,!q,q);await shot(n)};
  const pv=()=>ev(()=>[...document.querySelectorAll('#fpv>.strip.pal:not(.mghost) span')].map(e=>e.style.background).join());
  const start=async purpose=>{await click('#newPal');if(purpose)await click(`[data-fo="p:${purpose}"]`)};
  await p.goto('file://'+page);
  // general palette, every step
  await start();ok('starts at purpose',await ev(()=>ui.view==='flow'&&fl.step===0&&$('newPal').classList.contains('on')));await layout('1-purpose');
  await click('[data-fo="p:general"]');await layout('2-style');
  ok('jump to a group',await ev(()=>{document.querySelectorAll('.fjump button')[3].click();return document.activeElement.closest('#fg3')!==null&&document.activeElement.getBoundingClientRect().top>=document.querySelector('.ftop').getBoundingClientRect().bottom-1}));
  if(!phone){const before=await pv();await p.hover('[data-fo="y:volcanic"]');await still();ok('pointer previews',before!==await pv()&&await ev(()=>$('fpv').textContent.includes('Previewing')))}
  const card=await ev(()=>[...document.querySelectorAll('[data-fo="y:ocean"] .strip span')].map(e=>e.style.background).join());await click('[data-fo="y:ocean"]');ok('pick shows the colours of the card',card===await pv());await layout('3-rules');
  const c1=await pv();await ev(()=>{const e=$('fCount');e.value=30;e.dispatchEvent(new Event('input',{bubbles:true}))});await still();ok('slider changes the palette',c1!==await pv()&&await ev(()=>$('fCounto').textContent==='30'));
  await click('[data-step=fams] .st >> nth=3');ok('three families',await ev(()=>flMake().res.filter(g=>!g.neutral).length===3));for(const i of ['fCvd','fProj'])await p.click(`label:has(#${i})`);await click('[data-step=legible] .st >> nth=2');
  ok('rules on',await ev(()=>ui.rand.cvd&&ui.rand.proj&&ui.rand.legible==='4.5'&&$('lcheck').textContent.length>5),await ev(()=>$('lcheck').textContent.slice(0,90)));await layout('4-rules-on');
  await click('.ptabs [data-part=feel]');await layout('5-feel');await click('.vs .fcard >> nth=2');ok('feel keeps rules and history',await ev(()=>fl.hist.length===1&&ui.rand.cvd));await click('.hist button');ok('go back',await ev(()=>fl.hist.length===0));
  await click('.ptabs [data-part=fine]');ok('families kept as hues',await ev(()=>ui.rand.spread==='custom'&&ui.rand.customHues.length===3));
  const topic=async t=>{if(phone&&await p.locator('.tback button').isVisible())await click('.tback button');await click(`.tlist [data-topic="${t}"]`)};
  for(const t of ['hue','str','light','grey','keep']){await topic(t);await layout('6-fine-'+t)}
  await topic('hue');await click('[data-step=spread] [data-v=triad]');ok('relation tile keeps focus',await ev(()=>document.activeElement.dataset.v==='triad'&&ui.rand.spread==='triad'));
  const c2=await pv();await p.locator('#hwCtl').press('PageUp');await still();ok('wheel turns the palette',c2!==await pv());
  await topic('keep');await click('.keepb >> nth=4');const kept=await ev(()=>ui.rand.locks[0]);await click('[data-fa=shuffle]');ok('a kept colour stays',await ev(k=>flMake().res.flatMap(g=>g.colors)[k.slot]===k.c,kept));
  await click('.fact [data-fa=skip]');await layout('7-result');
  // leave and come back
  const c3=await pv();await p.keyboard.press('Escape');await still();ok('Esc keeps the palette',await ev(()=>ui.view==='swatches'&&$('toast').textContent.startsWith('Palette not saved')));await click('#undoBtn');ok('Undo returns to it',c3===await pv()&&await ev(()=>fl.step===3));
  await ev(()=>$('openColl').click());await start();ok('unfinished palette is offered',await p.locator('.fleft').count()===1);await layout('8-unfinished');await click('[data-fa=resume]');ok('Continue',c3===await pv());
  const n0=await ev(()=>state.palettes.length);await p.fill('#fName','Test one');await p.keyboard.press('Enter');await click('.fact [data-fa=save]');ok('saved',await ev(n=>state.palettes.length===n+1&&cur().name==='Test one'&&document.activeElement.tagName==='H2',n0));ok('nothing left over',await ev(()=>!fl.left&&!fl.on));await shot('9-saved');
  // school palette
  await start('school');await layout('s1-subject');await click('[data-fo="s:other"]');await p.fill('#oName','Drama <b>');await click('[data-fa=useother]');ok('own subject',await ev(()=>fl.step===1&&document.querySelector('.fsec h3').textContent==='Suggested for Drama <b>'));
  await click('[data-fstep="0"]');await click('[data-fo="s:biology"]');await click('[data-fo="y:meadow"]');await layout('s2-feel');await click('.ptabs [data-part=fine]');if(phone)await topic('cols');await layout('s3-fine');
  await ev(()=>{const e=$('hMain');e.value=200;e.dispatchEvent(new Event('input',{bubbles:true}))});ok('main colour follows',await ev(()=>Math.abs(flTurn(oklch(flMake().R.leaf).H,200))<12));
  await topic('keep');await click('.keepb >> nth=6');ok('keeps a role',await ev(()=>Object.keys(fl.adj.keep).length===1));await click('.fact [data-fa=skip]');await layout('s4-result');ok('export button',await p.locator('[data-fa=exptheme]').count()===1);
  await click('.fact [data-fa=save]');ok('saved as unit theme',await ev(()=>ui.view==='theme'&&!!cur().unit&&cur().name.startsWith('Biology')));
  // Satisfactory swatches
  await start('uss');await click('[data-fo="y:bauhaus"]');await layout('u1-rules');await click('.ptabs [data-part=fine]');await topic('pair');for(const v of ['neutral','complement','same','neutral']){await click(`[data-step="ussg.pairing"] [data-v=${v}]`);await layout('u2-'+v)}
  const u0=await pv();await click('label:has(#uFixed)');ok('grey values as a gap',await ev(()=>!!$('uOff')&&ui.rand.uss.nval==='gap'));await ev(()=>{const e=$('uOff');e.value=65;e.dispatchEvent(new Event('input',{bubbles:true}))});ok('gap changes the pairs',u0!==await pv()&&await ev(()=>flMake().pairs.length===+ui.rand.uss.count));
  await click('.fact [data-fa=skip]');await layout('u3-result');await click('.fact [data-fa=save]');ok('set saved',await ev(()=>ui.view==='uss'&&state.uss.length===1&&ussAll(ussCur()).length===28),await ev(()=>ussCur().name));
  await p.keyboard.press('Escape');await start('uss');await click('.fact [data-fa=skip]');await click('[data-fa=addset]');ok('added to the set',await ev(()=>ussAll(ussCur()).length===56));await click('#undoBtn');ok('add is undone',await ev(()=>ussAll(ussCur()).length===28));
  // from a palette, from the collection, blank, keys
  await ev(()=>{state.open=state.palettes[0].id;ui.view='generate';render();if($('genToRand'))$('genToRand').click()});ok('from the Generate tab',await ev(()=>ui.view==='flow'&&fl.step===2&&ui.rand.preset==='pal:'+state.palettes[0].id));
  await click('.ptabs [data-part=fine]');await topic('src');await click('.fsrc >> nth=0 >> xpath=..');ok('source groups',await ev(()=>ui.rand.srcGroups&&ui.rand.srcGroups.length===1));await click('.fact [data-fa=skip]');const g0=await ev(()=>state.palettes[0].groups.length);await click('[data-fa=addsrc]');ok('added to the source',await ev(n=>cur().id===state.palettes[0].id&&cur().groups.length>n,g0));await click('#undoBtn');ok('and undone',await ev(n=>state.palettes[0].groups.length===n,g0));
  await ev(()=>{ui.view='collection';renderMain();document.querySelector('[data-cseed]').click()});ok('from the collection',await ev(()=>ui.view==='flow'&&fl.step===2&&ui.rand.preset.startsWith('coll:')));await click('[data-fstep="1"]');ok('collection style listed',await ev(()=>[...document.querySelectorAll('.fsec h3')].some(h=>h.textContent==='From the collection')));
  await start('blank');const nb=await ev(()=>state.palettes.length);await click('.fact .primary');ok('blank',await ev(n=>state.palettes.length===n+1&&!!$('renIn'),nb));
  await p.keyboard.press('Escape');await ev(()=>document.activeElement.blur());await p.keyboard.press('r');await still();const r0=await pv();ok('R makes a palette',await ev(()=>fl.step===3&&fl.purpose==='general'&&ui.rand.preset!=='none'));await p.keyboard.press('r');await still();ok('R again shuffles',r0!==await pv());
  await p.keyboard.press('n');await still();ok('N starts again and keeps it',await ev(()=>fl.step===0)&&await p.locator('.fleft').count()===1);await click('[data-fa=fresh]');ok('Start again',await p.locator('.fleft').count()===0);
  // motion: a click moves the rows and the colours, a slider and reduced motion do not
  await ev(()=>{const o=Element.prototype.animate;window.moves=[];Element.prototype.animate=function(k,d){if(k.some(x=>x.transform&&x.transform!=='none'))moves.push(d.duration);return o.call(this,k,d)}});
  const moved=async f=>{await ev(()=>{moves.length=0});await f();await p.waitForTimeout(80);await still();return ev(()=>moves.length)};
  await start('general');ok('a chosen style moves',await moved(()=>p.click('[data-fo="y:ocean"]'))>1&&await ev(()=>Math.max(...moves)===800));
  const box=await p.locator('#fCount').boundingBox();ok('a slider does not',await moved(async()=>{await p.mouse.move(box.x+40,box.y+box.height/2);await p.mouse.down();await p.mouse.move(box.x+90,box.y+box.height/2,{steps:4});await p.mouse.up()})===0);
  await p.emulateMedia({reducedMotion:'reduce'});ok('reduced motion does not',await moved(()=>p.click('.fact [data-fa=skip]'))===0);await p.emulateMedia({reducedMotion:null});
  await click('.fact [data-fa=save]');ok('no copies left',await ev(()=>!document.querySelector('.mghost')));
  await p.close()}
(async()=>{const b=await chromium.launch();await Promise.all(widths.map(w=>run(b,w).catch(e=>{failed++;console.log('FAIL',w,String(e.stack).slice(0,600))})));await b.close();console.log(failed?failed+' failed':'all passed');process.exit(failed?1:0)})();
