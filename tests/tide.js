// Campaign-specific rules and save migration.
const check=(x,label)=>{if(!x)throw new Error(label)};
const oldDeck=['sunflower','twinsunflower','puffshroom','primalpeashooter','snowpea','laserbean','melonpult','cherrybomb'];
const all=PLANT_TABS.flat();
check(all.length===110&&new Set(all).size===110&&all.every(id=>PLANTS[id]&&cardPlantSprite(id)),'110 unique cards');
check(LEVELS.length===11&&Object.keys(ZOMBIES).length===118,'roster');
const L=LEVELS[8], ids=L.roster;
check(ids.length===15&&ids.every(id=>ZOMBIES[id].tide&&Z4_SPR[id]&&!LEVELS.slice(0,8).some(l=>l.roster.includes(id))),'exclusive crew');
check(L.waves.findIndex(w=>w.eliteWave)===5&&L.waves.length===25,'elite on wave 6');
check(PLANT_TABS.every(tab=>tab.filter(id=>PLANTS[id].tide).length===2),'two new per tab');
const memory={};
localStorage.getItem=k=>memory[k]||null;localStorage.setItem=(k,v)=>memory[k]=v;localStorage.removeItem=k=>delete memory[k];
for(const bucket of ['records','easyRecords','nightmareRecords']){
 const progress={unlocked:8,lastDeck:oldDeck,[bucket]:{}};
 for(const l of LEVELS.slice(0,8))progress[bucket][l.id]={cleared:true,clears:1};
 memory[PROGRESS_SAVE_KEY]=JSON.stringify(progress);
 restoreCampaignProgress();
 check(state.unlockedLevels===9&&recommendedLevel()===8,'legacy progress '+bucket);
}
const roundtrip=g=>deserializeGame(JSON.parse(JSON.stringify(serializeGame(g))));
const game=()=>createGame(oldDeck,8,[]);
const place=(g,id,row=2,col=3)=>placePlant(g,{def:PLANTS[id]},row,col);
const spawn=(g,id,row=2,x=525)=>{const z=spawnZombie(g,id,row);z.x=x;return z};
currentBattleDifficulty='normal';
state.screen='levels';handleClick(UI.menuLevel9.x+30,UI.menuLevel9.y+35);
check(state.screen==='select'&&state.levelIndex===8,'level 9 click');
state.selected=[];check(!selectionValid(),'empty cards');
for(const deck of [['mangrove'],['wallnut','tallnut'],PLANT_ORDER.slice(82,90),PLANT_TABS[0].slice(0,8)]){
 state.selected=deck;check(selectionValid(),'unrestricted deck');
 tryStartFromSelect();render(.016);
 const saved=roundtrip(state.game);
 check(saved.cards.map(c=>c.id).join()===deck.join()&&saved.levelIndex===8,'saved deck');
}
for(const id of all){state.selected=[id];state.levelIndex=0;check(selectionValid(),'first level '+id);}
for(const id of ids){
 const g=game();state.screen='playing';state.game=g;
 for(let r=0;r<5;r++)place(g,'mangrove',r,4);
 const unit=spawn(g,id,2,cellX(4)+70);
 const buddy=spawn(g,'limpet',2,cellX(4)+95);
 buddy.hp-=100;buddy.armor-=150;unit.hp*=.45;
 for(let i=0;i<210;i++){updatePlants(g,.05);updateZombies(g,.05);if(i%60===0)render(.05);}
 check(g.zombies.every(z=>Number.isFinite(z.x+z.hp+z.armor))&&g.plants.every(p=>Number.isFinite(p.hp)),id+' updates');
}
{
 const g=game();startWave(g,2);g.waveElapsed=4;
 const z=spawn(g,'brine',3);updatePlants(g,.05);const speed=zombieMoveSpeed(z);
 g.waveElapsed=6;updatePlants(g,.05);check(zombieMoveSpeed(z)>speed,'tide speed');
 place(g,'stillkelp',3);updatePlants(g,.5);check(zombieMoveSpeed(z)===speed&&z.slowTimer>0,'kelp');
 const h=roundtrip(g);check(h.zombies[0].tideLock>0&&h.waveElapsed===6,'tide resume');
}
{
 const g=game(),z=spawn(g,'breakwater');
 updateZombies(g,.05);check(z.wind>0,'charge warning');
 place(g,'shellorchid');const before=z.armor;updatePlants(g,.4);
 check(z.armor===before-96,'triple armor damage');
 z.armor=0;updateZombies(g,.05);check(!z.wind&&!z.rushT,'broken charge');
}
{
 const g=game();place(g,'glowiris');const z=spawn(g,'brine',3);z.hp=100;
 updatePlants(g,.4);check(z.hp===22,'iris execute');
}
{
 const g=game();place(g,'coralmelon');const a=spawn(g,'brine'),b=spawn(g,'brine',3);
 updatePlants(g,.4);check(a.hp===136&&b.hp===183,'splash');
}
{
 const g=game(),p=place(g,'foambloom');const z=spawn(g,'brine',2,cellX(p.col)+32);
 updatePlants(g,1);check(p.remove&&z.dying,'foam detonation');
}
{
 const g=game(),p=place(g,'mangrove');p.hp-=300;place(g,'oysterleaf',2,4);updatePlants(g,6.1);
 check(p.hp===2600&&p.pearl===90,'regen and pearl');check(eggShieldAbsorb(g,p,110)===20,'shield limit');
 place(g,'saltmint',1,3);p.frozenT=3;p.disruptT=4;updatePlants(g,.4);
 check(p.hp===2685&&!p.frozenT&&!p.disruptT,'cleanse/heal');
}
{
 const g=game(),p=place(g,'mistlotus');const z=spawn(g,'brine',1,cellX(p.col)+48);updatePlants(g,.4);
 check(z.stunTimer===1.5,'mist stun');
}
{
 const g=game();startWave(g,2);g.waveElapsed=6;place(g,'dawnshell',3);place(g,'dawnshell',2);
 updatePlants(g,5.1);check(g.suns[0].value===50&&g.suns[1].value===35,'sun bonus');
}
{
 const g=game();startWave(g,24);g.waveSpawnDone=true;g.waveElapsed=32;
 updateWaves(g,.5);check(g.waveElapsed===32.5,'final tide clock');
 const z=spawn(g,'bosstide',2,720);z.armor=0;z.bossSkillT=.1;
 place(g,'mangrove',1,4);place(g,'mangrove',2,4);
 updateZombies(g,.2);check(z.surgeCast>0&&z.surgeA!==z.surgeB,'double warning');
 const h=roundtrip(g);state.game=h;render(.05);updateZombies(h,2.2);
 check(h.plants.every(p=>p.hp===2535)&&h.zombies[0].bossCycle===1,'double strike restore');
}
console.log('tide, crew, plants, cards, migration and boss OK');
