// Foundry migration, manual valve, save-state, unit interactions and plant tests.
const check=(b,label)=>{if(!b)throw Error(label)};
const L=LEVELS[10],deck=PLANT_ORDER.slice(-8),memory={};
localStorage.getItem=k=>memory[k]||null;localStorage.setItem=(k,v)=>memory[k]=v;localStorage.removeItem=k=>delete memory[k];
for(const bucket of ['records','easyRecords','nightmareRecords']){
  const old={unlocked:10,[bucket]:{}};
  for(const l of LEVELS.slice(0,9))old[bucket][l.id]={cleared:true,clears:1};
  memory[PROGRESS_SAVE_KEY]=JSON.stringify(old);restoreCampaignProgress();
  state.screen='levels';handleClick(580,473);
  check(state.unlockedLevels===10&&state.screen==='levels','locked without clear');
  old[bucket][LEVELS[9].id]={cleared:true,clears:1};
  memory[PROGRESS_SAVE_KEY]=JSON.stringify(old);restoreCampaignProgress();
  check(state.unlockedLevels===11&&recommendedLevel()===10,'level 10 clear '+bucket);
}
state.screen='levels';render(.02);handleClick(580,473);
check(state.screen==='select'&&state.levelIndex===10,'foundry card');
check(L.roster.length===15&&L.roster.every(id=>ZOMBIES[id].forge&&!LEVELS.slice(0,10).some(l=>l.roster.includes(id))),'15 exclusive');
check(L.waves.length===25&&L.waves.findIndex(w=>w.eliteWave)===6,'wave seven');
check(PLANT_TABS.every(t=>t.filter(id=>PLANTS[id].forge).length===2),'five roles');
currentBattleDifficulty='normal';
const game=()=>createGame(deck,10,[]);
const save=g=>deserializeGame(JSON.parse(JSON.stringify(serializeGame(g))));
const put=(g,id,row=2,col=2)=>placePlant(g,{def:PLANTS[id]},row,col);
const spawn=(g,id,row=2,x=550)=>{const z=spawnZombie(g,id,row);z.x=x;return z};
const press=(g,r)=>{state.game=g;state.screen='playing';handlePlayingClick(37,rowCenterY(r)+8)};
for(const id of PLANT_ORDER.slice(-10)){
 state.selected=[id];state.levelIndex=0;check(selectionValid(),'free select '+id);
 const g=createGame([id],0);put(g,id);updatePlants(g,.1);
 check(save(g).cards[0].id===id,'single-card resume '+id);
}
{
 const g=game();startWave(g,1);g.waveElapsed=8;check(!Forge.cycle(g),'no early heat');
 for(let i=2;i<25;i++){
  startWave(g,i);g.waveElapsed=4;
  const c=Forge.cycle(g);
  check(!c.hot&&c.rows.length===(i<10?1:i<20?2:3),'heat phase '+i);
  const r=c.rows[0];
  g.paused=true;press(g,r);check(Forge.cycle(g).manual===-1,'pause');
  g.paused=false;press(g,r);check(Forge.cycle(g).manual===r,'manual valve');
  g.waveElapsed=9;const h=save(g);
  check(Forge.cycle(h).manual===r&&Forge.cycle(h).cold.includes(r),'persist cooling');
  if(c.rows.length>=2){press(h,c.rows[1]);check(Forge.cycle(h).manual===r,'one valve');}
 }
 g.waveElapsed=29;check(Forge.cycle(g).manual===-1,'next final cycle');
}
{
 const g=game();startWave(g,10);g.waveElapsed=8;
 const [a,b]=Forge.cycle(g).rows;const z=spawn(g,'bellwarden',a),q=spawn(g,'coalimp',b);
 const speed=zombieMoveSpeed(q);updatePlants(g,.02);check(zombieMoveSpeed(q)>speed,'hot sprint');
 z.chimeT=1;press(g,a);check(z.stunTimer>0&&!z.chimeT&&!z.furnaceHot,'vent interruption');
 const p=put(g,'frostvalve',b);updatePlants(g,.02);check(!q.furnaceHot,'passive cooling');
 p.frozenT=2;updatePlants(g,.02);check(q.furnaceHot,'disabled cooling');
}
for(const id of L.roster){
 const g=game();state.game=g;state.screen='playing';startWave(g,6);g.waveElapsed=9;
 for(let r=0;r<5;r++)put(g,'brassroot',r,5);
 const z=spawn(g,id,2,544);z.hp*=.44;spawn(g,'ironrunner',2,580);
 for(let tick=0;tick<230;tick++){
   updatePlants(g,.05);updateZombies(g,.05);if(tick%40===0)render(.05);
 }
 check(g.zombies.every(z=>Number.isFinite(z.hp+z.x+z.armor))&&g.plants.every(p=>Number.isFinite(p.hp)),id);
}
{
 const g=game();startWave(g,24);g.waveElapsed=16;
 const a=Forge.cycle(g).rows[0];const z=spawn(g,'bossfoundry',2,717);
 for(let r=0;r<5;r++)for(let c=2;c<=3;c++)put(g,'brassroot',r,c);
 z.bossSkillT=.01;updateZombies(g,.05);check(z.hammerT>0&&z.hammerB===-1,'single hammer');
 press(g,a);const h=save(g);h.waveElapsed=19;state.game=h;render(.05);
 updateZombies(h,2.6);const k=h.zombies[0];
 check(h.grid[a][k.hammerA].hp===2400&&h.plants.filter(p=>p.hp<2400).length===4,'saved valve protects through impact');
 k.armor=0;k.bossSkillT=.01;updateZombies(h,.02);check(k.hammerB>=0&&k.bossEnraged,'double hammer');
}
{
 const g=game(),p=put(g,'rivetpine'),z=spawn(g,'riveter');updatePlants(g,.4);
 check(z.armor===345,'armor strike');check(stripMetalArmor(g,z,150,150)&&z.armor===0,'magnet');
}
{
 const g=game();put(g,'bellvine');const zs=[500,550,600].map(x=>spawn(g,'apprentice',2,x));updatePlants(g,.4);
 check(zs.map(z=>z.hp).join()==='228,243,254','echo');
}
{
 const g=game();put(g,'emberpear');const z=spawn(g,'apprentice'),q=spawn(g,'apprentice',3);updatePlants(g,.4);
 check(z.hp===187&&q.hp===233,'pear splash');
}
{
 const g=game();put(g,'quenchpod');const z=spawn(g,'apprentice'),q=spawn(g,'apprentice',3);updatePlants(g,.9);
 check(z.dying&&!q.dying,'row blast');
}
{
 const g=game(),p=put(g,'brassroot'),m=put(g,'repairmoss',2,3),q=put(g,'anvilbud',2,4);
 const z=spawn(g,'apprentice',2,cellX(4)+65);
 p.hp-=300;q.hp-=300;updatePlants(g,.4);
 check(p.pearl===180&&p.hp===2235&&q.hp===1785&&z.stunTimer>0,'repair, shield and anvil');
}
{
 const g=game();put(g,'gearfern');const a=spawn(g,'kilnram'),b=spawn(g,'apprentice');updatePlants(g,.4);
 check(a.stunTimer>b.stunTimer&&b.stunTimer>0,'machine stun');
}
{
 const g=game();put(g,'sunbell');updatePlants(g,5.1);const h=save(g);updatePlants(h,13.1);
 check(h.suns.length===3&&h.plants[0].harvest===2,'double harvest on resume');
}
console.log('foundry OK');
