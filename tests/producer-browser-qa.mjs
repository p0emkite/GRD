import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const origin='http://127.0.0.1:8765',browser=await chromium.launch({headless:true});
try {
 const page=await browser.newPage({viewport:{width:1920,height:1080},acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
 await page.goto(origin+'/index.html');await page.locator('#entryGuest').waitFor({state:'visible'});assert.equal(await page.locator('#profileDialog').evaluate(e=>e.open),true);assert.equal(await page.locator('#entryIntro').isVisible(),true);await page.locator('#entryGuest').click();await page.waitForFunction(()=>!$('profileDialog').open);assert.equal(await page.locator('#setupAccount').textContent(),'프로필');assert.equal(await page.locator('#lobbyMenu .lobby-menu-list').isVisible(),false);await page.locator('#lobbyMenu summary').click();assert.equal(await page.locator('#lobbyMenu .lobby-menu-list').isVisible(),true);await page.locator('#lobbyMenu summary').click();
 await page.locator('#launchTour').waitFor({state:'visible'});
 assert.equal(await page.locator('#setupStudio').isVisible(),false);
 assert.equal(await page.locator('#producerAdmin').isVisible(),false);
 await page.locator('#modeSelect').selectOption('random');
 assert.equal(await page.locator('.pool-card:not(:disabled)').count(),0);
 await page.locator('#launchTour').click();await page.locator('#tourSetup').waitFor({state:'hidden'});
 assert.equal(await page.evaluate(()=>new Set(runConfig.pool).size),8);
 assert.equal(await page.evaluate(()=>runConfig.mode),'random');
 assert.equal(await page.evaluate(()=>!!stageRule()),true);

 // Full-width desktop at laptop, FHD, QHD and ultrawide sizes.
 await page.evaluate(()=>{state.nextIn=999;state.guideDismissed=true;render()});
 for(const [w,h] of [[1366,650],[1366,768],[1920,1080],[2560,1440],[2560,1080],[1666,790]]){
  await page.setViewportSize({width:w,height:h});await page.waitForTimeout(180);
  const r=await page.evaluate(()=>{const m=document.querySelector('main.integrated-main').getBoundingClientRect(),a=document.querySelector('.integrated-arena').getBoundingClientRect(),b=canvas.getBoundingClientRect(),g=desktopGlyphScale(b),body=document.body.clientWidth;return {body,main:[m.left,m.right,m.width],arena:[a.left,a.right],board:[b.width,b.height],scroll:document.documentElement.scrollWidth,all:slots.every((s,i)=>{const p=boardScreenPoint(s,b);return slotAt(pointer({clientX:p.x,clientY:p.y}))===i}),circle:Math.abs(g.x*b.width/BOARD_W-g.y*b.height/BOARD_H)<.001,desktop:document.documentElement.classList.contains('desktop-fit')}});
  console.log('desktop full width',w,h,JSON.stringify(r));
  assert.ok(r.desktop&&r.main[2]>=r.body-3&&r.main[0]>=-1&&r.main[1]<=r.body+2,'main fills available width');
  assert.ok(r.arena[0]<=15&&r.body-r.arena[1]<=15,'no large outer margins');
  assert.ok(r.scroll<=w+2&&r.board[0]>r.board[1]&&r.all&&r.circle,'no horizontal overflow, correct hit mapping and glyph ratio');
  const layout=await page.evaluate(()=>{const rect=id=>{const el=$(id),r=el.getBoundingClientRect(),st=getComputedStyle(el);return {top:r.top,bottom:r.bottom,w:r.width,h:r.height,font:parseFloat(st.fontSize),bg:st.backgroundColor}};const el=document.querySelector('.battle-toolbar'),t=el.getBoundingClientRect(),dock=document.querySelector('.cast-dock').getBoundingClientRect();return {scroll:[document.documentElement.scrollHeight,document.body.scrollHeight],cast:['normal','normal5','gamble'].map(rect),speed:rect('s1'),next:rect('nextWave'),hud:rect('enemyCount'),gap:dock.top-t.bottom,zoom:getComputedStyle(document.querySelector('main')).zoom,names:['normal','normal5','gamble'].map(id=>$(id).querySelector('span').textContent),gold:rect('normal5').bg,plain:rect('normal').bg}});
  console.log('desktop fit',w,h,JSON.stringify(layout));
  assert.ok(layout.scroll.every(x=>x<=h+2),'no vertical page overflow');
  assert.ok(layout.cast.every(x=>x.bottom<=h&&x.h>=40&&x.font>=15),'all casting buttons readable and visible');
  assert.ok(layout.speed.w>=48&&layout.speed.h>=36&&layout.speed.font>=15&&layout.next.w>=120,'large speed and wave buttons');
  assert.ok(layout.gap>=0&&layout.gap<=7&&layout.hud.font>=20&&Number(layout.zoom)===1,'compact toolbar and unscaled readable HUD');
  assert.equal(layout.names[0],'1회 캐스팅');assert.match(layout.names[1],/^\d+회 캐스팅$/);assert.match(layout.names[2],/^도박 캐스팅/);assert.equal(await page.locator('#choose').isVisible(),false);assert.equal(layout.gold,'rgb(216, 195, 156)');assert.equal(layout.plain,'rgb(41, 55, 75)');
 }
 await page.setViewportSize({width:1920,height:1080});await page.waitForTimeout(180);
 // Real keyboard events; the number row and keypad are independent bindings.
 await page.evaluate(()=>{state.nextIn=999;state.guideDismissed=true;document.activeElement?.blur()});
 const speed=()=>page.evaluate(()=>state.speed);
 const cap=async(id)=>page.locator('#'+id).getAttribute('data-hotkey-label');
 for(const [id,key] of [['normal','Q'],['normal5','W'],['gamble','E'],['trainTeam','R'],['sortBoard','T'],['nextWave','N'],['s1','1'],['s2','2'],['s3','3'],['expandStage','F']])assert.equal(await cap(id),key,'default overlay '+id);
 const geometry=await page.evaluate(()=>{const nodes=['board','normal','normal5','s1','expandStage'].map(id=>$(id));const rects=()=>nodes.map(n=>{const r=n.getBoundingClientRect();return [r.x,r.y,r.width,r.height]});const before=rects();const content=getComputedStyle($('normal'),'::after').content;for(const n of nodes)n.removeAttribute('data-hotkey-label');const without=rects();producerRefreshKeycaps();return {before,without,content,pointer:getComputedStyle($('normal'),'::after').pointerEvents}});
 assert.deepEqual(geometry.before,geometry.without,'keycaps must not move the board or buttons');
 assert.equal(geometry.content,'"Q"');assert.equal(geometry.pointer,'none');
 for(const n of [2,3,1]){await page.keyboard.press(String(n));assert.equal(await speed(),n,'top row speed '+n)}
 await page.keyboard.press('Numpad3');assert.equal(await speed(),1,'numpad distinct from top row');
 assert.equal(await page.locator('#sellZone,#rerollZone,#stageForecast').count(),0);
 assert.equal(await page.locator('#challengeStart').isVisible(),true);assert.equal(await page.locator('#challengeStart').isDisabled(),true);
 assert.equal(await page.locator('#bossTimer').isVisible(),false);
 const bossStatus=await page.evaluate(()=>{const regular={boss:true,wave:5,hp:250,max:1000,timeLeft:23},optional={boss:true,challenge:true,wave:6,hp:100,max:200,timeLeft:2};state.enemies.push(regular,optional);renderRegularBossHUD();const result={text:$('bossHPText').textContent,time:$('bossClock').textContent,fill:$('bossHPFill').style.width,urgent:$('bossTimer').dataset.urgent,hidden:$('bossTimer').hidden};state.enemies=state.enemies.filter(e=>e!==regular&&e!==optional);renderRegularBossHUD();return result});
 assert.deepEqual(bossStatus,{text:'250 / 1,000',time:'23초',fill:'25%',urgent:'true',hidden:false});
 assert.equal(await page.locator('#bossTimer').isVisible(),false);
 assert.ok(await page.locator('header .grd-brand-logo').evaluate(img=>img.complete&&img.naturalWidth>0));
 const challenge=await page.evaluate(()=>{const w=state.wave;state.wave=6;render();return w});
 assert.equal(await page.locator('#challengeStart').isEnabled(),true);
 assert.equal(await page.locator('#challengeStart').getAttribute('data-hotkey-label'),'B');await page.keyboard.press('b');assert.equal(await page.evaluate(()=>!!challengeEnemy()),true);
 await page.evaluate(w=>{state.enemies=state.enemies.filter(e=>!e.challenge);state.challengeAttempt=null;state.challengeCleared=[];state.wave=w;render()},challenge);
 const queue=await page.evaluate(()=>{const before={wave:state.wave,dia:state.dia,kills:state.kills,attempt:state.challengeAttempt,cleared:state.challengeCleared,wins:state.challengeWins,total:state.challengeDiamondTotal};state.wave=16;state.challengeCleared=[];state.challengeAttempt=null;const offers=[],finish=(won)=>{const e=challengeEnemy();endChallenge(e,won);state.enemies=state.enemies.filter(x=>x!==e)};offers.push(challengeOffer().wave);startChallenge();finish(false);offers.push(challengeOffer().wave);startChallenge();finish(true);offers.push(challengeOffer().wave);startChallenge();finish(true);offers.push(challengeOffer().wave);const gained=state.dia-before.dia;Object.assign(state,{wave:before.wave,dia:before.dia,kills:before.kills,challengeAttempt:before.attempt,challengeCleared:before.cleared,challengeWins:before.wins,challengeDiamondTotal:before.total});render();return {offers,gained}});
 assert.deepEqual(queue,{offers:[6,6,11,16],gained:7});
 // Recruitment must not select a member; R without a visible wheel must honor user settings.
 // Focus does not change the random stream; only the last copy is protected.
 const focusTest=await page.evaluate(()=>{
  const old={focus:state.focusId,rng:state.rng,gold:state.gold,units:state.units};
  state.units=[];state.gold=10000;
  const g=groups[0],n=g.members[0],other=members.find(m=>!g.members.includes(m));
  const a=addUnit('member',n);state.focusId=g.id;
  const only={protected:isFocusProtected(a),recast:canRecast(a),marked:isFocusMember(a)};
  const gold=state.gold;sell(a.id);const kept=state.units.includes(a)&&state.gold===gold;
  const b=addUnit('member',n),c=addUnit('member',other);
  const duplicate={a:canRecast(a),b:canRecast(b),marked:isFocusMember(b),other:isFocusMember(c)};
  sell(b.id);const last=isFocusProtected(a)&&!canRecast(a);
  const seed=state.rng;const draws=()=>Array.from({length:40},()=>normalDraw());
  const withFocus=draws();state.focusId='';state.rng=seed;const noFocus=draws();
  const released=!isFocusProtected(a)&&canRecast(a)&&!isFocusMember(a);
  Object.assign(state,{focusId:old.focus,rng:old.rng,gold:old.gold,units:old.units});clearUnitSelection();render();
  return {only,kept,duplicate,last,equal:JSON.stringify(withFocus)===JSON.stringify(noFocus),released};
 });
 assert.deepEqual(focusTest,{only:{protected:true,recast:false,marked:true},kept:true,duplicate:{a:true,b:true,marked:true,other:false},last:true,equal:true,released:true});
 const selectionTest=await page.evaluate(()=>{state.units=[];clearUnitSelection();state.gold=10000;const a=addUnit('member',members[0]),b=addUnit('member',members[1]);prefs.keys={...producerEffectiveKeys(),train:'',sort:'r'};render();return {ids:[a.id,b.id],selected,slots:state.units.map(u=>u.slot),gold:state.gold}});
 assert.equal(selectionTest.selected,null);
 const blank=await page.evaluate(()=>boardScreenPoint(slots[bestFreeSlot()]));
 await page.mouse.click(blank.x,blank.y);
 assert.deepEqual(await page.evaluate(()=>state.units.map(u=>u.slot)),selectionTest.slots,'empty tile never moves an automatically recruited member');
 await page.keyboard.press('r');
 assert.equal(await page.evaluate(()=>state.gold),selectionTest.gold,'R sorting does not spend gold');
 assert.deepEqual(await page.evaluate(()=>state.units.map(u=>u.id).sort((a,b)=>a-b)),selectionTest.ids,'R sorting preserves members');
 const point=await page.evaluate(id=>boardScreenPoint(slots[state.units.find(u=>u.id===id).slot]),selectionTest.ids[0]);
 await page.mouse.click(point.x,point.y);assert.equal(await page.locator('#unitWheel').isVisible(),true);
 await page.keyboard.press('r');assert.equal(await page.evaluate(()=>state.gold),selectionTest.gold-100);
 assert.equal(await page.locator('#unitWheel').isVisible(),false);
 assert.equal(await page.evaluate(()=>selected),null);
 await page.keyboard.press('r');assert.equal(await page.evaluate(()=>state.gold),selectionTest.gold-100,'second R without a fresh click sorts');
 await page.evaluate(()=>{state.units=[];clearUnitSelection();prefs.keys={...producerKeys};producerRefreshKeycaps();render()});
 const prevLevel=await page.evaluate(()=>state.stageLevel);
 await page.keyboard.press('f');assert.equal(await page.evaluate(()=>state.stageLevel),prevLevel+1,'expand via F');
 const migrated=await page.evaluate(()=>producerEffectiveKeys({normal:'1',batch:'',train:'f'}));
 assert.equal(migrated.normal,'1');assert.equal(migrated.speed1,'');assert.equal(migrated.expand,'');assert.equal(migrated.batch,'');assert.equal(migrated.challenge,'b');assert.equal(await page.evaluate(()=>producerEffectiveKeys({sort:'b'}).challenge),'');
 // Set up two ready groups in a deterministic order; one press must form just one.
 const first=await page.evaluate(()=>{
  state.gold=100000;state.dia=6;state.stageLevel=stageCaps.length;state.units=[];state.nextIn=999;
  const a=groups.find(g=>g.members.length<=7),b=groups.find(g=>g.id!==a.id&&g.members.length<=7&&!g.members.some(n=>a.members.includes(n)));
  if(!a||!b)throw Error('test requires two disjoint groups');
  for(const g of [a,b]){state.revealed.add(g.id);for(const n of g.members)if(!addUnit('member',n))throw Error('test material placement')}
  state.focusId=b.id;render();return readyGroupCandidates().filter(x=>readyGroupEnabled(x.g,x.missing))[0].g.id
 });
 assert.equal(await page.locator('#combineReady .ready-group[data-hotkey-label]').count(),1);
 assert.equal(await page.locator('#combineReady .ready-group:not(:disabled)').first().getAttribute('data-hotkey-label'),'`');
 await page.keyboard.press('Backquote');
 assert.deepEqual(await page.evaluate(()=>state.units.filter(u=>u.type==='group').map(u=>u.gid)),[first],'quick combine only first ready group');
 await page.evaluate(()=>{stopReveal();render()});
 assert.equal(await page.locator('#combineReady .ready-group[data-hotkey-label]').count(),1,'badge moves to next eligible group');
 assert.equal(await page.locator('#combineReady .ready-group:not(:disabled)').first().getAttribute('data-hotkey-label'),'`');
 await page.keyboard.press('Backquote');
 assert.equal(await page.evaluate(()=>state.units.filter(u=>u.type==='group').length),2,'second press forms next group');
 await page.evaluate(()=>stopReveal());
 const instant=await page.evaluate(()=>{
  state.units=[];state.dia=3;state.gold=100000;const g=groups[0];state.focusId=g.id;state.revealed.add(g.id);
  for(const n of g.members.slice(0,-1))addUnit('member',n);
  render();if(!canInstantCombine(g))throw Error('instant test unavailable');return g.id
 });
 await page.keyboard.press('Backquote');
 assert.equal(await page.evaluate(id=>state.units.some(u=>u.type==='group'&&u.gid===id),instant),true,'instant combination via backtick');
 assert.equal(await page.evaluate(()=>state.dia),0,'instant combination spends 3 diamonds');
 await page.evaluate(()=>{stopReveal();openSettings()});
 assert.equal(await page.locator('#key-speed1').textContent(),'1');
 await page.locator('#key-speed1').click();await page.keyboard.press('q');
 assert.match(await page.locator('#settingsMessage').textContent(),/이미 사용 중/);
 await page.keyboard.press('Escape');assert.equal(await page.locator('#settingsDialog').evaluate(el=>el.open),true);
 for(const [id,key] of [['speed1','Enter'],['speed2','Space'],['speed3','Tab']]){
  await page.locator('#key-'+id).click();await page.keyboard.press(key);
  assert.equal(await page.locator('#key-'+id).getAttribute('data-key'),key,'capture '+key);
  assert.equal(await page.locator('#key-'+id).getAttribute('aria-pressed'),'false');
 }
 await page.locator('#settingsDialog').getByRole('button',{name:'저장',exact:true}).click();
 assert.equal(await page.evaluate(()=>prefs.keys.speed3),'Tab');
 assert.equal(await cap('s1'),'Enter');assert.equal(await cap('s2'),'Space');assert.equal(await cap('s3'),'Tab');
 await page.waitForFunction(()=>!state.paused&&!$('settingsDialog').open);
 await page.evaluate(()=>document.activeElement?.blur());
 for(const [key,n] of [['Space',2],['Tab',3],['Enter',1]]){
  await page.keyboard.press(key);assert.equal(await speed(),n,'custom speed '+key)
 }
 await page.evaluate(()=>openSettings());
 await page.locator('#batchLimit').focus();await page.keyboard.press('Tab');
 assert.equal(await speed(),1,'Tab does not change speed in settings');
 await page.getByRole('button',{name:'배치 확장 단축키 해제'}).click();
 await page.locator('#settingsDialog').getByRole('button',{name:'저장',exact:true}).click();
 await page.waitForFunction(()=>!state.paused&&!$('settingsDialog').open);
 assert.equal(await cap('expandStage'),null,'unassigned keycap hidden');
 await page.evaluate(()=>openSettings());
 await page.getByRole('button',{name:'기본값 복원'}).click();
 await page.locator('#settingsDialog').getByRole('button',{name:'저장',exact:true}).click();
 await page.waitForFunction(()=>!state.paused&&!$('settingsDialog').open);
 await page.evaluate(()=>{document.activeElement?.blur();state.units=[];state.stageLevel=1;state.gold=1800;state.dia=3;render()});
 assert.equal(await cap('expandStage'),'F');assert.equal(await cap('s1'),'1');
 console.log('Keycap overlays browser QA passed');
 console.log('Extended hotkeys browser QA passed');

 await page.locator('#targetMode').selectOption('boss');
 assert.equal(await page.evaluate(()=>state.targetMode),'boss');
 const before=await page.locator('#board').boundingBox();
 await page.evaluate(()=>{const b=document.getElementById('stageEventBar');b.hidden=false;b.textContent='테스트';});
 await page.waitForTimeout(150);const after=await page.locator('#board').boundingBox();
 for(const k of ['x','y','width','height'])assert.ok(Math.abs(before[k]-after[k])<1,'stable board '+k);
 await page.evaluate(()=>{state.done=true;openNewTour()});
 await page.locator('#lobbyMenu summary').click();await page.locator('#lobbyMenu').getByRole('button',{name:'설정',exact:true}).click();
 await page.locator('#qualitySelect').selectOption('low');await page.locator('#batchLimit').fill('3');
 await page.locator('#settingsDialog').getByRole('button',{name:'저장',exact:true}).click();
 assert.equal(await page.evaluate(()=>qualityMode()),'low');
 await page.locator('#lobbyMenu summary').click();await page.getByRole('button',{name:'체험 튜토리얼'}).click();
 for(let i=0;i<12;i++){
  const step=await page.evaluate(()=>state.tutorialStep);
  if(step>=6)break;
  if(await page.locator('#revealSkip').isVisible())await page.locator('#revealSkip').click();
  await page.locator('#guideAction').click();await page.waitForTimeout(100);
 }
 assert.ok(await page.evaluate(()=>state.tutorialStep>=6),'tutorial proceeds');
 await page.evaluate(()=>{state.done=false;finish(false,'QA')});
 const posterLayouts=await page.evaluate(()=>Array.from({length:8},(_,n)=>{const l=posterLayout(n),bounds=b=>{const t=(b.angle||0)*Math.PI/180,w=Math.abs(Math.cos(t))*b.w+Math.abs(Math.sin(t))*b.h,h=Math.abs(Math.sin(t))*b.w+Math.abs(Math.cos(t))*b.h;return {x:b.x+(b.w-w)/2,y:b.y+(b.h-h)/2,w,h}},r=l.supports.map(bounds),hero={x:l.hero.x-5,y:l.hero.y-5,w:l.hero.w+10,h:l.hero.h+10},overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;return r.length===n&&Math.abs(l.hero.w/l.hero.h-16/9)<1e-9&&l.supports.every(b=>Math.abs((b.w-10)/(b.h-10)-16/9)<1e-9)&&r.every((b,i)=>b.x>=28&&b.x+b.w<=972&&b.y>=240&&b.y+b.h<=1070&&!overlap(b,hero)&&r.slice(i+1).every(v=>!overlap(b,v)))}));
 assert.ok(posterLayouts.every(Boolean),'all 1–8 team layouts retain unobscured supporting photos');
 const photoFit=await page.evaluate(()=>{let checked=0;for(let n=0;n<=7;n++){const l=posterLayout(n);for(const b of [l.hero,...l.supports.map(s=>({x:s.x+5,y:s.y+5,w:s.w-10,h:s.h-10}))]){for(const [iw,ih] of [[1920,1080],[3840,2160],[1080,1920],[1000,1000],[800,600]]){const p=posterPhotoBox({naturalWidth:iw,naturalHeight:ih},b.x,b.y,b.w,b.h);if(Math.abs(p.w/p.h-iw/ih)>1e-8||p.w>b.w+1e-8||p.h>b.h+1e-8||(iw/ih===16/9&&(Math.abs(p.w-b.w)>1e-8||Math.abs(p.h-b.h)>1e-8)))return false;checked++}}}return checked});
 assert.equal(photoFit,180,'all image apertures are 16:9; unusual fallback artwork fits its own snug frame');
 const download=page.waitForEvent('download');
 await page.getByRole('button',{name:'공연 포스터 저장'}).click();assert.match((await download).suggestedFilename(),/-hybrid\.png$/);
 assert.deepEqual(errors,[]);
 await page.setViewportSize({width:390,height:844});await page.reload();await page.locator('#launchTour').waitFor({state:'visible'});assert.equal(await page.locator('#setupStudio').isVisible(),false);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'mobile width');
 console.log('Producer browser QA passed');
} finally {await browser.close()}
