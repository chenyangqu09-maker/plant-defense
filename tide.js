/* 潮汐灯塔 — load after game5, before the campaign builds waves and restores saves. */
(() => {
  'use strict';
  LEVELS.push({id:'frontyard-9', short:'第九关', difficulty:3, waves:[],
    prepTime:30, firstSkySun:2.6, skySunMin:5.8, skySunMax:8.2, scene:'tide',theme:'tide'});

  // id, name, base health, armour, speed, bite, codex, uniform, highlight
  const crew = [
    ['brine','盐滩水手',230,0,19,82,'涨潮时步速提升','#256b88','#8be6eb'],
    ['surfskate','滑浪小鬼',165,0,31,52,'顺潮高速滑行','#ca542c','#ffc44a'],
    ['limpet','藤壶盾兵',350,430,15,76,'脱壳后加速','#65748f','#f7dfb7'],
    ['conch','海螺号手',420,0,17,60,'吹号催促友军','#a04d5c','#ffbc77'],
    ['lanternfish','灯笼鱼僵尸',330,0,20,74,'闪光干扰前排','#215a73','#edfa83'],
    ['breakwater','破浪骑士',880,620,16,115,'蓄力冲锋，破甲可打断','#135571','#6affdf'],
    ['pearlnurse','珍珠医师',395,0,16,55,'治疗受伤同伴','#aa6297','#fff1fa'],
    ['urchin','海胆刺客',375,0,23,86,'阵亡刺伤近邻植物','#644693','#dfa4ff'],
    ['inkpot','墨囊术士',510,0,17,66,'泼墨封锁远程输出','#473771','#dc95cc'],
    ['crabguard','巨钳卫士',675,260,16,98,'夹击高血量防线','#ac362f','#ff9058'],
    ['stormray','雷鳐使者',570,0,18,72,'电击同列相邻植物','#2957ab','#98dfff'],
    ['reefsmith','珊瑚工匠',495,160,17,55,'修复未碎的护甲','#9d4643','#ffae91'],
    ['whalebell','鲸钟力士',1420,260,12,126,'半血敲钟，群体狂暴','#2e475e','#e5b357'],
    ['saltarcher','盐晶弩手',475,0,16,60,'射击本行前排','#245865','#a8f5ff'],
    ['bosstide','深海潮王',4350,2400,14,0,'浪击前排，破甲袭两行','#1a355b','#ffd676']
  ];
  for(const [id,name,hp,armor,speed,bite,zshort,coat,trim] of crew){
    ZOMBIES[id]={id,name,hp,armor,speed,bite,zshort,desc:zshort,coat,trim,
      tide:true,armorType:armor?'reef':null,score:Math.round((hp+armor)/20)};
  }
  Object.assign(ZOMBIES.bosstide,{boss:true,big:true,bossName:'深海潮王',bossColor:'#63f3dc',
    bossSub:'红线预告浪击，珊瑚甲破碎后同时攻击两行',bossTag:'潮汐灯塔 · 终潮',
    firstSkill:4,skillEvery:8,enrageAt:.5,enrageSpeed:1.15,score:350});
  PREVIEW_ZOMBIE_TABS.push(crew.map(c=>c[0]));

  // Two plants per tab. Keep all definitions available in every level.
  const garden=[
    ['shellorchid','锥贝兰','攻击',150,5,295,1.55,32,'破甲直射','本行直射，命中护甲时造成三倍伤害','#46c9c7','#b9fff6'],
    ['glowiris','辉光鸢尾','攻击',175,6,275,1.85,39,'追击残血','锁定本行或邻行生命最低的目标，半血以下双倍伤害','#9177ec','#e6caff'],
    ['coralmelon','珊瑚瓜','投手',250,8,340,3.1,94,'珊瑚溅射','抛射本行目标，对周围一格内敌人造成一半伤害','#f56e57','#ffd599'],
    ['foambloom','泡沫花','爆发',125,20,260,.85,820,'泡沫爆发','种下后引爆周围九格，短暂眩晕幸存的普通敌人','#3b9ed5','#bdffff'],
    ['mangrove','红树桩','防御',100,14,2750,6,0,'扎根再生','每六秒恢复自身 150 点生命，受击时仍可恢复','#a25539','#ffb355'],
    ['oysterleaf','珍珠叶','防御',125,14,1750,5,0,'邻格护盾','每五秒为自身与上下左右植物补充 90 点护盾，不叠加','#9983b7','#fff2e4'],
    ['stillkelp','定潮藻','控制',100,9,380,1.7,12,'镇浪减速','使本行前方三个目标减速两秒，同时消除涨潮和冲锋加速','#18a68b','#a8ff94'],
    ['mistlotus','雾莲','控制',150,12,330,5,26,'雾环定身','每五秒震晕身边九格普通敌人 1.5 秒，首领仅短暂停顿','#497fbd','#b1ecff'],
    ['dawnshell','朝霞葵','经济',75,8,285,14,0,'日出采光','首次产出需五秒，此后每十四秒产出 35 阳光，涨潮行额外产 15','#f99147','#ffec70'],
    ['saltmint','海盐薄荷','辅助',100,9,280,4,0,'净化治疗','每四秒净化周围九格的停攻和冻结，治疗其中受损最重的一株 85 点','#3ca778','#bdf7e8']
  ];
  for(const [id,name,tags,cost,cooldown,hp,interval,damage,short,desc,base,light] of garden){
    PLANTS[id]={id,name,tags,cost,cooldown,hp,interval,damage,attack:damage>0,short,desc,base,light,tide:true};
    PLANT_ORDER.push(id);
    FOURTH_BATCH_SET.add(id);
    PLANT_TABS[PLANT_ROLES.findIndex(r=>r.tags.includes(tags))].push(id);
  }
  Object.assign(PLANTS.dawnshell,{firstProduce:5,sunValue:35});
  PLANT_ROLES.forEach((r,i)=>TAB_LABELS[i]=r.label+' '+PLANT_TABS[i].length);

  // Derive tides from battle time, including the quiet interval after a wave.
  // No wall clock: pausing and reloading preserve the warning exactly.
  function tidePhase(g){
    if(g.levelDef.scene!=='tide'||g.waveIndex<2) return null;
    const w=g.waves[g.waveIndex], elapsed=g.waveElapsed+(g.waveSpawnDone&&!w.final?w.gapAfter-g.waveGap:0);
    const cycle=w.final?Math.floor(elapsed/18):0, t=elapsed-cycle*18;
    if(t<3 || t>=11) return null;
    const row=(w.spawns[0][1]+2*cycle)%5;
    return {rows:g.waveIndex>=14?[row,(row+2)%5]:[row],warn:t<5,t};
  }
  const pX=p=>cellX(p.col)+CELL_W/2;
  const near=(p,q)=>Math.max(Math.abs(p.col-q.col),Math.abs(p.row-q.row))<=1;
  const hostile=z=>!z.charmed&&!z.dying&&!zombieIsSubmerged(z)&&z.x<796&&!(z.bossMistT>0);
  const flash=(g,x,r,color,n=6)=>spawnBurst(g,x,rowCenterY(r)-18,n,[color,'#fffce3'],
    {radial:true,spread:66,up:55,gravity:110,sizeMin:2,sizeMax:4,lifeMin:.18,lifeMax:.4,cross:true});
  function ray(g,p,z,color,arc=false){
    (g._rays ||= []).push({x:pX(p),y:rowCenterY(p.row)-13,tx:z.x,ty:rowCenterY(z.row)-(z.flying?45:14),color,t:.19,arc});
  }
  const oldSystems=updateFourthSystems;
  updateFourthSystems=function(g,dt){
    oldSystems(g,dt);
    if(g._rays)g._rays=g._rays.filter(s=>(s.t-=dt)>0);
    const phase=tidePhase(g);
    for(const z of g.zombies){
      if(z.tideLock>0) z.tideLock=Math.max(0,z.tideLock-dt);
      if(!z.def.tide) continue;
      z.riding=!!(phase&&!phase.warn&&phase.rows.includes(z.row)&&!z.charmed&&!z.def.boss);
      for(const k of ['hornT','rushT','rageT'])if(z[k]>0)z[k]=Math.max(0,z[k]-dt);
    }
  };
  const oldSpeed=batch4ZombieSpeedMul,oldBite=batch4ZombieBiteMul;
  batch4ZombieSpeedMul=function(z){
    let m=oldSpeed(z);
    if(!z.def.tide || z.charmed)return m;
    if(z.type==='limpet'&&z.armor<=0)m*=1.55;
    if(z.tideLock>0)return m;
    return m*Math.min(2.65,(z.riding?(z.type==='surfskate'?1.66:1.28):1)*
      (z.hornT>0?1.2:1)*(z.rushT>0&&z.armor>0?2.5:1));
  };
  batch4ZombieBiteMul=z=>oldBite(z)*(z.rageT>0&&!z.charmed?1.35:1);
  const oldAbsorb=eggShieldAbsorb;
  eggShieldAbsorb=function(g,p,d){
    if(p?.pearl>0 && d>0){
      const used=Math.min(p.pearl,d);
      p.pearl-=used;d-=used;
    }
    return oldAbsorb(g,p,d);
  };
  const oldInit=initFourthPlantRuntime;
  initFourthPlantRuntime=function(p,d){
    oldInit(p,d);
    if(!d.tide)return;
    if(d.sunValue)p.prodT=d.firstProduce;
    else p.shootT=d.id==='foambloom'?d.interval:d.id==='mangrove'?6:.35;
  };
  const oldPlant=updateFourthPlant;
  updateFourthPlant=function(g,p,dt,x){
    const d=p.def, id=p.type;
    if(!d.tide)return oldPlant(g,p,dt,x);
    p.b4AnimT+=dt;p.b4Recoil=Math.max(0,p.b4Recoil-dt*4);
    if(id==='dawnshell'){
      p.prodT-=dt*(p.eggGoldT>0?1.43:1);
      if(p.prodT<=0){
        const phase=tidePhase(g);
        spawnSunFromPlant(g,p,d.sunValue+(phase&&!phase.warn&&phase.rows.includes(p.row)?15:0));
        p.prodT=d.interval;p.b4Recoil=1;
      }
      return;
    }
    p.shootT-=dt;
    if(p.shootT>0)return;
    p.shootT=d.interval;
    if(id==='mangrove'){
      if(p.hp<p.maxHp){p.hp=Math.min(p.maxHp,p.hp+150);flash(g,x,p.row,d.light);}
      return;
    }
    if(id==='oysterleaf'){
      for(const q of g.plants)if(!q.remove&&Math.abs(p.row-q.row)+Math.abs(p.col-q.col)<=1){
        if(!(q.pearl>0))flash(g,pX(q),q.row,d.light,3);
        q.pearl=Math.max(q.pearl||0,90);
      }
      return;
    }
    if(id==='saltmint'){
      let best=null,loss=0;
      for(const q of g.plants)if(!q.remove&&near(p,q)){
        if(q.frozenT>0||q.disruptT>0){q.frozenT=0;q.disruptT=0;flash(g,pX(q),q.row,d.light);}
        if(q.maxHp-q.hp>loss){loss=q.maxHp-q.hp;best=q;}
      }
      if(best){best.hp=Math.min(best.maxHp,best.hp+85);flash(g,pX(best),best.row,d.light);}
      return;
    }
    const radial=id==='mistlotus'||id==='foambloom';
    const targets=g.zombies.filter(z=>hostile(z)&&(radial?
      Math.abs(z.row-p.row)<=1&&Math.abs(z.x-x)<=96:
      z.x>=x-14&&Math.abs(z.row-p.row)<=(id==='glowiris'?1:0)&&(!z.flying||id==='glowiris')));
    if(!targets.length&&id!=='foambloom'){p.shootT=.095;return;}
    p.b4Recoil=1;
    targets.sort(id==='glowiris'?(a,b)=>a.hp+a.armor-b.hp-b.armor:(a,b)=>a.x-b.x);
    const z=targets[0];
    if(radial){
      for(const a of targets){
        a.stunTimer=Math.max(a.stunTimer||0,a.def.boss ? .22 : id==='mistlotus'?1.5:.85);
        damageZombie(g,a,d.damage,{kind:id==='foambloom'?'explosion':'mist',air:true});
        flash(g,a.x,a.row,d.light,3);
      }
      for(let i=-1;i<=1;i++)if(p.row+i>=0&&p.row+i<5)flash(g,x,p.row+i,d.light,10);
      if(id==='foambloom'){
        SFX.explosion();addShake(g,.14);removePlant(g,p,{ignored:true});
      }
      return;
    }
    if(id==='stillkelp'){
      for(const a of targets.slice(0,3)){
        a.slowTimer=Math.max(a.slowTimer||0,2);a.tideLock=2;a.rushT=0;
        damageZombie(g,a,d.damage,{kind:'kelp'});ray(g,p,a,d.light);
      }
    }else if(id==='coralmelon'){
      ray(g,p,z,d.light,true);flash(g,z.x,z.row,d.base,10);
      for(const a of g.zombies)if(hostile(a)&&!a.flying&&Math.abs(a.x-z.x)<=75&&Math.abs(a.row-z.row)<=1)
        damageZombie(g,a,a===z?d.damage:d.damage/2,{kind:'lob'});
    }else{
      const iris=id==='glowiris', mult=iris?(z.hp<z.maxHp/2?2:1):(z.armor>0?3:1);
      ray(g,p,z,d.light);
      damageZombie(g,z,d.damage*mult,{kind:iris?'spine':'pea',air:iris});
    }
  };

  // Status and cast clocks live on each unit so the checkpoint serializer saves them.
  function front(g,row){
    let best=null;
    for(const q of g.plants)if(!q.remove&&q.row===row&&!q.hidden&&!q.def.float&&!q.petrifiedBy&&
      (!best||q.col>best.col))best=q;
    return best;
  }
  function hurt(g,z,q,d){
    if(!q||q.remove||q.rockT>0)return;
    b4HurtPlant(g,q,d,z);flash(g,pX(q),q.row,z.def.trim);
  }
  function tideKing(g,z,dt,mul){
    z.animT+=dt*1.4;
    if(z.x>720){z.x=Math.max(720,z.x-zombieMoveSpeed(z)*mul*dt*2.5);return;}
    const rage=z.armor<=0;
    if(rage&&!z.bossEnraged){
      z.bossEnraged=true;addFloater(g,649,265,'双行浪击！','#ffc463',1.6,17);
    }
    if(z.bossCycle>=4 && !(z.surgeCast>0)){
      const block=zombieTargetPlant(g,z);
      if(!block)z.x-=zombieMoveSpeed(z)*mul*dt;
      else if((z.tideBite=(z.tideBite??0)-dt)<=0){hurt(g,z,block,220);z.tideBite=1.25;}
    }
    if(z.surgeCast>0){
      z.surgeCast-=dt;
      if(z.surgeCast<=0){
        for(const row of [z.surgeA,z.surgeB])if(row>=0){
          const q=front(g,row);
          if(q){hurt(g,z,q,215);if(q.col>0)hurt(g,z,g.grid[row][q.col-1],65);}
          for(let i=0;i<9;i++)flash(g,cellX(i)+32,row,'#70edff',4);
        }
        addShake(g,.23);
        z.bossCycle++;z.bossSkillT=rage?5.8:8;
        if(z.bossCycle%2===0&&z.bossCycle<=8){
          const a=spawnZombie(g,'limpet',z.surgeA);a.x=754;
          const b=spawnZombie(g,'surfskate',(z.surgeA+1)%5);b.x=771;
        }
      }
    }else if((z.bossSkillT-=dt)<=0){
      const rows=[0,1,2,3,4].map(i=>(2*z.bossCycle+i+2)%5).filter(r=>front(g,r));
      z.surgeA=rows[0]??2;
      z.surgeB=rage?(rows[1]??((z.surgeA+2)%5)):-1;
      z.surgeCast=2.1;SFX.warning();
    }
  }
  const oldUpdate=updateFourthZombie;
  updateFourthZombie=function(g,z,dt,mul){
    if(!z.def.tide)return oldUpdate(g,z,dt,mul);
    if(z.type==='bosstide'){tideKing(g,z,dt,mul);return true;}
    if(z.x>776)return false;
    const id=z.type;
    if(id==='brine'||id==='surfskate'||id==='limpet'||id==='urchin')return false;
    if(id==='breakwater'){
      if(z.armor<=0 || z.tideLock>0){z.wind=0;z.rushT=0;return false;}
      if(z.wind>0){
        z.wind-=dt;
        if(z.wind<=0)z.rushT=2.4;
        return true;
      }
      const q=zombieTargetPlant(g,z);
      if(z.rushT>0&&q){z.rushT=0;hurt(g,z,q,185);}
      if(!z.charged&&z.x<695&&!q){
        z.wind=1.2;z.charged=true;addFloater(g,z.x-16,rowCenterY(z.row)-38,'冲锋！','#ffe678',1.1,13);
        return true;
      }
      return false;
    }
    if(id==='whalebell'){
      if(z.belled||z.hp>z.maxHp*.5)return false;
      z.belled=true;
    }else{
      z.seaCD=(z.seaCD??(id==='crabguard'?1:3.2))-dt;
      if(z.seaCD>0)return false;
    }
    z.seaCD=7;
    const q=front(g,z.row);
    let used=false;
    if(['conch','pearlnurse','reefsmith','whalebell'].includes(id)){
      let n=0;
      for(const a of g.zombies){
        if(a.dying||a.charmed||a.def.boss||a===z||Math.abs(a.row-z.row)>1||Math.abs(a.x-z.x)>155)continue;
        if(id==='conch')a.hornT=3.6;
        else if(id==='whalebell')a.rageT=5;
        else if(id==='pearlnurse'&&a.hp<a.maxHp)a.hp=Math.min(a.maxHp,a.hp+95);
        else if(id==='reefsmith'&&a.armor>0&&a.armor<a.maxArmor)a.armor=Math.min(a.maxArmor,a.armor+125);
        else continue;
        used=true;flash(g,a.x,a.row,z.def.trim,4);if(++n>=3)break;
      }
    }else if(id==='inkpot'){
      const target=g.plants.find(p=>p.row===z.row&&!p.remove&&p.def.attack&&!p.hidden);
      if(target){target.disruptT=Math.max(target.disruptT||0,2.2);flash(g,pX(target),target.row,'#9058ca',10);used=true;}
      z.seaCD=10;
    }else if(id==='crabguard'){
      const hit=zombieTargetPlant(g,z);
      if(hit&&hit.maxHp>=800){hurt(g,z,hit,140);used=true;z.seaCD=5.5;}
    }else if(q){
      if(id==='lanternfish'){
        if(Math.abs(z.x-pX(q))<165){q.disruptT=Math.max(q.disruptT||0,1.6);flash(g,pX(q),q.row,z.def.trim);used=true;}
      }else if(id==='stormray'){
        for(const r of [z.row-1,z.row,z.row+1])if(g.grid[r])hurt(g,z,g.grid[r][q.col],72);
        used=true;z.seaCD=9;
      }else if(id==='saltarcher'){
        hurt(g,z,q,105);used=true;
        ray(g,q,z,z.def.trim);
      }
    }
    if(used)flash(g,z.x,z.row,z.def.trim);
    else z.seaCD=.65;
    return false;
  };
  const oldDeath=batch4OnZombieDeath;
  batch4OnZombieDeath=function(g,z,o){
    if(z.type==='urchin'&&!z.charmed&&o?.cause!=='mower'){
      for(const p of g.plants)if(p.row===z.row&&Math.abs(pX(p)-z.x)<82)hurt(g,z,p,62);
      flash(g,z.x,z.row,z.def.trim,9);
    }
    oldDeath(g,z,o);
  };

  // Hand-pixelled silhouettes, the same atlases drive portraits and combat.
  const ink='#152334',cream='#fff9d7',leaf='#2a8856',mint='#85df83';
  function orb(p,x,y,r,c){
    p.ell(x,y,r,r,c);p.set(x-1,y-1,cream);
  }
  function flower(p,id,f){
    const {base:b,light:l}=PLANTS[id], y=10-f;
    p.rect(8,10,3,10,leaf);
    p.ell(5,18,4,2,leaf);p.ell(13,19,4,2,leaf);
    p.line(2,17,7,18,mint);p.line(11,18,15,18,mint);
    if(id==='mangrove'){
      p.rect(3,6,12,12,b);p.rect(4,6,3,11,'#c76b3c');p.rect(11,7,2,12,'#713a34');
      for(const x of [3,7,12])p.line(x,14,x-2,20,b);
      p.ell(9,6,6,2,l);p.ell(9,6,4,1,b);
      p.ell(6,3+f,3,2,mint);p.ell(11,3,2,2,leaf);
    }else if(id==='coralmelon'){
      p.ell(9,12,7,6,b);
      for(const x of [4,9,14]){
        const h=x===9?2:4+f;
        p.rect(x-1,h,2,7,b);p.rect(x-2,h,4,2,l);p.set(x+1,h+3,l);
      }
      p.rect(4,13,2,2,l);p.rect(13,13,2,2,l);
    }else if(id==='shellorchid'){
      for(const [x,v] of [[5,5],[4,12],[10,4],[9,15]])p.ell(x,v,3,3,l);
      p.ell(8,y,5,5,b);p.rect(11,y-2,4,5,l);p.rect(14,y-1,f?2:3,3,cream);p.rect(12,y-2,1,5,'#32869c');
    }else if(id==='stillkelp'||id==='saltmint'){
      for(let i=0;i<3;i++){
        const x=4+i*5,top=i===1?2:5;
        for(let k=top;k<17;k++){
          const off=Math.round(Math.sin(k*.56+f*1.1+i));
          p.rect(x+off-1,k,3,b);p.set(x+off-1,k,l);
        }
        if(id==='saltmint')p.ell(x,top+1,3,2,l);
      }
      p.ell(9,12,5,4,id==='stillkelp'?l:b);
      if(id==='saltmint'){p.rect(7,3,5,2,cream);p.rect(9,2,1,4,cream);}
    }else if(id==='oysterleaf'){
      for(const [x,v] of [[4,9],[6,6],[9,5],[12,6],[14,9]]){p.ell(x,v,3,4,b);p.line(x,v-2,9,13,l);}
      orb(p,9,10+f,5,l);p.ell(9,15,7,3,b);p.rect(4,14,10,1,l);
    }else if(id==='foambloom'){
      for(const [x,v,r] of [[4,9,3],[12,6,4],[5,4,2],[14,13,3],[6,14,3]])orb(p,x,v+f,r,l);
      p.ell(9,y,5,5,b);p.rect(6,y-3,3,1,l);
    }else{
      if(id==='dawnshell'){
        for(let i=0;i<10;i++)p.ell(9+Math.cos(i*.628)*6,10+Math.sin(i*.628)*6,2,2+f,b);
      }else{
        for(let i=-1;i<=1;i++){
          p.ell(9+i*5,(i===0?6:9)+f,3,5,b);
          p.line(9+i*5,4+f+Math.abs(i)*3,9,11,l);
        }
        if(id==='mistlotus')for(const x of [4,9,14])p.ell(x,15,3,2,l);
        else {p.ell(4,14,3,2,b);p.ell(14,14,3,2,b);orb(p,9,3+f,2,cream);}
      }
      p.ell(9,10,5,5,l);
    }
    const eyeY=id==='mangrove'||id==='coralmelon'||id==='saltmint'||id==='stillkelp'?11:9;
    const ex=id==='shellorchid'?6:7;
    for(const x of [ex,ex+4]){p.rect(x,eyeY,2,3,ink);p.set(x,eyeY,cream);}
    p.set(ex+3,eyeY+3,ink);p.outline(ink);
  }
  for(const [id] of garden)PLANT_SPR[id]=[0,1].map(f=>makeSprite(18,22,p=>flower(p,id,f)));

  function sailor(p,frame,id,broken=false){
    const {coat:b,trim:l}=ZOMBIES[id], step=frame==='walk2'?1:0;
    const fin=(x,y,w,c)=>{for(let i=0;i<w;i++)p.rect(x+i,y-i,1,2*i+1,c);};
    if(id==='bosstide'){
      const gold=broken?'#ff7949':l, blue=broken?'#732d55':b;
      for(let i=0;i<5;i++){
        const x=8+i*5;
        p.rect(x,24,4,11+(i+step)%3,blue);p.rect(x-2,34+(i+step)%3,5,2,'#458990');
        p.rect(x,28,2,4,'#41bab5');
      }
      p.ell(19,21,13,10,blue);p.ell(18,13,9,8,'#71bbb4');
      for(const x of [8,27]){p.ell(x,20,6,5,blue);p.ell(x,18,5,3,gold);p.rect(x-3,17,5,1,cream);}
      for(const x of [13,20]){p.ell(x,13,3,3,ink);p.rect(x-2,12,3,2,broken?'#ff8159':'#affffd');}
      p.rect(13,17,9,2,ink);p.rect(15,17,2,1,cream);p.rect(20,17,1,2,cream);
      p.rect(9,7,18,3,gold);for(const x of [10,17,24])p.rect(x,2+(x===17?0:2),3,5,gold);
      orb(p,18,7,2,'#fa5557');orb(p,18,24,4,gold);orb(p,18,24,2,broken?'#ff432f':'#27cacb');
      p.rect(4,9,2,25,gold);p.rect(1,10,8,2,gold);for(const x of [1,4,7])p.rect(x,4+step,2,6,gold);
      p.outline(ink);return;
    }
    if(id==='urchin')for(let i=0;i<14;i++)p.line(11,12,Math.round(11+10*Math.cos(i*.45)),Math.round(12+11*Math.sin(i*.45)),l);
    if(id==='stormray'){fin(13,13,8,b);p.line(18,10,20,6,l);}
    if(id==='whalebell'||id==='crabguard')p.ell(12,18,8,8,b);
    z2Body(p,frame,'#91c9ac',b,'#1b3e56','#335676','#1c3347');
    z2Eyes(p,frame,'#5b847b');
    p.rect(6,14,10,2,l);p.rect(7,21,8,1,l);
    switch(id){
      case 'brine':
        p.rect(5,4,10,3,cream);p.rect(7,3,8,2,cream);p.rect(4,6,11,1,b);p.set(9,4,b);break;
      case 'surfskate':
        p.rect(4,5,12,2,l);p.line(14,6,20,8+step,b);p.ell(11,28,10,1.6,l);p.rect(1,26,3,2,b);break;
      case 'limpet':
        p.ell(10,5,6,3,b);p.rect(4,6,11,1,l);
        if(!broken){p.ell(5,19,5,7,b);for(const [x,y] of [[4,16],[7,19],[4,22]])orb(p,x,y,2,l);}break;
      case 'conch':
        p.ell(13,6,4,3,l);p.rect(3,13,5,2,l);fin(1,14,5,l);p.ell(3,15,2,4,b);p.rect(2,12,1,5,l);break;
      case 'lanternfish':
        p.line(12,6,9,1,b);p.rect(3,1,7,1,l);p.line(3,1,2,5,l);orb(p,2,6+step,2,l);fin(13,9,5,b);break;
      case 'breakwater':
        p.ell(10,5,6,4,b);p.rect(4,6,12,2,l);p.line(13,3,20,1+step,l);p.line(13,4,20,3,l);
        if(!broken){p.rect(2,14,7,10,b);p.rect(3,15,5,6,l);p.rect(5,14,1,9,cream);}
        p.line(1,24,20,12,cream);fin(0,24,3,l);break;
      case 'pearlnurse':
        p.rect(5,2,10,5,l);p.rect(8,4,5,1,b);p.rect(10,2,1,5,b);orb(p,4,18+step,4,l);p.rect(4,16+step,1,5,b);p.rect(2,18+step,5,1,b);break;
      case 'urchin':
        p.ell(13,19,5,5,b);for(const x of [9,13,17])p.line(x,20,x+2,15,l);break;
      case 'inkpot':
        p.ell(10,4,7,4,b);for(let i=0;i<3;i++)p.rect(13+i*2,5,2,6+i*2+step,b);
        p.rect(5,5,7,1,l);orb(p,4,19,4,'#331d50');p.rect(2,15,5,2,l);break;
      case 'crabguard':
        for(const x of [6,13]){p.rect(x,2,2,5,b);orb(p,x+1,3,2,l);}
        p.ell(5,17+step,5,5,b);p.erase(0,15+step,5,2);p.rect(2,13+step,5,1,l);p.rect(2,18+step,4,2,l);break;
      case 'stormray':
        p.rect(4,5,11,2,l);p.line(13,7,19,3,l);p.line(4,12,1,17,l);p.rect(1,17,5,1,cream);p.line(5,18,2,23,l);break;
      case 'reefsmith':
        p.ell(10,5,6,3,l);p.rect(4,6,12,1,b);
        p.rect(3,9,2,15,'#9f6c39');p.rect(0,8,7,4,b);p.rect(1,8,5,1,l);p.rect(16,13,3,10,l);p.rect(14,16,7,2,l);break;
      case 'whalebell':
        p.ell(11,5,8,4,b);p.rect(4,6,13,1,l);p.rect(4,17,9,6,l);p.ell(8,17,4,3,l);p.rect(2,22,13,2,l);p.rect(7,24,3,2,cream);break;
      case 'saltarcher':
        p.ell(10,5,6,3,b);p.rect(5,5,9,1,l);p.line(6,12,2,18,l);p.line(2,18,6,24,l);p.rect(6,13,1,11,cream);p.rect(1,17,11,2,b);fin(0,18,3,l);break;
    }
    p.outline(ink);
  }
  const bare={};
  for(const [id] of crew){
    const boss=id==='bosstide';
    const make=broken=>z4Set((p,f)=>sailor(p,f,id,broken),boss?36:22,boss?39:31);
    Z4_SPR[id]=make(false);
    if(boss||id==='breakwater'||id==='limpet')bare[id]=make(true);
  }
  const oldPick=pickFourthZombieSprite,oldScale=fourthZombieScale;
  pickFourthZombieSprite=(z,eating)=>z.armor<=0&&bare[z.type]?bare[z.type]:oldPick(z,eating);
  fourthZombieScale=(z,base)=>({surfskate:2.2,breakwater:3.45,whalebell:3.65,urchin:2.65,bosstide:3.65}[z.type]||oldScale(z,base));

  // A tiled breakwater at dusk. The light sweeps outside the playfield.
  SCENE_BUILDERS.tide=function(c,rnd){
    const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
    const sea=c.createLinearGradient(0,76,0,600);
    sea.addColorStop(0,'#508595');sea.addColorStop(.42,'#1c546b');sea.addColorStop(1,'#102d49');
    rect(0,0,800,600,sea);
    for(let i=0;i<430;i++){
      const x=Math.floor(rnd()*800),y=Math.floor(rnd()*490)+94;
      rect(x,y,5+Math.floor(rnd()*24),2,i%3?'#c1ffff30':'#12395255');
    }
    for(let i=0;i<12;i++){
      const x=i*78-40,y=522+Math.round(Math.sin(i*3)*11);
      rect(x,y,76,53,'#143444');rect(x+4,y,66,5,'#4a9198');rect(x+12,y-7,47,9,'#336071');
    }
    // Striped lighthouse, balcony rail, lantern and cliff stairs.
    for(let j=0;j<25;j++){
      const w=17+Math.floor(j*.65);
      rect(62-w,213+j*9,w*2,9,j%9<4?'#e9dac0':'#b65342');
      rect(61+Math.floor(w*.35),213+j*9,Math.ceil(w*.64),9,'#34283d44');
      if(j%7===2)rect(53,213+j*9,10,15,'#142c42');
    }
    rect(34,205,56,12,ink);rect(40,169,44,37,ink);rect(44,172,36,29,'#f9a749');
    rect(50,174,24,24,'#ffe695');rect(58,174,8,24,cream);
    for(let i=0;i<8;i++){rect(59-3*i,144+i*3,6+6*i,3,'#bc4939');rect(29+i*9,196,3,12,ink);}
    rect(29,194,66,3,ink);rect(32,167,60,4,ink);rect(61,132,3,14,ink);
    for(let j=0;j<6;j++)rect(8-j*4,422+j*13,99+j*8,14,j%2?'#24495e':'#325663');
    rect(143,105,590,424,'#112c34');rect(146,108,584,418,'#ba9768');
    for(let r=0;r<5;r++)for(let col=0;col<9;col++){
      const x=cellX(col),y=cellY(r),even=(r+col)%2;
      rect(x,y,64,82,'#224857');rect(x+1,y+1,62,80,even?'#427972':'#50887e');
      rect(x+2,y+1,60,2,'#a4ceae52');rect(x+1,y+78,62,3,'#193a4544');
      for(let k=0;k<9;k++)rect(x+3+Math.floor(rnd()*48),y+6+Math.floor(rnd()*69),4+Math.floor(rnd()*7),2,'#c0efe11d');
      rect(x+4,y+5,3,3,'#234a53');rect(x+4,y+5,2,1,'#e1d5a3');
    }
    for(let r=0;r<5;r++){
      const y=rowCenterY(r);
      rect(746,y+17,42,5,'#20334a');rect(756,y-1,22,18,'#ec7549');
      rect(756,y+6,22,5,cream);rect(765,y-12,4,11,ink);rect(763,y-17,8,6,'#ffd46f');
    }
    sceneVignette(c,'rgba(8,20,48,.35)');
  };
  const oldGround=drawFourthGroundFX, oldFX=drawFourthFX;
  drawFourthGroundFX=function(c,g){
    oldGround(c,g);
    if(g.levelDef.scene!=='tide')return;
    const phase=tidePhase(g);
    c.save();
    c.fillStyle='rgba(255,238,138,.25)';
    const y=183+Math.sin(g.clock*.8)*66;
    c.beginPath();c.moveTo(64,186);c.lineTo(145,y-23);c.lineTo(145,y+23);c.fill();
    for(const r of phase?.rows||[]){
      const y=cellY(r);
      c.fillStyle=phase.warn?'rgba(106,230,255,.12)':'rgba(35,175,229,.43)';
      c.fillRect(GRID_X,y,GRID_W,82);
      c.fillStyle='#9effff';c.fillRect(GRID_X,y+78,GRID_W,2);
      for(let x=GRID_X+62-(g.clock*(phase.warn?26:88))%56;x<718;x+=56){
        for(let i=0;i<5;i++)c.fillRect(Math.floor(x)+i*2,y+67-i*2,3,3),c.fillRect(Math.floor(x)+i*2,y+67+i*2,3,3);
      }
      drawText(c,phase.warn?'涨潮 '+Math.ceil(5-phase.t):'急流',766,y+35,13,cream,{align:'center',stroke:'#09597a',strokeWidth:4});
    }
    c.restore();
  };
  drawFourthFX=function(c,g){
    oldFX(c,g);
    c.save();
    for(const s of g._rays||[]){
      c.globalAlpha=Math.max(0,s.t/.19);c.strokeStyle=s.color;c.lineWidth=2.5;
      c.beginPath();c.moveTo(s.x,s.y);
      if(s.arc)c.quadraticCurveTo((s.x+s.tx)/2,s.y-102,s.tx,s.ty);
      else c.lineTo(s.tx,s.ty);
      c.stroke();c.fillStyle=cream;c.fillRect(s.tx-3,s.ty-3,6,6);
    }
    c.globalAlpha=1;
    for(const p of g.plants)if(!p.remove&&p.pearl>0){
      c.fillStyle='#332f55';c.fillRect(pX(p)-18,rowCenterY(p.row)+25,36,5);
      c.fillStyle='#bdefff';c.fillRect(pX(p)-17,rowCenterY(p.row)+26,34*p.pearl/(p.type==='brassroot'?180:90),3);
    }
    for(const z of g.zombies){
      if(z.dying||z.charmed||!z.def.tide)continue;
      if(z.wind>0||z.rushT>0||z.hornT>0||z.rageT>0){
        c.fillStyle=z.rageT>0?'#ff8b63':z.wind>0?'#ffd66c':'#bcfff1';
        for(let i=0;i<3;i++)c.fillRect(z.x+16-i*6,rowCenterY(z.row)+10+i*6,10+i*4,3);
      }
      if(z.surgeCast>0)for(const row of [z.surgeA,z.surgeB])if(row>=0){
        c.fillStyle='rgba(231,63,61,.19)';c.fillRect(GRID_X,cellY(row),GRID_W,81);
        c.fillStyle='#ff8267';
        for(const offset of [2,77])c.fillRect(GRID_X,cellY(row)+offset,GRID_W,3);
        const q=front(g,row);
        if(q)c.strokeStyle='#ffdf9b',c.lineWidth=3,c.strokeRect(cellX(q.col)+3,cellY(row)+6,58,70);
        drawText(c,'浪击 '+z.surgeCast.toFixed(1),403,rowCenterY(row)+4,16,'#fff4ce',{align:'center',stroke:'#792732',strokeWidth:5});
      }
    }
    c.restore();
  };
})();
