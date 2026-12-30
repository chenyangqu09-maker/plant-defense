/* 星轨天文台 | load after tide.js, before campaign.js */
function drawOrbitCard(c,level,x,y,w,h,open,over,t){
  const record=campaignRecord(level.id);
  const gold='#ffdc86', frost='#bdf6ff', milk='#fbf5ff';
  c.save();
  panel(c,x,y,w,h,open?'#25275b':'#28273d',{border:over?gold:open?'#898bfa':'#635888',thick:3,notch:5});
  for(let j=0;j<46;j++){
    c.fillStyle=j%4?'#899cce55':'#edd5ff88';
    c.fillRect(x+7+(j*137)%718,y+6+(j*57)%57,2,2);
  }
  c.strokeStyle='#949df3';c.lineWidth=1.5;
  c.beginPath();c.ellipse(x+34,y+35,27,11,-.62,0,Math.PI*2);c.stroke();
  c.fillStyle='#7275da';c.beginPath();c.arc(x+34,y+35,16,0,Math.PI*2);c.fill();
  drawSparkle(c,x+34+24*Math.cos(t),y+35-16*Math.cos(t)+7*Math.sin(t),gold);
  drawText(c,'第十关   ·   25 波',x+73,y+25,12,gold);
  drawText(c,level.name,x+72,y+53,20,milk);
  drawZombiePreview(c,level.elite,x+228,y+54);
  drawText(c,'精英 · 跃迁骑士',x+255,y+30,13,frost);
  drawText(c,'第 6 波登场',x+255,y+51,11,'#d3cce9');
  drawZombiePreview(c,level.boss,x+405,y+54);
  drawText(c,'首领 · 蚀星大帝',x+434,y+30,13,gold);
  drawText(c,'星门换行与陨星轰击',x+434,y+51,11,'#e7dbff');
  const status=record?.cleared?(record.bestTime!=null?'最佳 '+fmtTime(record.bestTime):'已通关'):open?'进入天文台  ›':'通关第九关解锁';
  softPanel(c,x+577,y+15,144,42,7,open?'#f8ce72':'#3e3d5b','#948fce',1);
  drawText(c,status,x+649,y+41,14,open?'#332345':milk,{align:'center'});
  c.restore();
}
(() => {
  'use strict';
  LEVELS.push({id:'frontyard-10',short:'第十关',difficulty:3,waves:[],scene:'orbit',theme:'orbit',
    prepTime:30,firstSkySun:2.6,skySunMin:5.8,skySunMax:8.2});

  const roster=[
    ['stargazer','观星学徒',260,0,19,78,'持镜步兵，穿门后提速','#484891','#ffe9aa'],
    ['sparkscout','星火斥候',185,0,30,60,'残血时加速奔跑','#bf4a47','#ffb754'],
    ['moonplate','月岩盾兵',320,410,15,85,'厚甲，失甲后咬速提升','#536884','#d9edfd'],
    ['cometkid','彗尾小鬼',285,0,27,62,'穿门后短暂免疫减速','#30528c','#8df2f7'],
    ['dustguard','星尘守卫',475,240,18,85,'破甲向近处散射碎星','#ab593f','#ffbf78'],
    ['warpknight','跃迁骑士',1050,620,17,109,'主动跃迁，破甲可打断','#5937ad','#77faff'],
    ['gravmage','引力术士',470,0,18,75,'短暂压制本行前排','#713f9c','#f3a1ff'],
    ['halberd','星戟重卫',715,265,15,106,'隔格刺击第二株植物','#375785','#ffc06d'],
    ['orbitsmith','环轨工程师',475,110,17,58,'护盾吸收一次攻击','#278889','#baffea'],
    ['prismeye','棱镜哨兵',565,0,17,70,'远射本行最高价植物','#c35d82','#ffede6'],
    ['starcaller','唤星祭司',505,0,18,65,'至多呼唤两名斥候','#54428c','#f8d573'],
    ['meteorgiant','陨铁巨像',1370,410,13,135,'受创过半，重踏邻行','#604a62','#ff805b'],
    ['chronist','时砂使者',520,0,16,64,'回溯一次，后撤并回血','#996a3e','#ffe295'],
    ['nightveil','夜幕执旗者',625,155,17,82,'为邻近同伴解除减速','#343464','#bdbaff'],
    ['bosseclipse','蚀星大帝',4950,2780,15,0,'蓄力陨星，破甲后三连击','#472c73','#ffe18a']
  ];
  for(const [id,name,hp,armor,speed,bite,zshort,coat,trim] of roster){
    ZOMBIES[id]={id,name,hp,armor,speed,bite,zshort,desc:zshort,coat,trim,
      orbit:true,armorType:armor?'stellar':null,score:Math.round((hp+armor)/20)};
  }
  Object.assign(ZOMBIES.bosseclipse,{boss:true,big:true,bossName:'蚀星大帝',bossColor:'#d2a5ff',
    bossSub:'留意红圈落点，星核甲破碎后一次召来三颗陨星',bossTag:'星轨天文台 · 终焉',
    firstSkill:4,skillEvery:8,enrageAt:.5,enrageSpeed:1.2,score:400});
  PREVIEW_ZOMBIE_TABS.push(roster.map(a=>a[0]));

  const crops=[
    ['lyra','星弦花','攻击',175,6,315,1.85,41,'邻行双弦','本行直击，同时对相邻行最近的一个目标造成 29 点伤害','#7c60be','#ffd98c'],
    ['nova','脉星豆','攻击',150,6,280,1.25,26,'三击蓄能','每第三击打出三倍伤害，优先攻击本行最前面的敌人','#4476db','#9afafd'],
    ['meteorfruit','陨星果','投手',250,9,330,3.4,112,'陨星裂甲','砸向本行最厚的护甲，溅射九格，对中心护甲伤害翻倍','#db5441','#ffd662'],
    ['suncollapse','日蚀菇','爆发',150,24,300,1,950,'十字爆破','延迟一秒引爆本行及本列，交点连击两次','#3d3471','#eea852'],
    ['moonbrick','月岩薯','防御',125,15,3150,6,0,'受损硬化','生命首次低于一半时硬化四秒，抵挡啃咬与陨星','#667aa2','#d1eaff'],
    ['thornstar','星芒刺球','防御',125,12,1700,1.6,65,'近身放刺','向前后近身敌人放刺，敌人越密集效果越强','#2d917d','#edff9d'],
    ['anchorstar','锚星草','控制',100,9,390,2.4,18,'封锁星门','自身所在行禁用敌方跃迁，每次减速前方两名敌人','#337fb4','#9dffff'],
    ['gravitybud','引力铃兰','控制',175,10,320,5.5,30,'聚拢敌群','聚拢本行前方最近目标周围的敌人并短暂定身，不移动首领','#ac5196','#ffc4fe'],
    ['sunwheel','星盘葵','经济',75,9,280,14,0,'周期丰收','五秒后产出 30 阳光，此后每十四秒产出，每第三次产出 60','#c77638','#fff189'],
    ['cometmint','彗光薄荷','辅助',125,11,300,5,0,'单株加速','每五秒为周围九格内最高价的攻击植物提供两秒双倍行动','#368b8e','#baffdb']
  ];
  for(const [id,name,tags,cost,cooldown,hp,interval,damage,short,desc,base,light] of crops){
    PLANTS[id]={id,name,tags,cost,cooldown,hp,interval,damage,attack:damage>0,short,desc,base,light,orbit:true};
    PLANT_ORDER.push(id);FOURTH_BATCH_SET.add(id);
    PLANT_TABS[plantRoleIndex(id)].push(id);
  }
  Object.assign(PLANTS.sunwheel,{firstProduce:5,sunValue:30});
  PLANT_ROLES.forEach((role,i)=>TAB_LABELS[i]=role.label+' '+PLANT_TABS[i].length);

  const px=p=>cellX(p.col)+CELL_W/2,gateX=cellX(6)+32;
  const active=z=>!z.dying&&!z.charmed&&!zombieIsSubmerged(z)&&!(z.bossMistT>0);
  const close=(p,q)=>Math.max(Math.abs(p.col-q.col),Math.abs(p.row-q.row))<=1;
  const sealed=(g,row)=>g.plants.some(p=>p.row===row&&b4Active(p,'anchorstar'));
  function sparks(g,x,row,color,n=6){
    spawnBurst(g,x,rowCenterY(row)-17,n,[color,'#fffbd8'],{radial:true,spread:90,up:64,gravity:130,
      sizeMin:2,sizeMax:5,lifeMin:.2,lifeMax:.48,cross:true});
  }
  function beam(g,x,r,tx,tr,color,arc=false){
    (g._rays ||= []).push({x,y:rowCenterY(r)-15,tx,ty:rowCenterY(tr)-12,color,t:.19,arc});
  }
  function harm(g,z,p,damage){
    if(!p||p.remove||p.rockT>0)return;
    b4HurtPlant(g,p,damage,z);sparks(g,px(p),p.row,z.def.trim,5);
  }

  // The gate uses the saved wave clock and schedule. A unit can change lanes only once.
  function gate(g){
    if(g.levelDef.scene!=='orbit'||g.waveIndex<3)return null;
    const w=g.waves[g.waveIndex];
    const elapsed=g.waveElapsed+(g.waveSpawnDone&&!w.final?w.gapAfter-g.waveGap:0);
    const cycle=w.final?Math.floor(elapsed/24):0,t=elapsed-24*cycle;
    if(t<3||t>=22)return null;
    const a=(w.spawns[0][1]+cycle)%5,b=(a+(g.waveIndex>=14?3:2))%5;
    // Late waves open closer to the entrance so even an established wall sees traffic.
    const x=g.waveIndex<8 ? gateX : g.waveIndex%3===2 ? cellX(7)+48 : cellX(8)+56;
    return {a,b,x,warn:t<6,remaining:Math.ceil((t<6?6:22)-t)};
  }
  function jump(g,z,dest){
    if(z.switched||sealed(g,z.row)||dest===z.row||z.charmed||z.dying)return false;
    const from=z.row;
    z.row=dest;z.switched=true;z.eating=false;z.eatTarget=null;z.jumpGlow=2.8;
    z.stunTimer=Math.max(z.stunTimer||0,.3);
    sparks(g,z.x,from,'#89eaff',10);sparks(g,z.x,dest,'#c3abff',10);
    beam(g,z.x,from,z.x,dest,'#c9afff');
    return true;
  }
  const systemBase=updateFourthSystems;
  updateFourthSystems=function(g,dt){
    systemBase(g,dt);
    if(g.levelDef.scene!=='orbit')return;
    g._gate=gate(g);
    for(const z of g.zombies){
      if(!z.def.orbit)continue;
      if(z.jumpGlow>0)z.jumpGlow=Math.max(0,z.jumpGlow-dt);
      if(z.wardTime>0)z.wardTime=Math.max(0,z.wardTime-dt);
      if(z.type==='cometkid'&&z.jumpGlow>0)z.slowTimer=0;
    }
  };
  const oldSpeed=batch4ZombieSpeedMul,oldBite=batch4ZombieBiteMul;
  batch4ZombieSpeedMul=function(z){
    const bonus=z.type==='sparkscout'&&z.hp<z.maxHp*.45?1.55:z.type==='stargazer'&&z.jumpGlow>0?1.42:1;
    return oldSpeed(z)*(z.charmed?1:bonus);
  };
  batch4ZombieBiteMul=z=>oldBite(z)*(z.type==='moonplate'&&z.armor<=0?1.4:1);
  const oldBreak=batch4OnArmorBreak,oldHit=batch4ZombieDamageHook;
  batch4OnArmorBreak=function(g,z,o){
    oldBreak(g,z,o);
    if(z.type==='dustguard'&&!z.charmed){
      for(const p of g.plants)if(p.row===z.row&&Math.abs(px(p)-z.x)<108)harm(g,z,p,74);
      sparks(g,z.x,z.row,z.def.trim,11);
    }
    if(z.type==='warpknight'&&!z.switched){
      z.warpT=0;z.switched=true;z.stunTimer=Math.max(z.stunTimer,.85);
      addFloater(g,z.x,rowCenterY(z.row)-38,'跃迁中断','#a0ffda',1,12);
    }
  };
  batch4ZombieDamageHook=function(g,z,dmg,o,kind){
    if(z.wardTime>0&&dmg>0&&!o.ignoreArmor&&!o.fromZombie&&kind!=='explosion'){
      z.wardTime=0;sparks(g,z.x,z.row,'#afffea');return true;
    }
    return oldHit(g,z,dmg,o,kind);
  };

  // All meaningful plant timers are primitives. Existing cooldown, haste, freeze and save
  // systems therefore apply to the new deck in the previous nine chapters as well.
  const initBase=initFourthPlantRuntime,plantBase=updateFourthPlant;
  initFourthPlantRuntime=function(p,d){
    initBase(p,d);
    if(!d.orbit)return;
    p.orbitCount=0;
    if(d.sunValue)p.prodT=d.firstProduce;
    else p.shootT=d.id==='suncollapse'?d.interval:.28;
  };
  updateFourthPlant=function(g,p,dt,x){
    const d=p.def,id=p.type;
    if(!d.orbit)return plantBase(g,p,dt,x);
    p.b4AnimT+=dt;p.b4Recoil=Math.max(0,p.b4Recoil-4*dt);
    if(id==='moonbrick'){
      if(!p.hardened&&p.hp<=p.maxHp*.5){
        p.hardened=true;p.rockT=Math.max(p.rockT||0,4);
        sparks(g,x,p.row,d.light);addFloater(g,x,rowCenterY(p.row)-35,'硬化','#a2ddff',.8,12);
      }
      return;
    }
    if(id==='sunwheel'){
      p.prodT-=dt*eggProdMul(p)*sunRateOf(g);
      if(p.prodT<=0){
        const bonus=++p.orbitCount%3===0;
        spawnSunFromPlant(g,p,bonus?60:30);p.prodT=d.interval;p.b4Recoil=1;
        if(bonus)sparks(g,x,p.row,d.light,8);
      }
      return;
    }
    if((p.shootT-=dt)>0)return;
    p.shootT=d.interval;
    if(id==='cometmint'){
      const q=g.plants.filter(a=>a!==p&&close(p,a)&&a.def.attack&&b4Active(a,a.type))
        .sort((a,b)=>b.def.cost-a.def.cost)[0];
      if(q){
        q.skillHasteT=Math.max(q.skillHasteT||0,2);sparks(g,px(q),q.row,d.light);
        beam(g,x,p.row,px(q),q.row,d.light);p.b4Recoil=1;
      }else p.shootT=.4;
      return;
    }
    const enemies=g.zombies.filter(z=>active(z)&&z.x<796);
    if(id==='suncollapse'){
      for(const z of enemies){
        const factor=Number(z.row===p.row)+Number(Math.abs(z.x-x)<=32);
        // Independent pulses let the second hit connect after the first breaks armor.
        for(let n=0;n<factor&&!z.dying;n++)damageZombie(g,z,d.damage,{kind:'explosion',air:true});
      }
      for(let i=0;i<9;i++)sparks(g,cellX(i)+32,p.row,d.light,5);
      for(let i=0;i<5;i++)sparks(g,x,i,'#d9baff',6);
      beam(g,GRID_X,p.row,GRID_X+GRID_W,p.row,d.light);beam(g,x,0,x,4,d.light);
      SFX.explosion();addShake(g,.16);removePlant(g,p,{ignored:true});return;
    }
    const targets=enemies.filter(z=>z.row===p.row&&!z.flying&&
      (id==='thornstar'?Math.abs(z.x-x)<=88:z.x>=x-15)).sort((a,b)=>a.x-b.x);
    const z=targets[0];
    const shot=(a,amount,kind='spine')=>{
      beam(g,x,p.row,a.x,a.row,d.light);damageZombie(g,a,amount,{kind,air:true});
    };
    if(id==='lyra'){
      const side=enemies.filter(q=>Math.abs(q.row-p.row)===1&&q.x>=x-15).sort((a,b)=>a.x-b.x)[0];
      if(z)shot(z,d.damage);
      if(side)shot(side,29);
      if(!z&&!side){p.shootT=.12;return;}
    }else if(!z){p.shootT=.12;return;}
    else if(id==='nova')shot(z,d.damage*(++p.orbitCount%3===0?3:1),'pea');
    else if(id==='meteorfruit'){
      const a=targets.reduce((u,v)=>u.armor>=v.armor?u:v);
      beam(g,x,p.row,a.x,a.row,d.light,true);
      sparks(g,a.x,a.row,d.base,12);
      for(const q of enemies)if(!q.flying&&Math.abs(q.row-a.row)<=1&&Math.abs(q.x-a.x)<=84)
        damageZombie(g,q,q===a?d.damage*(a.armor>0?2:1):48,{kind:'lob'});
    }else if(id==='thornstar'){
      for(const a of targets)shot(a,d.damage,'thorns');
      sparks(g,x,p.row,d.light);
    }else if(id==='anchorstar'){
      for(const a of targets.slice(0,2)){a.slowTimer=Math.max(a.slowTimer,1.45);shot(a,d.damage);}
    }else if(id==='gravitybud'){
      const center=z.x;
      for(const a of enemies){
        if(Math.abs(a.row-p.row)>1||Math.abs(a.x-center)>104||a.flying||a.def.siege)continue;
        if(!a.def.boss&&!a.def.big&&!a.leaping&&!a.vaulting&&!a.eating){
          let end=a.x+clamp(center-a.x,-44,44);
          // Never pull an enemy past a blocker on the way to the vortex.
          for(const q of g.plants)if(!q.remove&&q.row===a.row&&px(q)<a.x&&px(q)>end-34)
            end=Math.max(end,Math.min(a.x,px(q)+34));
          a.x=end;
        }
        a.stunTimer=Math.max(a.stunTimer,a.def.boss ? .2 : .85);
        shot(a,d.damage,'gravity');
      }
      sparks(g,center,p.row,d.light);
    }
    p.b4Recoil=1;
  };

  // Lock impacts to cells so the reticle always matches the damage area.
  const cellCode=p=>p.row*COLS+p.col;
  const location=k=>[Math.floor(k/COLS),k%COLS];
  const impactCells=z=>[z.impactA,z.impactB,z.impactC].filter(k=>k>=0);
  function emperor(g,z,dt,slow){
    z.animT+=dt*1.65;
    const rage=z.armor<=0;
    if(rage&&!z.bossEnraged){
      z.bossEnraged=true;
      addFloater(g,632,240,'星核破裂 · 三重陨星','#ffd181',1.6,16);
    }
    if(z.x>713){z.x=Math.max(713,z.x-zombieMoveSpeed(z)*slow*dt*2.6);return;}
    if(z.impactT>0){
      z.impactT-=dt;
      if(z.impactT<=0){
        for(const k of impactCells(z)){
          const [r,c]=location(k);
          harm(g,z,g.grid[r][c],rage?210:180);
          sparks(g,cellX(c)+32,r,'#ff9c69',18);
        }
        addShake(g,.27);SFX.explosion();
        z.bossCycle++;z.bossSkillT=rage?5.5:7.2;
        if(z.bossCycle%2===0&&z.bossCycle<=6){
          const a=spawnZombie(g,'moonplate',z.bossCycle%5);
          const b=spawnZombie(g,'cometkid',(z.bossCycle+2)%5);
          a.x=750;b.x=768;
        }
      }
      return;
    }
    if(z.bossCycle>=3){
      const block=zombieTargetPlant(g,z);
      if(block){
        z.stompCD=(z.stompCD||0)-dt;
        if(z.stompCD<=0){harm(g,z,block,245);z.stompCD=1.25;}
      }else z.x-=zombieMoveSpeed(z)*slow*dt;
    }
    if((z.bossSkillT-=dt)>0)return;
    const list=g.plants.filter(p=>!p.remove&&!p.hidden&&!p.def.float);
    const slots=[];
    for(let i=0;i<(rage?3:2);i++){
      const row=(z.bossCycle*2+i*2+2)%5;
      const ranked=list.filter(p=>!slots.includes(cellCode(p))).sort((a,b)=>
        (a.row-row+5)%5-(b.row-row+5)%5 || (i===1?b.def.cost-a.def.cost:b.col-a.col));
      if(ranked.length)slots.push(cellCode(ranked[0]));
    }
    [z.impactA=-1,z.impactB=-1,z.impactC=-1]=slots;
    z.impactT=2.35;SFX.warning();
  }
  const baseUpdate=updateFourthZombie;
  updateFourthZombie=function(g,z,dt,slow){
    if(!z.def.orbit)return baseUpdate(g,z,dt,slow);
    const id=z.type;
    if(id==='bosseclipse'){emperor(g,z,dt,slow);return true;}
    if(z.x>775)return false;
    if(!z.switched&&id==='warpknight'&&z.armor>0&&z.x<766){
      if(!(z.warpT>0)){
        z.warpT=1.65;z.dest=(z.row+2)%5;
        addFloater(g,z.x,rowCenterY(z.row)-44,'跃迁蓄力','#ffdd89',1.35,13);
      }
      z.warpT-=dt;
      if(z.warpT<=0){
        if(!jump(g,z,z.dest)){
          z.switched=true;z.stunTimer=1.2;addFloater(g,z.x,rowCenterY(z.row)-42,'锚定！','#a9faff',1,13);
        }
      }
      return true;
    }
    const pair=g._gate;
    if(!z.switched&&pair&&!pair.warn&&Math.abs(z.x-pair.x)<22&&(z.row===pair.a||z.row===pair.b)){
      const moved=jump(g,z,z.row===pair.a?pair.b:pair.a);
      z.switched=true;
      if(moved)return true;
    }
    if(id==='chronist'){
      if(z.hp<=z.maxHp*.45&&!z.rewound){
        z.rewound=true;z.x=Math.min(766,z.x+115);z.hp=Math.min(z.maxHp,z.hp+175);
        z.eatTarget=null;z.eating=false;sparks(g,z.x,z.row,z.def.trim,10);
      }
      return false;
    }
    if(id==='meteorgiant'){
      if(z.hp<=z.maxHp*.5&&!z.stomped){
        z.stomped=true;addShake(g,.13);
        for(const p of g.plants)if(Math.abs(p.row-z.row)<=1&&Math.abs(px(p)-z.x)<134)harm(g,z,p,170);
        sparks(g,z.x,z.row,z.def.trim,12);
      }
      return false;
    }
    if(!['gravmage','halberd','orbitsmith','prismeye','starcaller','nightveil'].includes(id))return false;
    z.orbitCD=(z.orbitCD??(id==='halberd'?1:3))-dt;
    if(z.orbitCD>0)return false;
    z.orbitCD=7;
    const plants=g.plants.filter(p=>p.row===z.row&&!p.remove&&!p.hidden&&!p.def.float&&px(p)<z.x)
      .sort((a,b)=>b.col-a.col);
    const q=plants[0];
    if(id==='starcaller'){
      if((z.calls||0)>=2)return false;
      const m=spawnZombie(g,'sparkscout',(z.row+1)%5);
      m.x=Math.max(660,Math.min(z.x+44,774));z.calls=(z.calls||0)+1;z.orbitCD=10;
      sparks(g,m.x,m.row,z.def.trim);
    }else if(id==='orbitsmith'||id==='nightveil'){
      const friends=g.zombies.filter(a=>a!==z&&active(a)&&!a.def.boss&&
        Math.abs(a.row-z.row)<=1&&Math.abs(a.x-z.x)<150);
      if(id==='orbitsmith'){
        const target=friends.find(a=>!(a.wardTime>0));
        if(target)target.wardTime=5;else z.orbitCD=.6;
      }else{
        for(const a of friends)if(a.slowTimer>0){a.slowTimer=0;sparks(g,a.x,a.row,z.def.trim);}
      }
    }else if(id==='prismeye'&&q){
      const target=plants.reduce((a,b)=>b.def.cost>a.def.cost?b:a);
      harm(g,z,target,86);beam(g,z.x,z.row,px(target),target.row,z.def.trim);z.orbitCD=9;
    }else if(id==='gravmage'&&q&&z.x-px(q)<238){
      q.disruptT=Math.max(q.disruptT||0,2);
      beam(g,z.x,z.row,px(q),q.row,z.def.trim);
    }else if(id==='halberd'&&q&&z.x-px(q)<92&&plants[1]&&plants[1].col===q.col-1){
      harm(g,z,plants[1],86);beam(g,z.x,z.row,px(plants[1]),z.row,z.def.trim);z.orbitCD=4.2;
    }else z.orbitCD=.6;
    return false;
  };

  const navy='#191c3a',white='#fffce4',blue='#83e2ff',gold='#ffd875';
  function star(p,x,y,r,color){
    p.rect(x-r,y,2*r+1,1,color);p.rect(x,y-r,1,2*r+1,color);
    p.rect(x-1,y-1,3,3,color);p.set(x,y,white);
  }
  function bloom(p,id,f){
    const {base:b,light:l}=PLANTS[id],y=11-f;
    p.rect(8,12,3,8,'#40a267');
    for(const side of [-1,1]){
      p.ell(9+side*4,18,4,2,'#26836d');p.line(9+side*6,17,9+side*2,18,'#92da77');
    }
    if(id==='lyra'){
      p.ell(9,y+1,5,5,b);
      for(const x of [2,14]){
        p.rect(x,5,2,10,gold);p.ell(x+1,5,2,2,l);
        p.line(x,13,9,16,l);
      }
      p.rect(4,5,10,1,l);
      for(const x of [5,8,11])p.rect(x,6,1,3,white);
      star(p,9,4+f,2,l);
    }else if(id==='nova'){
      p.ell(8,y,6,6,b);p.ell(12,y-1,4,3,l);
      p.rect(13,y-3,3,5,b);p.rect(15,y-2,2,3,navy);
      star(p,8,y-6,3,l);p.rect(3,y+2,3,1,l);
    }else if(id==='meteorfruit'){
      for(let i=0;i<4;i++){
        p.rect(3+i*3,2+i%2*3+f,2,8,b);p.rect(4+i*3,3+i%2*3+f,1,6,l);
      }
      p.ell(9,12,7,6,b);p.ell(8,13,6,4,'#993952');p.rect(7,8,5,2,l);p.rect(4,13,2,2,l);
    }else if(id==='suncollapse'){
      p.ell(9,14,4,5,'#9c86de');p.ell(9,8,8,5,l);p.ell(9,7,7,5,b);
      p.ell(9,6,4,4,l);p.ell(10+f,5,3,3,navy);p.rect(2,10,14,1,l);
    }else if(id==='moonbrick'){
      p.rect(3,4,12,15,b);p.rect(2,7,14,9,b);p.rect(5,3,8,4,l);
      p.rect(4,5,3,3,l);p.rect(4,7,2,6,'#a5c5e0');p.ell(11,7,2,2,'#405680');p.ell(6,15,2,2,'#415985');
      p.rect(8,17,6,1,navy);p.rect(7,3+f,3,1,white);
    }else if(id==='anchorstar'){
      p.rect(8,5,2,13,l);p.ell(9,5,4,4,b);p.ell(9,5,2,2,l);
      p.ell(9,12,5,5,b);p.rect(2,8,14,1,l);
      for(const x of [2,15]){p.line(x,11,9,17,l);p.rect(x-1,10,3,3,l);}
    }else if(id==='gravitybud'){
      p.ell(9,11,5,6,b);p.ell(9,6+f,4,4,l);
      p.rect(2,14,14,2,l);p.rect(4,16,10,1,b);
      p.ell(9,17,2,2,gold);p.line(3,13,14,5,white);star(p,14,5,2,white);
    }else if(id==='cometmint'){
      for(let i=0;i<3;i++){p.line(2,3+i*3,11,y+i,l);p.line(3,3+i*3,12,y+i,b);}
      p.ell(10,12,6,5,b);p.ell(13,6+f,3,3,l);
      star(p,6,7,3,l);star(p,3,3+f,1,white);
    }else{
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4+f*.13,dx=Math.round(7*Math.cos(a)),dy=Math.round(7*Math.sin(a));
        if(id==='thornstar')p.line(9,10,9+dx,10+dy,l);
        else p.ell(9+dx*.85,10+dy*.85,2,2,l);
      }
      p.ell(9,10,6,6,b);
      if(id==='sunwheel'){p.ell(9,10,5,5,l);p.rect(8,2,2,5,white);}
      else for(const x of [4,7,12])p.set(x,7+f,l);
    }
    const eye=id==='suncollapse'?13:id==='nova'?10-f:10,ex=id==='nova'?5:7;
    for(const x of [ex,ex+4]){p.rect(x,eye,2,3,navy);p.set(x,eye,white);}
    p.set(ex+3,eye+3,navy);p.outline(navy);
  }
  for(const [id] of crops)PLANT_SPR[id]=[0,1].map(f=>makeSprite(18,22,p=>bloom(p,id,f)));

  function ruler(p,f,bare){
    const metal=bare?'#ff8a69':gold,robe=bare?'#8e334e':'#4e3993';
    // Orbital crown, eclipsed core and segmented mantle.
    p.ell(20,15,16,14,metal);p.ell(20,15,14,12,navy);
    p.ell(20,13,10,10,'#a079e1');p.ell(20,14,9,9,navy);
    for(let i=0;i<5;i++){
      const x=8+i*5,h=i%2===f?13:10;
      p.rect(x,24,4,h,robe);p.rect(x,24+h,4,2,metal);
    }
    p.ell(20,23,12,9,robe);p.ell(20,24,7,7,metal);p.ell(20,24,6,6,navy);
    if(bare)star(p,20,24,5,'#ff684e');else {p.ell(19,24,4,4,blue);p.ell(21,23,4,4,navy);}
    for(const x of [6,33]){
      p.ell(x,21,5,5,robe);p.ell(x,18,5,3,metal);p.rect(x-3,16,6,1,white);
      star(p,x,11+f,3,metal);
    }
    for(const x of [14,19,24]){p.rect(x,4,2,4,metal);p.rect(x-1,3,4,2,metal);}
    p.rect(12,7,16,2,metal);star(p,20,5,3,white);
    p.ell(20,13,8,5,'#775dad');p.rect(12,11,16,4,navy);
    for(const x of [14,22])p.rect(x,12,4,2,bare?'#ff8766':blue);
    p.rect(17,16,6,1,metal);p.outline(navy);
  }
  function unit(p,frame,id,bare){
    const {coat:b,trim:l}=ZOMBIES[id],f=frame==='walk2'?1:0;
    if(id==='bosseclipse'){ruler(p,f,bare);return;}
    if(id==='meteorgiant'||id==='halberd')p.ell(12,19,9,7,b);
    if(id==='nightveil'){p.rect(15,2,2,25,l);p.rect(17,3,5,10,b);star(p,19,7+f,2,l);}
    if(id==='warpknight'){p.ell(11,15,10,13,l);p.ell(11,15,9,12,navy);}
    z2Body(p,frame,'#a7c5be',b,navy,'#48506c','#202644');
    z2Eyes(p,frame,'#557784');
    p.rect(6,14,10,2,l);p.rect(7,22,8,1,l);p.set(12,19,l);
    switch(id){
      case 'stargazer':
        p.ell(11,5,6,3,b);p.rect(4,6,13,1,l);p.line(3,16,1,10,l);p.rect(0,10,4,3,b);star(p,13,4,1,l);break;
      case 'sparkscout':
        p.rect(4,5,12,3,b);p.line(13,6,20,4+f,l);p.line(14,7,19,9+f,b);p.rect(4,8,9,2,l);p.rect(8,8,1,2,navy);break;
      case 'moonplate':
        if(!bare){p.ell(10,5,6,4,b);p.rect(4,6,12,1,l);p.ell(5,19,5,7,b);p.ell(5,19,4,5,l);p.ell(6,18,3,4,b);}break;
      case 'cometkid':
        for(let i=0;i<3;i++)p.line(11,6+i*2,20,1+i*2+f,l);
        p.ell(10,5,6,3,b);p.rect(4,6,8,1,l);p.rect(3,26,3,2,l);break;
      case 'dustguard':
        p.ell(10,5,6,3,b);p.rect(4,5,12,2,l);
        if(!bare){p.rect(5,16,11,7,b);p.rect(13,13,5,4,l);star(p,9,19,3,l);}break;
      case 'warpknight':
        if(!bare){p.ell(10,6,6,5,b);p.rect(3,7,12,4,navy);p.rect(5,8,8,1,l);p.line(13,3,19,1,l);p.rect(13,4,5,1,b);}
        p.line(2,10,8,25,l);p.line(3,10,9,25,white);p.rect(1,19,9,2,gold);
        p.ell(14,16,5,4,b);star(p,14,16,2,l);break;
      case 'gravmage':
        for(let i=1;i<7;i++)p.rect(10-i,i,2*i+1,1,b);
        p.rect(2,6,16,2,l);p.rect(3,10,1,17,gold);star(p,3,12+f,3,l);break;
      case 'halberd':
        p.rect(6,3,9,4,b);p.rect(10,1,2,6,l);p.line(1,21,19,12,gold);p.rect(1,18,5,5,l);p.rect(0,20,7,2,white);break;
      case 'orbitsmith':
        p.rect(5,5,11,3,b);p.rect(4,8,10,3,navy);p.rect(5,8,7,2,l);
        p.ell(6,18,5,5,l);p.ell(6,18,4,4,navy);star(p,6,18,2,l);break;
      case 'prismeye':
        p.ell(10,7,6,5,b);p.rect(4,6,11,5,navy);p.ell(8,8,3,2,l);p.rect(7,7,1,3,'#df2466');
        p.rect(1,15,8,3,b);p.rect(1,15,2,3,l);break;
      case 'starcaller':
        p.ell(10,4,6,3,b);p.rect(4,5,12,2,l);star(p,9,4,3,white);
        p.rect(3,13,2,14,l);p.ell(4,13,3,3,l);p.ell(5,12,2,2,b);break;
      case 'meteorgiant':
        p.ell(10,5,7,4,b);p.rect(4,6,12,1,l);p.ell(5,20+f,5,6,b);
        p.ell(16,19-f,5,6,b);for(const x of [4,16]){p.line(x-2,16,x+1,20,l);p.line(x+1,20,x-1,23,l);}break;
      case 'chronist':
        p.ell(10,4,6,3,l);p.rect(4,5,12,2,b);
        p.rect(1,13,9,1,l);p.rect(1,22,9,1,l);
        for(let i=0;i<4;i++){p.rect(2+i,14+i,7-i*2,1,white);p.rect(2+i,21-i,7-i*2,1,l);}break;
      case 'nightveil':
        p.ell(10,4,6,3,b);p.rect(4,6,11,1,l);p.rect(5,11,9,3,b);star(p,9,19,2,l);break;
    }
    p.outline(navy);
  }
  const broken={};
  for(const [id] of roster){
    const boss=id==='bosseclipse';
    const make=bare=>z4Set((p,f)=>unit(p,f,id,bare),boss?40:22,boss?40:31);
    Z4_SPR[id]=make(false);
    if(boss||['dustguard','moonplate','warpknight'].includes(id))broken[id]=make(true);
  }
  const pickBase=pickFourthZombieSprite,scaleBase=fourthZombieScale;
  pickFourthZombieSprite=(z,e)=>z.armor<=0&&broken[z.type]?broken[z.type]:pickBase(z,e);
  const scales={bosseclipse:3.55,cometkid:2.2,sparkscout:2.55,warpknight:3.55,meteorgiant:3.8};
  fourthZombieScale=(z,base)=>scales[z.type]||scaleBase(z,base);

  SCENE_BUILDERS.orbit=function(c,rnd){
    const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
    const disk=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
    const grad=c.createLinearGradient(0,67,0,555);
    grad.addColorStop(0,'#141936');grad.addColorStop(.54,'#55448a');grad.addColorStop(.8,'#a16095');grad.addColorStop(1,'#252946');
    rect(0,0,800,600,grad);
    for(let j=0;j<370;j++){
      const x=Math.floor(rnd()*800),y=Math.floor(92+rnd()*355);
      if(j%17===0)drawSparkle(c,x,y,'#ffe1be');else rect(x,y,2,2,j%2?'#c0dafa':'#d397ea');
    }
    for(let i=6;i>0;i--)disk(64,184,32+i*6,'#ffc0830e');
    disk(64,184,35,gold);disk(68,180,34,'#201d47');
    drawSparkle(c,38,207,white);
    for(let x=-8;x<810;x+=8){
      const y=395+8*Math.floor(3*Math.sin(x*.033)+2*Math.cos(x*.057));
      rect(x,y,8,200,'#303059');rect(x,y+42+Math.floor(rnd()*4)*6,8,200,'#1c2346');
    }
    // Observatory dome, shutter, long brass telescope and illuminated windows.
    rect(8,362,113,126,'#222643');disk(64,364,54,'#757fb4');disk(70,364,48,'#444777');
    rect(5,363,119,9,'#d6a260');rect(8,372,112,106,'#222643');
    for(let x=17;x<113;x+=22){rect(x,387,12,28,'#101933');rect(x+2,389,8,17,'#eac77b');rect(x,396,12,2,'#423d62');}
    c.save();c.translate(58,337);c.rotate(-.84);
    rect(-30,-12,104,24,navy);rect(-29,-9,101,16,'#536890');rect(-20,-8,90,4,'#95abc9');
    for(const x of [-29,-6,48,68])rect(x,-13,6,26,gold);
    rect(74,-12,6,24,blue);c.restore();
    disk(58,337,15,'#292649');disk(58,337,8,'#e5bd76');
    rect(143,105,590,424,'#10192e');rect(146,108,584,418,'#a88874');
    for(let r=0;r<5;r++)for(let i=0;i<9;i++){
      const x=cellX(i),y=cellY(r);
      rect(x,y,64,82,'#212745');rect(x+1,y+1,62,80,(r+i)%2?'#414d77':'#4b5981');
      rect(x+2,y+1,60,2,'#a6bef14d');rect(x+1,y+78,62,3,'#18153b55');
      for(let j=0;j<9;j++)rect(x+Math.floor(rnd()*54)+4,y+Math.floor(rnd()*69)+6,2,2,'#bacdfa44');
      rect(x+4,y+5,8,1,'#7b91bc');rect(x+4,y+5,1,8,'#7b91bc');
      rect(x+51,y+75,8,1,'#7b91bc');rect(x+58,y+68,1,8,'#7b91bc');
    }
    for(let r=0;r<5;r++){
      const y=rowCenterY(r);
      disk(767,y,18,'#343565');disk(767,y,14,'#9983bf');disk(767,y,12,'#1c2044');
      drawSparkle(c,767,y,gold);
    }
    sceneVignette(c,'rgba(9,9,36,.34)');
  };
  const ground=drawFourthGroundFX,fx=drawFourthFX;
  drawFourthGroundFX=function(c,g){
    ground(c,g);
    if(g.levelDef.scene!=='orbit')return;
    const pair=gate(g);
    c.save();
    for(let i=0;i<5;i++)drawSparkle(c,63+Math.cos(g.clock*.35+i*1.26)*46,183+Math.sin(g.clock*.35+i*1.26)*42,blue);
    if(pair){
      const lo=rowCenterY(Math.min(pair.a,pair.b)),hi=rowCenterY(Math.max(pair.a,pair.b));
      c.fillStyle='#99caff8c';for(let y=lo;y<hi;y+=10)c.fillRect(pair.x-1,y,2,5);
      for(const r of [pair.a,pair.b]){
        const y=rowCenterY(r),color=r===pair.a?blue:'#e9a6ff';
        c.strokeStyle=color;c.lineWidth=3;
        c.fillStyle=pair.warn?'#f6d26330':'#5a39b883';
        c.beginPath();c.ellipse(pair.x,y,22+2*Math.sin(g.clock*5),34,0,0,Math.PI*2);c.fill();c.stroke();
        for(let k=0;k<4;k++){
          const a=g.clock*2+k*Math.PI/2;
          drawSparkle(c,pair.x+Math.cos(a)*22,y+Math.sin(a)*33,color);
        }
      }
    }
    c.restore();
  };
  drawFourthFX=function(c,g){
    fx(c,g);
    if(g.levelDef.scene!=='orbit')return;
    const pair=gate(g);
    c.save();
    function label(str,x,y,color){
      drawText(c,str,x,y,12,color,{align:'center',stroke:'#161635',strokeWidth:3});
    }
    if(pair){
      for(const r of [pair.a,pair.b]){
        const dest=r===pair.a?pair.b:pair.a;
        const text=sealed(g,r)?'已锚定':pair.warn?'开门 '+pair.remaining:'至 '+(dest+1)+' 行';
        label(text,pair.x,rowCenterY(r)+34,pair.warn?gold:white);
      }
    }
    for(const z of g.zombies){
      if(!active(z))continue;
      if(z.wardTime>0){
        c.strokeStyle='#99ffe4';c.lineWidth=2;c.beginPath();
        c.ellipse(z.x,rowCenterY(z.row)-12,26,40,0,0,Math.PI*2);c.stroke();
      }
      if(z.warpT>0){
        const y=rowCenterY(z.dest);
        c.strokeStyle='#ffd96c';c.lineWidth=2;c.strokeRect(z.x-23,y-27,46,54);
        label('跃迁',z.x,y+4,gold);
      }
      if(z.impactT>0)for(const k of impactCells(z)){
        const [r,col]=location(k),x=cellX(col)+32,y=rowCenterY(r);
        c.fillStyle='#ff493955';c.fillRect(x-31,y-40,62,80);
        c.lineWidth=3;c.strokeStyle='#ff9579';c.beginPath();c.arc(x,y,27,0,Math.PI*2);c.stroke();
        c.lineWidth=4;c.strokeStyle='#fff8d0';c.beginPath();c.arc(x,y,26,-Math.PI/2,Math.PI*2*z.impactT/2.35-Math.PI/2);c.stroke();
        label('陨星 '+z.impactT.toFixed(1),x,y+4,white);
      }
    }
    c.restore();
  };
})();
