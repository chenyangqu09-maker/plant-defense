const must=(b,m)=>{if(!b)throw Error(m)}
const base=['sunflower','peashooter','wallnut','twinsunflower','explodenut','splitpea','aloe','toadstool']
const game=(li=0)=>createGame(base,li,[])
const put=(g,id,r=2,c=2)=>placePlant(g,{def:PLANTS[id]},r,c);
const enemy=(g,id,r=2,x=550)=>{let z=spawnZombie(g,id,r);z.x=x;return z}
const snapshot=g=>JSON.parse(JSON.stringify(serializeGame(g)))
const resumegame=g=>deserializeGame(snapshot(g))
state.unlockedLevels=LEVELS.length
frame(100)
state.screen='levels';frame(130)
for(let l=0;l<LEVELS.length;l++){
 enterLevel(l);frame(170);state.codexOpen=true;state.eggUnlocked=true
 for(let i=0;i<previewTabCount();i++){state.previewPage=i;must(previewTabIds(i).length<=16,'too many');frame(200+i*10)}
 state.codexOpen=false
}
console.log('menus, codex pages OK')
let total=0,instances=0
for(let d of ['normal','easy','nightmare']){
 currentBattleDifficulty=d;
 const seen=new Set()
 for(let [li,l] of LEVELS.entries()){
 const g=game(li);let bosses=0
 must(g.waves.length===l.legacyWaves.length,'count')
 must(new Set(LEVELS.map(l=>l.elite)).size===LEVELS.length,'elite')
 for(let id of l.roster){must(ZOMBIES[id],id);seen.add(id)}
 for(let [i,w] of g.waves.entries()){
 must(w.spawns.length>0 && (!!w.final)===(i===g.waves.length-1),'final')
 must(w.final||w.gapAfter>0,'gap')
 for(let [j,[id,r,t]] of w.spawns.entries()){
 must(l.roster.includes(id)&&r>=0&&r<5&&Number.isInteger(r)&&t>=0&&(!j||w.spawns[j-1][2]<=t),'spawn')
 if(ZOMBIES[id].boss){bosses++;must((id===l.boss && w.final)||(li===6&&id==='bossfrost'&&i===19),'boss')}
 }
 startWave(g,i);updateWaves(g,.1);let h=resumegame(g)
 must(h.campaign===2 && h.spawnIndex===g.spawnIndex && h.waveIndex===i && h.difficulty===d,'save')
 updateWaves(h,100);must(h.waveSpawnDone&&h.spawnIndex===w.spawns.length,'spawn finish')
 for(let z of h.zombies)drawZombieEntity(ctx,h,z)
 total++;instances+=w.spawns.length
 g.zombies=[];g.easterEggs=[]
 }
 must(bosses===(li===6?2:1),'boss count')
 const old=snapshot(g);delete old.campaign;old.waveIndex=0;old.spawnIndex=1
 const legacy=resumegame(deserializeGame(old));must(legacy.campaign===1 && JSON.stringify(legacy.waves)===JSON.stringify(buildDifficultyWaves(l.legacyWaves,d)),'legacy')
 }
 must(seen.size===Object.keys(ZOMBIES).length,'all enemies')
}
console.log(total,'waves',instances,'spawns and checkpoints OK')
currentBattleDifficulty='normal'
for(let id of ['tallnut','sunflower']){
 let g=game(),p=put(g,id),z=enemy(g,'polevault',2,cellX(2)+66);updateZombies(g,.02);must(z.vaulting===(id==='sunflower'),'vault')
}
{let g=game(),p=put(g,'splitpea');let z=enemy(g,'cone');updatePlants(g,.8);z.dying=true;for(let i=0;i<120;i++)updatePlants(g,1/30);must(!g.b4.shots.length,'stray shots')}
{let g=game(),p=put(g,'explodenut');p.b4FuseT=.11;b4Ensure(g).ice.push({row:0,col:3});let h=resumegame(g);must(h.plants[0].b4FuseT===.11&&h.b4.ice.length===1,'fuse/ice');updatePlants(h,.15);must(!h.grid[2][2],'explosion')}
{let g=game(),p=put(g,'empeach'),a=['discotron','zomboni','robocone','bosszomboss','mummy'].map(id=>enemy(g,id,2,cellX(2)+32));triggerEmp(g,p);must(a.slice(0,4).every(z=>z.stunTimer>0)&&!a[4].stunTimer,'emp')}
{let g=game(),p=put(g,'moonflower');p.frozenT=1;must(!b4MoonAuraAt(g,2,3),'aura');p.frozenT=0;must(b4MoonAuraAt(g,2,3),'aura2')}
{let g=game(),p=put(g,'electriccurrant'),q=put(g,'electriccurrant',2,3),z=enemy(g,'cone',2,cellX(3)+60);q.frozenT=1;updatePlants(g,.3);must(!z.b4GridSlowT,'frozen zap');q.frozenT=0;updatePlants(g,.3);must(z.b4GridSlowT>0,'live zap')}
{let g=game(),z=enemy(g,'cone',0,60);charmZombie(g,z);let before=g.mowers[0].state;updateMowers(g,.02);must(g.mowers[0].state===before,'charm mower');g.waveIndex=g.waves.length-1;g.waveSpawnDone=true;state.screen='playing';for(let i=0;i<18;i++)updateGame(g,1/30);must(state.screen==='won','charm win')}
console.log('mechanics OK')
