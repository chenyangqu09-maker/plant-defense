const must=(b,m)=>{if(!b)throw Error(m)}
const base=['sunflower','peashooter','wallnut','twinsunflower','explodenut','splitpea','aloe','toadstool']
const put=(g,id,r,c)=>placePlant(g,{def:PLANTS[id]},r,c);
let data={};localStorage.getItem=k=>data[k]||null;localStorage.setItem=(k,v)=>data[k]=v;localStorage.removeItem=k=>delete data[k]
state.unlockedLevels=8;state.levelIndex=7;state.selected=base.slice();saveProgress()
let t=createGame(base,7);state.game=t;state.screen='playing';startWave(t,17);updateWaves(t,.05);saveCheckpoint(t);restoreCampaignProgress();must(state.unlockedLevels===8&&state.levelIndex===7&&state.checkpoint?.waveIndex===17,'level8 restore')
resumeBattle();must(state.game.levelIndex===7&&state.game.waveIndex===17,'resume')
console.log('8th level reload OK')
for(let type of Object.keys(PLANTS)){
 let g=createGame(base,0),p=put(g,type,1,2)
 for(let i=0;i<12;i++)updatePlants(g,.033)
 if(!p.remove){let h=deserializeGame(JSON.parse(JSON.stringify(serializeGame(g))));let q=h.grid[1][2];must(q && q.type===type,'plant restore '+type)
 for(let k of ['shootT','prodT','b4FuseT','chewT','pullT','b4HitT','b4ChargeT','meleeT','shockT','healT'])if(Number.isFinite(p[k]))must(Math.abs(q[k]-p[k])<.001,type+' '+k)}
}
console.log('plant restore OK')
// Accelerated progression check: prebuilt defenses and cleanup, not a balance benchmark.
for(let li=0;li<LEVELS.length;li++){
 const g=createGame(base,li);state.game=g;state.screen='playing';g.waveGap=.02;
 for(let r=0;r<5;r++)for(const [c,id] of ['splitpea','laserbean','wintermelon','cactus','lightningreed','firepeashooter','wallnut'].entries()) if(!tombstoneAt(g,r,c))put(g,id,r,c)
 let last=-1
 for(let tick=0;tick<24500 && state.screen==='playing';tick++){
   updateGame(g,.05)
   if(g.waveIndex!==last){last=g.waveIndex;render(.05)}
   if(tick%40===0){
     for(let z of g.zombies)must(Number.isFinite(z.x+z.hp+z.armor),'bad unit '+z.type)
     if(g.waveElapsed>12)for(let z of [...g.zombies])if(!z.dying&&z.x<220)killZombie(g,z,{cause:'mower'})
   }
 }
 must(last===g.waves.length-1 && state.screen==='won','campaign route '+li);
 console.log(li+1,last+1,state.screen,g.kills,Math.floor(g.time))
}
