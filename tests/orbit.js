// Stage 10: migration, layout, role coverage and mechanic checkpoints.
const check=(ok,msg)=>{if(!ok)throw new Error(msg)};
const L=LEVELS[9],deck=PLANT_ORDER.slice(92,100),newIds=PLANT_ORDER.filter(id=>PLANTS[id].orbit);
const memory={};
localStorage.getItem=k=>memory[k]||null;localStorage.setItem=(k,v)=>memory[k]=v;localStorage.removeItem=k=>delete memory[k];
for(const bucket of ['records','easyRecords','nightmareRecords']){
  const progress={unlocked:9,[bucket]:{}};
  for(const l of LEVELS.slice(0,8))progress[bucket][l.id]={cleared:true,clears:1};
  memory[PROGRESS_SAVE_KEY]=JSON.stringify(progress);restoreCampaignProgress();
  state.screen='levels';handleClick(UI.menuLevel10.x+10,UI.menuLevel10.y+10);
  check(state.unlockedLevels===9&&state.screen==='levels','locked before lighthouse');
  progress[bucket][LEVELS[8].id]={cleared:true,clears:1};
  memory[PROGRESS_SAVE_KEY]=JSON.stringify(progress);restoreCampaignProgress();
  check(state.unlockedLevels===10&&recommendedLevel()===9,'restore '+bucket);
}
state.screen='levels';render(.03);handleClick(UI.menuLevel10.x+180,UI.menuLevel10.y+40);
check(state.screen==='select'&&state.levelIndex===9,'tenth card');
check(L.roster.length===15&&L.roster.every(id=>ZOMBIES[id].orbit&&!LEVELS.slice(0,9).some(l=>l.roster.includes(id))),'exclusive roster');
check(newIds.length===10&&PLANT_TABS.every(t=>t.filter(id=>newIds.includes(id)).length===2),'two plants per tab');
check(L.waves.length===25&&L.waves.findIndex(w=>w.eliteWave)===5,'schedule');
for(let i=0;i<5;i++){
  state.selectTab=i;state.selectScroll=selectMaxScroll();render(.03);
  const r=selectCardRect(selectTabList().length-1),v=selectViewportRect();
  check(r.y+r.h<=v.y+v.h+.01,'bottom card reachable');
}
currentBattleDifficulty='normal';
const game=()=>createGame(deck,9,[]);
const save=g=>deserializeGame(JSON.parse(JSON.stringify(serializeGame(g))));
const put=(g,id,r=2,c=2)=>placePlant(g,{def:PLANTS[id]},r,c);
const enemy=(g,id,r=2,x=550)=>{const z=spawnZombie(g,id,r);z.x=x;return z};
for(const id of newIds){
  state.selected=[id];state.levelIndex=0;check(selectionValid(),id+' in level one');
  const g=createGame([id],0);put(g,id);updatePlants(g,.1);
  check(save(g).cards[0].id===id,id+' saved card');
}
for(const id of L.roster){
  const g=game();state.game=g;state.screen='playing';
  for(let r=0;r<5;r++){put(g,'moonbrick',r,5);put(g,'lyra',r,4);}
  const z=enemy(g,id,2,536);z.hp*=.42;
  enemy(g,'moonplate',2,558);
  for(let step=0;step<220;step++){
    updatePlants(g,.05);updateZombies(g,.05);if(step%20===0)render(.05);
  }
  check(g.zombies.every(z=>Number.isFinite(z.hp+z.armor+z.x))&&g.plants.every(p=>Number.isFinite(p.hp)),id+' update');
}
{
  const g=game();startWave(g,3);g.waveElapsed=4;
  const a=g.waves[3].spawns[0][1],z=enemy(g,'stargazer',a,cellX(6)+32);
  updatePlants(g,.02);updateZombies(g,.02);check(z.row===a&&g._gate.warn,'gate telegraph');
  g.waveElapsed=7;const h=save(g);updatePlants(h,.02);updateZombies(h,.02);
  const v=h.zombies[0];check(v.row===(a+2)%5&&v.switched,'gate exit after reload');
  updateZombies(h,.5);updateZombies(h,.2);check(v.row===(a+2)%5,'no ping pong');
  put(g,'anchorstar',a);updatePlants(g,.02);updateZombies(g,.02);check(z.row===a,'anchor');
}
{
  const g=game(),z=enemy(g,'warpknight',2,706);
  updateZombies(g,.1);check(z.warpT>0,'knight windup');
  const h=save(g);updateZombies(h,1.7);check(h.zombies[0].row===4,'knight resumes');
  damageZombie(g,z,630,{kind:'shot'});updateZombies(g,1);updateZombies(g,1);
  check(z.row===2&&z.warpT===0,'armor stops jump');
}
{
  const g=game(),z=enemy(g,'bosseclipse',2,710);
  for(let r=0;r<5;r++)put(g,'moonbrick',r,5);
  z.bossSkillT=.1;updateZombies(g,.2);
  check(z.impactT>0&&z.impactC===-1,'two telegraphs');
  const h=save(g);state.game=h;render(.05);updateZombies(h,2.4);
  check(h.plants.filter(p=>p.hp===2970).length===2,'impact after reload');
  const e=h.zombies[0];e.armor=0;e.bossSkillT=.01;updateZombies(h,.02);
  check(e.impactC>=0&&e.bossEnraged,'three telegraphs');
  updateZombies(h,2.4);check(h.plants.reduce((s,p)=>s+p.maxHp-p.hp,0)===990,'rage damage');
}
{
  const g=game(),p=put(g,'sunwheel');updatePlants(g,5);updatePlants(g,14);
  const h=save(g);updatePlants(h,14);check(h.suns.at(-1).value===60,'third harvest');
}
{
  const g=game(),p=put(g,'lyra'),a=enemy(g,'stargazer'),b=enemy(g,'stargazer',1);
  updatePlants(g,.4);check(a.hp===219&&b.hp===231,'lyra');
  put(g,'cometmint',1);updatePlants(g,.4);check(p.skillHasteT>0,'mint');
}
{
  const g=game(),a=enemy(g,'stargazer');put(g,'nova');updatePlants(g,.4);updatePlants(g,1.3);updatePlants(g,1.3);
  check(a.hp===130,'charged hit');
}
{
  const g=game(),a=enemy(g,'moonplate');put(g,'meteorfruit');updatePlants(g,.4);
  check(a.armor===186,'meteor armor');
}
{
  const g=game();put(g,'suncollapse');
  const x=cellX(2)+32,a=enemy(g,'meteorgiant',2,x),b=enemy(g,'stargazer',3,x),d=enemy(g,'stargazer',0,700);
  updatePlants(g,1.1);check(a.armor===0&&a.hp===420&&b.dying&&!d.dying,'cross');
}
{
  const g=game(),p=put(g,'moonbrick');p.hp=1200;updatePlants(g,.1);check(p.rockT===4,'moon');
  put(g,'thornstar',1);const z=enemy(g,'stargazer',1,350);updatePlants(g,.4);check(z.hp===195,'thorns');
}
{
  const g=game();put(g,'gravitybud');enemy(g,'stargazer',2,500);const z=enemy(g,'stargazer',1,575);
  updatePlants(g,.4);check(z.x<575&&z.stunTimer>0,'gravity');
}
console.log('observatory OK');
