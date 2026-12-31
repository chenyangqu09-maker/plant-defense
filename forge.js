/* 熔钟铸造厂 — the furnace clock follows the current wave, including pause and saves. */
const Forge=(()=>{
  'use strict';
  LEVELS.push({id:'frontyard-11',short:'第十一关',difficulty:3,waves:[],scene:'forge',theme:'forge',
    prepTime:30,firstSkySun:2.6,skySunMin:5.8,skySunMax:8.2});

  // Health, armour, speed, bite, codex description, workwear and equipment.
  const crew=[
    ['apprentice','铸铁学徒',275,0,19,82,'过热时攻击更强','#795142','#ffd77d'],
    ['coalimp','煤球小鬼',170,0,32,57,'受热后窜行','#483544','#ff8055'],
    ['riveter','铆钉铁卫',355,425,15,84,'铁甲可被磁力菇卸下','#556b81','#bdd4ea'],
    ['slagpot','熔渣工',455,0,20,74,'倒下时烫伤身旁植物','#ab4d39','#ffae58'],
    ['ironrunner','飞轮快递员',350,0,26,70,'每隔数秒短促加速','#237684','#8cebe6'],
    ['cinderplate','焦钢盾兵',515,385,15,94,'破盾后双倍啃咬','#643950','#f09873'],
    ['bellwarden','熔钟监工',1120,660,16,108,'敲钟催攻，泄压可打断','#962f33','#ffd368'],
    ['fanworker','鼓风师',500,0,17,65,'周期性推动同伴前进','#327579','#b5fff0'],
    ['arcwelder','电焊匠',540,120,16,70,'焊花使前排短暂停攻','#345074','#a7e9ff'],
    ['pliers','长钳工',625,210,17,89,'远距离夹击前排','#874335','#e4d2b4'],
    ['oilsmith','油壶匠',480,0,19,72,'润滑同行机械并解缓速','#42715c','#dbf479'],
    ['kilnram','冲炉机',1320,540,14,100,'蓄力撞击，电磁可瘫痪','#65484a','#ff8834'],
    ['ashcaller','灰烬祭司',580,0,17,64,'从炉口召来两名小鬼','#6d476d','#fac1ff'],
    ['clockguard','发条卫士',750,290,16,82,'半血时停步修复一次','#9a5c28','#ffdf91'],
    ['bossfoundry','熔心钟王',5250,2950,14,0,'钟锤砸列，破甲后双锤','#66343c','#ffce61']
  ];
  for(const [id,name,hp,armor,speed,bite,zshort,coat,trim] of crew)
    ZOMBIES[id]={id,name,hp,armor,speed,bite,zshort,desc:zshort,coat,trim,forge:true,
      armorType:armor?'kiln':null,score:Math.round((hp+armor)/20)};
  Object.assign(ZOMBIES.bossfoundry,{boss:true,big:true,bossName:'熔心钟王',bossColor:'#ffc058',
    bossTag:'熔钟铸造厂 · 终锤',bossSub:'红框标记落锤列，开阀保护该行，破甲后双锤齐落',
    firstSkill:4,skillEvery:8,enrageAt:.5,enrageSpeed:1.18,score:450});
  PREVIEW_ZOMBIE_TABS.push(crew.map(e=>e[0]));
  for(const id of ['riveter','cinderplate','clockguard','bellwarden'])METAL_ARMOR_SET.add(id);
  for(const id of ['ironrunner','arcwelder','kilnram','clockguard'])EMP_TARGET_SET.add(id);

  const seeds=[
    ['rivetpine','铆钉松','攻击',150,6,300,1.45,35,'双段穿甲','直击本行首敌，若有护甲则追加一枚造成 45 点伤害的松针','#409462','#e8dda4'],
    ['bellvine','回声藤','攻击',200,7,315,1.8,47,'回声弹射','同一行连续弹射三次，对前三个目标分别造成 47、32、21 点伤害','#9060b5','#fac5ff'],
    ['emberpear','炉火梨','投手',225,9,300,3,88,'熔渣飞溅','命中本行首敌并溅射九格，对过热敌人额外造成一半伤害','#e66138','#ffdd63'],
    ['quenchpod','淬火荚','爆发',125,22,270,.8,800,'全行淬火','引爆本行并使敌人短暂眩晕，过热目标额外受到一次 400 点伤害','#3488b8','#bffffd'],
    ['brassroot','铜皮萝卜','防御',100,13,2400,5,0,'受击镀铜','每五秒检查生命，若有损失就获得 180 点临时护盾，不叠加','#b56940','#ffe3a2'],
    ['anvilbud','铁砧芽','防御',150,12,1950,2.4,95,'重锤阻截','重击前方近处的第一个敌人并短暂眩晕','#62799a','#f9b84f'],
    ['frostvalve','霜阀草','控制',125,9,380,2.2,17,'自动降温','抑制本行过热，并减速前方两名敌人。手动阀门可留给其他行','#2a909e','#bdfaff'],
    ['gearfern','齿轮蕨','控制',150,10,330,4.8,32,'卡住齿轮','打击前方三个目标，机械敌人眩晕更久','#77883c','#eff08c'],
    ['sunbell','金钟花','经济',75,8,310,13,0,'双响产光','五秒后产出 25 阳光，每隔十三秒再产出，偶数次产出双份','#ef993b','#fff188'],
    ['repairmoss','补炉苔','辅助',125,10,300,4,0,'双向修补','每四秒为左右相邻的两株植物各恢复 90 点生命，防御类额外恢复 45 点','#439566','#baee9f']
  ];
  for(const [id,name,tags,cost,cooldown,hp,interval,damage,short,desc,base,light] of seeds){
    PLANTS[id]={id,name,tags,cost,cooldown,hp,interval,damage,attack:damage>0,short,desc,base,light,forge:true};
    PLANT_ORDER.push(id);FOURTH_BATCH_SET.add(id);PLANT_TABS[plantRoleIndex(id)].push(id);
  }
  Object.assign(PLANTS.sunbell,{firstProduce:5,sunValue:25});
  PLANT_ROLES.forEach((role,i)=>TAB_LABELS[i]=role.label+' '+PLANT_TABS[i].length);

  const px=p=>cellX(p.col)+32;
  const enemy=z=>!z.dying&&!z.charmed&&!zombieIsSubmerged(z)&&!(z.bossMistT>0);
  function spark(g,x,row,color,n=6){
    spawnBurst(g,x,rowCenterY(row)-17,n,[color,'#fff3bd'],{radial:true,spread:85,up:73,
      gravity:165,sizeMin:2,sizeMax:4,lifeMin:.18,lifeMax:.45,cross:true});
  }
  function ray(g,x,row,tx,tr,color,arc=false){
    (g._rays ||= []).push({x,y:rowCenterY(row)-13,tx,ty:rowCenterY(tr)-11,color,t:.19,arc});
  }
  function hurt(g,z,p,amount){
    if(!p||p.remove||p.rockT>0)return;
    b4HurtPlant(g,p,amount,z);spark(g,px(p),p.row,z.def.trim,4);
  }
  function cycle(g){
    if(g.levelDef.scene!=='forge'||g.waveIndex<2)return null;
    const w=g.waves[g.waveIndex];
    const elapsed=g.waveElapsed+(g.waveSpawnDone&&!w.final?w.gapAfter-g.waveGap:0);
    const round=w.final?Math.floor(elapsed/22):0,time=elapsed-round*22;
    if(time<3||time>=17)return null;
    const rows=[],lead=(w.spawns[0][1]+round)%5;
    for(let i=0;i<(g.waveIndex>=20?3:g.waveIndex>=10?2:1);i++)rows.push((lead+2*i)%5);
    const key=round*1000+g.waveIndex*10;
    const valve=(g.forgeValve??-1)-key;
    const manual=rows.includes(valve)?valve:-1;
    const cold=rows.filter(r=>r===manual||g.plants.some(p=>p.row===r&&b4Active(p,'frostvalve')));
    return {rows,key,manual,cold,hot:time>=7,left:Math.ceil((time<7?7:17)-time)};
  }
  const hit=(x,y)=>{
    const row=Math.floor((y-GRID_Y)/CELL_H);
    return row>=0&&row<5&&x>=6&&x<69&&Math.abs(y-rowCenterY(row)-8)<=28?row:-1;
  };
  const heated=(c,row)=>!!(c?.hot&&c.rows.includes(row)&&!c.cold.includes(row));
  function click(g,mx,my){
    const r=hit(mx,my);
    if(r<0||g.paused)return false;
    const c=cycle(g);
    if(!c?.rows.includes(r)){showToast(g,'第 3 波起，点亮的阀门可以降温','#ffeac7',1.4);return true;}
    if(c.manual>=0){showToast(g,'本轮已泄压，下一轮可再开阀','#ffeac7',1);return true;}
    if(c.cold.includes(r)){showToast(g,'霜阀草已控温，可选其他行','#aaffff',1);return true;}
    g.forgeValve=c.key+r;
    // A valve opened during a boss warning protects the row until that hammer lands.
    for(const z of g.zombies)if(z.type==='bossfoundry'&&z.hammerT>0)z.protectedRow=r;
    for(const z of g.zombies)if(enemy(z)&&z.row===r){
      z.furnaceHot=false;
      if(c.hot){
        z.stunTimer=Math.max(z.stunTimer||0,z.def.boss ? .4 : 1.8);
        if(z.type==='bellwarden'){z.chimeT=0;z.forgeCD=7;}
      }
    }
    for(let j=0;j<9;j++)spark(g,cellX(j)+32,r,'#82efff',4);
    SFX.click();addFloater(g,265,rowCenterY(r)-23,c.hot?'泄压 · 震晕':'提前降温','#afffff',1.2,15);
    return true;
  }

  const systems=updateFourthSystems,baseSpeed=batch4ZombieSpeedMul,baseBite=batch4ZombieBiteMul;
  updateFourthSystems=function(g,dt){
    systems(g,dt);
    if(g.levelDef.scene!=='forge')return;
    const c=cycle(g);
    for(const z of g.zombies){
      if(!z.def.forge)continue;
      z.furnaceHot=!z.charmed&&heated(c,z.row);
      for(const timer of ['sprintT','bellT','oilT'])if(z[timer]>0)z[timer]=Math.max(0,z[timer]-dt);
    }
  };
  batch4ZombieSpeedMul=function(z){
    const m=baseSpeed(z);
    if(!z.def.forge||z.charmed||z.def.boss)return m;
    return m*Math.min(2,(z.furnaceHot?(z.type==='coalimp'?1.7:1.3):1)*(z.sprintT>0?1.65:1)*(z.oilT>0?1.2:1));
  };
  batch4ZombieBiteMul=function(z){
    const m=baseBite(z);
    if(!z.def.forge||z.charmed)return m;
    return m*(z.furnaceHot?1.4:1)*(z.bellT>0?1.3:1)*(z.type==='cinderplate'&&!z.armor?2:1);
  };

  const init=initFourthPlantRuntime,plant=updateFourthPlant;
  initFourthPlantRuntime=function(p,d){
    init(p,d);
    if(!d.forge)return;
    if(d.sunValue){p.prodT=d.firstProduce;p.harvest=0;}
    else p.shootT=d.id==='quenchpod'?d.interval:.3;
  };
  updateFourthPlant=function(g,p,dt,x){
    const d=p.def,id=p.type;
    if(!d.forge)return plant(g,p,dt,x);
    p.b4AnimT+=dt;p.b4Recoil=Math.max(0,p.b4Recoil-4*dt);
    if(id==='sunbell'){
      p.prodT-=dt*eggProdMul(p)*sunRateOf(g);
      if(p.prodT<=0){
        p.prodT=d.interval;p.b4Recoil=1;
        spawnSunFromPlant(g,p,25);
        if(++p.harvest%2===0)spawnSunFromPlant(g,p,25);
      }
      return;
    }
    if((p.shootT-=dt)>0)return;
    p.shootT=d.interval;
    if(id==='brassroot'){
      if(p.hp<p.maxHp){
        p.pearl=Math.max(p.pearl||0,180);spark(g,x,p.row,d.light);
      }
      return;
    }
    if(id==='repairmoss'){
      for(const c of [p.col-1,p.col+1]){
        const q=g.grid[p.row][c];
        if(!q||q.remove||q.hp>=q.maxHp)continue;
        q.hp=Math.min(q.maxHp,q.hp+(q.def.tags==='防御'?135:90));
        ray(g,x,p.row,px(q),q.row,d.light);spark(g,px(q),q.row,d.light);
      }
      return;
    }
    const all=g.zombies.filter(z=>enemy(z)&&z.x<798);
    const line=all.filter(z=>z.row===p.row&&!z.flying&&z.x>=x-12).sort((a,b)=>a.x-b.x);
    const first=line[0];
    if(id!=='quenchpod'&&(!first||(id==='anvilbud'&&first.x-x>109))){p.shootT=.1;return;}
    p.b4Recoil=1;
    const strike=(z,amount,kind='spine')=>{
      ray(g,x,p.row,z.x,z.row,d.light);damageZombie(g,z,amount,{kind});
    };
    if(id==='rivetpine'){
      const armored=first.armor>0;
      strike(first,35);if(armored&&!first.dying)strike(first,45);
    }else if(id==='bellvine'){
      line.slice(0,3).forEach((z,i)=>{
        ray(g,i?line[i-1].x:x,p.row,z.x,z.row,d.light);damageZombie(g,z,[47,32,21][i],{kind:'sound'});
      });
    }else if(id==='emberpear'){
      ray(g,x,p.row,first.x,first.row,d.light,true);
      spark(g,first.x,first.row,d.base,11);
      for(const z of all)if(!z.flying&&Math.abs(z.x-first.x)<86&&Math.abs(z.row-p.row)<=1)
        damageZombie(g,z,(z===first?88:42)*(z.furnaceHot?1.5:1),{kind:'lob'});
    }else if(id==='quenchpod'){
      for(const z of all)if(z.row===p.row){
        z.stunTimer=Math.max(z.stunTimer||0,z.def.boss ? .25 : 1.3);
        damageZombie(g,z,800,{kind:'explosion',air:true});
        if(z.furnaceHot&&!z.dying)damageZombie(g,z,400,{kind:'explosion',air:true});
      }
      for(let j=0;j<9;j++)spark(g,cellX(j)+32,p.row,d.light,7);
      SFX.explosion();addShake(g,.14);removePlant(g,p,{ignored:true});
    }else if(id==='anvilbud'){
      first.stunTimer=Math.max(first.stunTimer||0,first.def.boss ? .12 : .55);
      spark(g,first.x,p.row,d.light);strike(first,d.damage,'thorns');
    }else if(id==='frostvalve'){
      for(const z of line.slice(0,2)){z.slowTimer=Math.max(z.slowTimer,1.35);strike(z,17,'ice');}
    }else if(id==='gearfern'){
      for(const z of line.slice(0,3)){
        z.stunTimer=Math.max(z.stunTimer||0,z.def.boss ? .22 : EMP_TARGET_SET.has(z.type)?2:.7);
        strike(z,32,'electric');
      }
    }
  };

  function front(g,z){
    return g.plants.filter(q=>!q.remove&&!q.hidden&&!q.def.float&&q.row===z.row&&px(q)<z.x)
      .sort((a,b)=>b.col-a.col)[0];
  }
  const hammerCols=z=>[z.hammerA,z.hammerB].filter(k=>k>=0);
  function king(g,z,dt,slow){
    z.animT+=dt*1.5;
    const rage=z.armor<=0;
    if(rage&&!z.bossEnraged){z.bossEnraged=true;addFloater(g,646,261,'双锤齐落！','#ffcc7f',1.5,15);}
    if(z.x>717){z.x=Math.max(717,z.x-zombieMoveSpeed(z)*slow*dt*2.5);return;}
    if(z.hammerT>0){
      z.hammerT-=dt;
      if(z.hammerT<=0){
        const c=cycle(g);
        for(const col of hammerCols(z))for(let r=0;r<5;r++){
          // Manual venting protects the entire cooled row. Only the telegraphed cells take damage.
          if(z.protectedRow===r||c?.manual===r)continue;
          hurt(g,z,g.grid[r][col],heated(c,r)?155:108);
          spark(g,cellX(col)+32,r,z.def.trim,6);
        }
        SFX.explosion();addShake(g,.35);
        z.bossCycle++;z.bossSkillT=rage?5.5:7;
        if(z.bossCycle%2===0&&z.bossCycle<=6){
          spawnZombie(g,'riveter',z.bossCycle%5);
          spawnZombie(g,'coalimp',(z.bossCycle+2)%5);
        }
      }
      return;
    }
    if(z.bossCycle>=3){
      const p=zombieTargetPlant(g,z);
      if(p){
        if((z.slam=(z.slam||0)-dt)<=0){hurt(g,z,p,240);z.slam=1.15;}
      }else z.x-=zombieMoveSpeed(z)*slow*dt;
    }
    if((z.bossSkillT-=dt)>0)return;
    const counts=Array(COLS).fill(0);
    for(const p of g.plants)if(!p.remove&&!p.hidden)counts[p.col]++;
    const order=counts.map((_,i)=>(i+z.bossCycle*3+4)%COLS).sort((a,b)=>counts[b]-counts[a]);
    z.protectedRow=cycle(g)?.manual??-1;
    z.hammerA=order[0];z.hammerB=rage?order[1]:-1;z.hammerT=2.5;SFX.warning();
  }
  const onDeath=batch4OnZombieDeath,update=updateFourthZombie;
  batch4OnZombieDeath=function(g,z,o){
    if(z.type==='slagpot'&&!z.charmed&&o?.cause!=='mower'){
      for(const p of g.plants)if(p.row===z.row&&Math.abs(px(p)-z.x)<89)hurt(g,z,p,z.furnaceHot?105:68);
      spark(g,z.x,z.row,z.def.trim,10);
    }
    onDeath(g,z,o);
  };
  updateFourthZombie=function(g,z,dt,slow){
    if(!z.def.forge)return update(g,z,dt,slow);
    const id=z.type;
    if(id==='bossfoundry'){king(g,z,dt,slow);return true;}
    if(z.x>775||['apprentice','coalimp','riveter','slagpot','cinderplate'].includes(id))return false;
    if(id==='bellwarden'&&z.chimeT>0){
      if((z.chimeT-=dt)<=0){
        for(const a of g.zombies)if(enemy(a)&&!a.def.boss&&Math.abs(a.row-z.row)<=1&&Math.abs(a.x-z.x)<200){
          a.bellT=4;spark(g,a.x,a.row,z.def.trim,4);
        }
        z.forgeCD=7;
      }
      return true;
    }
    if(id==='clockguard'){
      if(z.windup>0){
        if((z.windup-=dt)<=0){
          z.hp=Math.min(z.maxHp,z.hp+250);spark(g,z.x,z.row,z.def.trim,10);
        }
        return true;
      }
      if(z.hp<=z.maxHp*.5&&!z.repaired){z.repaired=true;z.windup=1.4;return true;}
      return false;
    }
    if(id==='kilnram'&&z.ramT>0){
      if((z.ramT-=dt)<=0){
        const q=g.grid[z.row][z.ramCol];
        if(q&&Math.abs(px(q)-z.x)<=146)hurt(g,z,q,305);
        z.forgeCD=4.8;addShake(g,.1);
      }
      return true;
    }
    z.forgeCD=(z.forgeCD??(id==='bellwarden'?1.3:id==='kilnram'?0:3))-dt;
    if(z.forgeCD>0)return false;
    z.forgeCD=7;
    if(id==='bellwarden'){
      if(cycle(g)?.manual===z.row){z.forgeCD=2;return false;}
      z.chimeT=1.8;return true;
    }
    if(id==='ironrunner'){z.sprintT=1.65;z.forgeCD=6;return false;}
    if(id==='ashcaller'){
      if(!z.called){
        z.called=true;
        for(const r of [z.row,(z.row+1)%5])spawnZombie(g,'coalimp',r);
        spark(g,z.x,z.row,z.def.trim);
      }
      return false;
    }
    if(id==='fanworker'||id==='oilsmith'){
      let n=0;
      for(const a of g.zombies){
        if(!enemy(a)||a===z||a.def.boss||a.row!==z.row||Math.abs(a.x-z.x)>175)continue;
        if(id==='fanworker'){
          if(a.eating||a.stunTimer>0||a.freezeT>0||a.ramT>0)continue;
          // Push only up to the nearest blocker. Never skip a plant or a mower.
          const q=front(g,a);
          a.x=Math.min(a.x,Math.max(q?px(q)+38:GRID_X+12,a.x-36));
        }else{
          if(!EMP_TARGET_SET.has(a.type))continue;
          a.slowTimer=0;a.oilT=4;
        }
        spark(g,a.x,a.row,z.def.trim,4);
        if(++n>=3)break;
      }
      if(!n)z.forgeCD=.65;
      return false;
    }
    const q=front(g,z);
    if(q&&id==='kilnram'&&z.x-px(q)<125){z.ramT=1.1;z.ramCol=q.col;return true;}
    if(q&&id==='arcwelder'&&z.x-px(q)<252){
      q.disruptT=Math.max(q.disruptT||0,2.2);ray(g,z.x,z.row,px(q),q.row,z.def.trim);
    }else if(q&&id==='pliers'&&z.x-px(q)<178){
      hurt(g,z,q,121);ray(g,z.x,z.row,px(q),q.row,z.def.trim);z.forgeCD=5;
    }else z.forgeCD=.4;
    return false;
  };

  // Pixel frames shared by the cards, codex and battlefield.
  const ink='#21192b',cream='#fff6d5',gold='#ffc65d',cool='#92f7ff';
  function wheel(p,x,y,r,b,l,f){
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4+f*.34;
      p.rect(x+Math.round(r*Math.cos(a))-1,y+Math.round(r*Math.sin(a))-1,2,2,l);
    }
    p.ell(x,y,r-1,r-1,b);p.ell(x,y,r-2,r-2,l);p.ell(x,y,r-3,r-3,b);
    p.rect(x-1,y-1,2,2,cream);
  }
  function seed(p,id,f){
    const {base:b,light:l}=PLANTS[id],y=11-f;
    p.rect(8,10,3,10,'#387454');
    for(const a of [-1,1]){
      p.ell(9+a*4,18,4,2,'#337c47');p.line(9+a*6,17,9+a*2,18,'#8fd978');
    }
    if(id==='rivetpine'){
      for(let i=0;i<13;i++)p.rect(9-Math.floor(i/2),i+2,2+2*Math.floor(i/2),1,i%4?b:'#2c6c4f');
      p.ell(9,12,5,4,b);p.rect(12,y,5,3,l);p.rect(14,y,2,1,cream);
      p.rect(8,3,3,2,l);p.set(6,8,l);
    }else if(id==='bellvine'){
      for(const a of [4,12]){
        p.line(9,3,a,6,'#76d385');p.ell(a,7+f,3,4,b);p.rect(a-3,9+f,7,2,l);p.rect(a,11+f,1,2,cream);
      }
      p.ell(9,13,5,4,b);p.ell(11,3,3,2,'#68ba51');
    }else if(id==='emberpear'){
      p.ell(9,12,7,6,b);p.ell(9,8,4,5,b);p.ell(8,5,3,3,l);p.rect(9,1+f,2,4,l);
      p.ell(12,6,3,2,'#91c857');p.rect(3,11,2,3,l);p.rect(13,13,2,2,l);
    }else if(id==='quenchpod'){
      p.ell(9,12,6,7,b);p.ell(9,8,5,4,l);p.rect(4,6,10,3,'#558696');
      p.rect(7,3,4,4,b);p.rect(4,2+f,10,2,l);p.rect(5,15,8,1,l);
    }else if(id==='brassroot'){
      for(const a of [5,9,13])p.ell(a,a===9?3:5,2,3,'#85c66a');
      p.ell(9,11,7,6,b);p.rect(7,14,4,4,b);p.rect(8,17,2,3,l);
      p.rect(3,7,12,2,l);p.rect(4,14,10,1,l);
      for(const a of [4,13])p.set(a,11,cream);
    }else if(id==='anvilbud'){
      p.rect(5,8,8,9,b);p.rect(3,15,12,3,b);p.rect(2,5-f,14,5,b);
      p.rect(1,5-f,16,2,l);p.rect(3,16,12,1,cream);p.rect(7,3-f,4,2,l);
    }else if(id==='frostvalve'){
      for(let i=0;i<5;i++)p.rect(2+i*3,7-(i%2)*3,2,8,b);
      p.ell(9,13,6,5,b);wheel(p,9,6,4,b,l,f);p.rect(5,15,8,1,l);
    }else if(id==='gearfern'){
      wheel(p,9,10,7,b,l,f);p.ell(9,11,5,5,b);p.line(9,5,14,2,'#74c966');
    }else if(id==='sunbell'){
      p.ell(9,5,2,3,b);p.ell(9,11,6,6,b);p.rect(3,10,12,5,b);
      p.rect(2,14,14,2,l);p.ell(9+f,17,2,2,gold);p.rect(6,7,5,1,l);p.set(5,8,cream);
    }else{
      for(const a of [5,9,13])p.ell(a,13+(a===9?-3:0),4,5,b);
      p.rect(4,6,10,3,l);p.rect(7,3,4,9,l);p.rect(5,7,8,1,cream);p.rect(8,4,2,6,cream);
    }
    const ey=['bellvine','repairmoss','frostvalve'].includes(id)?12:10;
    for(const x of [6,10]){p.rect(x,ey,2,3,ink);p.set(x,ey,cream);}
    p.set(9,ey+3,ink);p.outline(ink);
  }
  for(const [id] of seeds)PLANT_SPR[id]=[0,1].map(f=>makeSprite(18,22,p=>seed(p,id,f)));
  function monarch(p,f,bare){
    const fire=bare?'#ff6952':gold,metal='#63627c',red='#893e3d';
    p.rect(8,16,24,16,red);
    for(const a of [7,24]){
      p.rect(a,29,8,7,metal);p.rect(a-1,35,11,3,ink);
      p.rect(a,34,9,2,fire);
    }
    p.ell(20,13,11,10,metal);p.rect(10,9,20,8,ink);
    p.rect(10,6,19,3,fire);
    for(const x of [11,18,25])p.rect(x,2,3,6,fire);
    p.rect(12,12,6,2,fire);p.rect(21,12,6,2,fire);p.rect(14,15,11,2,'#9e6355');
    for(const x of [6,33]){
      p.ell(x,20,6,6,metal);p.rect(x-5,16,11,3,fire);
      p.rect(x-3,10-f,5,22,'#753e2d');p.rect(x-5,7-f,10,8,metal);p.rect(x-5,8-f,10,2,fire);
    }
    if(!bare)wheel(p,20,24,8,red,gold,f);
    else {
      p.ell(20,24,8,8,ink);p.ell(20,25,6,6,fire);p.ell(20,26,4,4,gold);
      for(const x of [15,19,23])p.rect(x,18+f,1,13,ink);
    }
    p.outline(ink);
  }
  function worker(p,frame,id,bare){
    const {coat:b,trim:l}=ZOMBIES[id],f=frame==='walk2'?1:0;
    if(id==='bossfoundry'){monarch(p,f,bare);return;}
    if(id==='fanworker')wheel(p,15,14,6,b,l,f);
    if(id==='kilnram'){
      p.rect(2,12,18,13,b);p.rect(2,15,18,6,l);p.rect(3,16,15,4,ink);
      for(const x of [5,9,13])p.rect(x,16,2,4,'#ffdf6e');
      p.rect(1,9,5,15,'#9b9489');p.rect(1,9,2,15,cream);p.rect(16,4,3,9,b);p.rect(15,3,5,2,l);
      wheel(p,6,25,4,b,l,f);wheel(p,16,25,4,b,l,f);
      p.ell(10,9,4,4,'#98af87');p.rect(5,5,10,3,l);p.rect(7,9,2,2,ink);p.rect(11,9,2,2,ink);
      p.outline(ink);return;
    }
    z2Body(p,frame,'#a4ba94',b,'#494054','#524665','#39314d');z2Eyes(p,frame,'#698564');
    p.rect(6,14,10,2,l);p.rect(6,21,10,1,l);
    const hat=()=>{p.ell(10,5,6,3,b);p.rect(3,6,13,2,l);p.rect(8,2,2,4,l);};
    switch(id){
      case 'apprentice':
        hat();p.rect(6,17,7,5,'#ae7551');p.rect(2,13,2,10,l);p.rect(0,12,6,3,'#9596ad');break;
      case 'coalimp':
        p.ell(10,5,6,4,b);p.rect(4,6,11,1,l);p.ell(7,19,6,5,b);
        for(const x of [4,8,10])p.rect(x,16+x%3+f,2,2,l);break;
      case 'riveter':
        if(!bare){
          hat();p.rect(2,12,8,13,b);p.rect(3,13,6,10,l);p.rect(4,14,4,8,b);
          for(const x of [4,7])for(const y of [15,20])p.set(x,y,cream);
        }break;
      case 'slagpot':
        p.rect(4,4,11,3,b);p.rect(1,16,10,7,b);p.rect(0,16,12,2,l);
        for(const x of [2,6,9])p.rect(x,13+x%3-f,2,3,gold);break;
      case 'ironrunner':
        hat();p.line(14,8,20,5+f,l);wheel(p,10,24,6,b,l,f);p.rect(3,9,10,2,b);p.rect(4,9,6,1,l);break;
      case 'cinderplate':
        if(!bare){hat();p.ell(6,18,6,8,b);p.ell(6,18,4,6,l);p.ell(6,18,3,5,ink);p.rect(5,16,2,5,gold);}break;
      case 'bellwarden':
        if(!bare){p.rect(5,2,10,6,b);p.rect(3,6,13,2,l);p.rect(9,1,2,5,l);}
        p.ell(6,17+f,5,6,l);p.rect(1,17+f,10,4,l);p.rect(0,21+f,12,2,cream);p.rect(5,23+f,2,2,b);
        p.line(12,20,18,10,l);p.rect(16,9,5,4,b);break;
      case 'fanworker':
        p.rect(5,5,10,2,l);p.rect(2,11,2,13,b);wheel(p,4,14,4,b,l,f);break;
      case 'arcwelder':
        p.rect(4,3,11,10,b);p.rect(4,6,10,4,ink);p.rect(5,7,7,2,l);p.rect(0,17,9,2,l);p.rect(1,15+f,1,5,cream);break;
      case 'pliers':
        hat();p.line(2,20,17,14,l);p.line(1,14,16,21,l);p.rect(3,16,3,3,b);p.rect(0,12,2,4,l);break;
      case 'oilsmith':
        p.rect(4,5,10,3,b);p.rect(6,3,7,2,l);p.rect(3,15,8,8,b);p.rect(4,17,6,4,l);p.line(4,17,0,13,l);break;
      case 'ashcaller':
        for(let i=0;i<7;i++)p.rect(10-i,i+1,2*i+1,1,b);
        p.rect(4,7,12,1,l);p.rect(3,10,1,17,l);p.ell(3,10+f,3,3,b);p.ell(3,10+f,2,2,l);break;
      case 'clockguard':
        if(!bare)wheel(p,15,6,5,b,l,f);
        p.rect(4,6,11,2,b);wheel(p,9,19,6,b,l,f);p.line(9,19,7,16,ink);p.line(9,19,12,18,ink);break;
    }
    p.outline(ink);
  }
  const broken={};
  for(const [id] of crew){
    const boss=id==='bossfoundry';
    const make=bare=>z4Set((p,f)=>worker(p,f,id,bare),boss?40:22,boss?40:31);
    Z4_SPR[id]=make(false);
    if(boss||METAL_ARMOR_SET.has(id))broken[id]=make(true);
  }
  const pick=pickFourthZombieSprite,scale=fourthZombieScale;
  pickFourthZombieSprite=(z,e)=>z.armor<=0&&broken[z.type]?broken[z.type]:pick(z,e);
  const sizes={coalimp:2.25,bellwarden:3.55,kilnram:3.7,bossfoundry:3.75};
  fourthZombieScale=(z,base)=>sizes[z.type]||scale(z,base);

  SCENE_BUILDERS.forge=function(c,rnd){
    const block=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h);};
    const sky=c.createLinearGradient(0,65,0,550);
    sky.addColorStop(0,'#321e31');sky.addColorStop(.44,'#873e2a');sky.addColorStop(1,'#391f26');
    block(0,0,800,600,sky);
    for(let i=0;i<180;i++)block(rnd()*800,98+rnd()*425,2,2,i%3?gold:'#df6641');
    for(const x of [10,72,736,785]){
      block(x,90,9,445,'#281e29');block(x+1,90,3,445,'#ad6e55');
      for(let y=115;y<520;y+=34)block(x-2,y,13,5,'#532e31');
    }
    for(let r=0;r<5;r++){
      const cy=rowCenterY(r);
      block(740,cy-28,42,62,'#251923');block(745,cy-24,32,51,'#b34428');
      block(747,cy-17,28,41,'#fe8837');block(747,cy-1,28,25,'#ffdc70');
      for(let j=0;j<4;j++)block(747+j*8,cy-22,4,50,'#412632');
      block(738,cy-28,47,5,'#96604a');block(738,cy+28,47,5,'#986249');
      block(9,cy+4,140,8,'#391d26');block(9,cy+6,140,2,'#c18a65');
    }
    block(143,105,590,424,'#241b27');block(146,108,584,418,'#bd7750');
    for(let r=0;r<5;r++)for(let j=0;j<9;j++){
      const x=cellX(j),y=cellY(r);
      block(x,y,64,82,'#292636');block(x+1,y+1,62,80,(r+j)%2?'#57545c':'#656167');
      block(x+2,y+1,60,2,'#a59990');block(x+2,y+77,60,3,'#383442');
      for(const a of [5,55])for(const b of [5,71]){
        block(x+a,y+b,4,4,'#36303c');block(x+a,y+b,3,2,'#af9682');
      }
      for(let i=0;i<6;i++)block(x+6+Math.floor(rnd()*42),y+12+Math.floor(rnd()*54),6,1,'#c7916022');
    }
    sceneVignette(c,'rgba(29,12,24,.38)');
  };
  const ground=drawFourthGroundFX,fx=drawFourthFX;
  drawFourthGroundFX=function(c,g){
    ground(c,g);
    if(g.levelDef.scene!=='forge')return;
    const phase=cycle(g);
    c.save();
    for(const r of phase?.rows||[]){
      const y=cellY(r),frozen=phase.cold.includes(r);
      c.fillStyle=frozen?'#53cbff30':phase.hot?'#ff542444':'#ffc63218';
      c.fillRect(GRID_X,y,GRID_W,82);
      c.fillStyle=frozen?cool:phase.hot?'#ff9551':gold;
      for(let x=GRID_X;x<GRID_X+GRID_W;x+=16)c.fillRect(x,y+77,12,3);
    }
    for(let i=0;i<24;i++){
      const r=i%5,s=(g.clock*.52+i*.137)%1;
      c.fillStyle=heated(phase,r)?gold:'#ffc17090';
      c.fillRect(748+(i*13)%29+Math.sin(6*s)*3,rowCenterY(r)+22-54*s,2,3);
    }
    c.restore();
  };
  drawFourthFX=function(c,g){
    fx(c,g);
    if(g.levelDef.scene!=='forge')return;
    const phase=cycle(g);
    c.save();
    for(const z of g.zombies){
      if(!enemy(z))continue;
      if(z.bellT>0||z.sprintT>0){
        c.fillStyle=gold;
        for(let i=0;i<3;i++)c.fillRect(z.x+16,rowCenterY(z.row)+i*5,8+4*i,2);
      }
      if(z.chimeT>0||z.ramT>0||z.windup>0)
        drawText(c,z.chimeT>0?'敲钟！':z.ramT>0?'蓄力撞击':'修复中',z.x,rowCenterY(z.row)-41,12,gold,
          {align:'center',stroke:'#310f1b',strokeWidth:4});
      if(z.hammerT>0)for(const col of hammerCols(z)){
        const x=cellX(col);
        for(let r=0;r<5;r++){
          const safe=z.protectedRow===r||phase?.manual===r;
          c.fillStyle=safe?'#51daef38':'#f9463938';c.fillRect(x+2,cellY(r)+2,60,78);
          c.strokeStyle=safe?cool:'#ff8b67';c.lineWidth=2;c.strokeRect(x+2,cellY(r)+2,60,78);
          if(safe)drawText(c,'防护',x+32,rowCenterY(r)+4,11,cool,{align:'center',stroke:ink,strokeWidth:3});
        }
        drawText(c,'落锤 '+z.hammerT.toFixed(1),x+32,cellY(0)+65,12,cream,{align:'center',stroke:'#812821',strokeWidth:4});
      }
    }
    c.restore();
  };
  function valves(ctx,g){
    const c=cycle(g);
    ctx.save();
    for(let r=0;r<5;r++){
      const y=rowCenterY(r)+8,on=c?.rows.includes(r),closed=c?.cold.includes(r);
      const ready=on&&!closed&&c.manual<0;
      const color=closed?cool:on?(c.hot?'#ff9263':gold):'#ae9e93';
      const title=closed?(c.manual===r?'已泄压':'霜阀草'):ready?(c.hot?'泄压':'降温')+c.left:
        on?(c.hot?'过热':'预热')+c.left:g.waveIndex<2?'待机':'常温';
      softPanel(ctx,7,y-27,60,54,8,closed?'#174858':on?'#5a2825':'#2c242a',color,ready?2.5:1);
      const a=ready?Math.sin(g.clock*6)*.4:0;
      ctx.strokeStyle=color;ctx.lineWidth=2.7;
      ctx.beginPath();ctx.arc(37,y-8,10,0,Math.PI*2);ctx.stroke();
      for(let k=0;k<3;k++){
        ctx.beginPath();ctx.moveTo(37,y-8);ctx.lineTo(37+10*Math.cos(a+k*2.094),y-8+10*Math.sin(a+k*2.094));ctx.stroke();
      }
      drawText(ctx,title,37,y+18,11.5,color,{align:'center'});
    }
    if(g.waveIndex<2){
      drawText(ctx,'第 3 波起点左阀  ·  预警降温，红热泄压可震晕',428,511,12,cream,{align:'center',stroke:ink,strokeWidth:4});
    }
    ctx.restore();
  }
  return {cycle,hit,click,valves};
})();
