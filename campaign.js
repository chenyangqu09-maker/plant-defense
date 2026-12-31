/* Eleven authored encounters. Load after the roster extensions.
 * A beat is a group of enemies sent together. Each wave has one or more beats,
 * interleaved with the level's regulars. Lane offsets below are relative to
 * a rotating lead lane. Fixed schedules keep save/restore deterministic. */
(() => {
  'use strict';
  const chapters = [
    {
      name:'前院初战', theme:'破甲与拦截', elite:'bucket', boss:'bossgiant',
      tip:'磁力菇卸铁桶，高坚果挡撑杆', counter:'磁力菇拆甲', banner:'铁桶纵队',
      line:'mummy mummy cone mummy', lanes:[2,2,1,3,0,4], offsets:[0,0,1,-1,2],
      groups:{ A:'mummy', B:'cone mummy', C:'newspaper', D:'polevault', E:'bucket mummy', F:'flag cone' },
      score:'A A B C FB D EC BD ECF FEDB', reinforcements:'imp', intro:'先种向日葵，再按行补射手'
    },
    {
      name:'霓虹夜场', theme:'召唤与干扰', elite:'discotron', boss:'bossmech',
      tip:'仙人掌打气球，脉冲黄桃停机', counter:'脉冲黄桃控场', banner:'机械舞团',
      line:'mummy pompadour pompadour pompadour', lanes:[1,3,0,4,2], offsets:[0,1,-1,0,2],
      groups:{ A:'pompadour', B:'breakdancer', C:'disco', D:'balloon', F:'glitter pompadour', G:'mczomb', H:'arcade', E:'discotron' },
      score:'A B C D FC BD G H CF EBG DH FG ECH GB EHFDC', reinforcements:'dancer piximp mecha imp', intro:'舞团会召唤伴舞，优先击破领舞'
    },
    {
      name:'烈日王陵', theme:'夺光与石化', elite:'camel', boss:'bosspharaoh',
      tip:'先收阳光，激光豆穿透驼队', counter:'激光豆穿透', banner:'王陵驼队',
      line:'mummy mummy flagmummy cone cone', lanes:[2,1,3,2,0,4], offsets:[0,0,0,1,-1],
      groups:{ A:'mummy', B:'sungod', C:'explorer', D:'bug', F:'flagmummy parasol', G:'turquoiseskull', E:'camel mummy' },
      score:'A B C D FB CF E DBC G EF BD CG DF EFG BE EGFCB', reinforcements:'', intro:'提防太阳神夺光和骷髅石化'
    },
    {
      name:'海盗甲板', theme:'钩拉与空袭', elite:'captain', boss:'bosspirate',
      tip:'三叶草清空中威胁，留意鱼钩', counter:'三叶草防空', banner:'船长登舰',
      line:'seagull pirate pirate snorkel pirate', lanes:[0,4,1,3,2], offsets:[0,4,1,3,2],
      groups:{ A:'pirate', B:'seagull', C:'snorkel', D:'barrel', F:'surfer dolphin', G:'fisherman', H:'octopus', J:'impcannon', E:'captain seagull' },
      score:'A B C D FB G CD E FH EGD JC BG DF HC EJF GC JF EHDG FBD EJGHFD', reinforcements:'imp', intro:'海鸥走空路，潜水兵避开直线攻击'
    },
    {
      name:'血月王庭', theme:'授甲与反弹', elite:'zombieking', boss:'bossvampire',
      tip:'先击国王，投手绕开正面防御', counter:'投手越盾', banner:'国王亲卫',
      line:'mummy mummy knight shield knight', lanes:[2,3,1,4,0], offsets:[0,1,-1,0,1],
      groups:{ A:'mummy', B:'knight', C:'shield mummy', D:'jester', F:'pogo', G:'punk', H:'pianist', J:'wizard', E:'zombieking mummy mummy' },
      score:'A B C D EB F BD G CJ ECF GB HD FJ CG EHB JD GF HC EBG CB FH EJD CGB EHGJFB', reinforcements:'imp', intro:'国王能把身边的木乃伊武装成骑士'
    },
    {
      name:'月蚀墓园', theme:'墓碑与绕后', elite:'gargantuar', boss:'bossnecro',
      tip:'噬碑藤清路，双向射手守后排', counter:'双向射手守后', banner:'巨人破阵',
      line:'mummy cone mummy cone mummy', lanes:[4,0,3,1,2], offsets:[0,2,-2,0,1],
      groups:{ A:'mummy', B:'tombracer', C:'prospector imp', D:'digger', F:'jackbox', G:'excavator', H:'wizard', E:'gargantuar' },
      score:'A B BC D FB GC EBD CH FD GBC HD EGF DC BH GFD CH EGBD FGC DG GHF ECHD BFG GCD EEFB EDHGC', reinforcements:'', intro:'六座墓碑占地，先给后排留出退路'
    },
    {
      name:'极光冰原', theme:'冰道与机械', elite:'zomboni', boss:'bosszomboss',
      tip:'火焰融冰，脉冲黄桃拦车', counter:'火焰融冰', banner:'冰车开道',
      line:'sledder sledder blockhead sledder robocone sledder', lanes:[0,1,2,3,4,3,2,1], offsets:[0,0,1,1,2],
      groups:{ A:'sledder', B:'hunter', C:'blockhead', D:'bobsled', F:'troglobite', G:'robocone', H:'yeti', J:'mecha', E:'zomboni bobsled', K:'bossfrost' },
      score:'A B CD F CB ED GF H DB EFC GJ FD JG CB EJF GD FJ HB GC KFD GJ DBF CEJ EEGJ EFGJCD', reinforcements:'imp', intro:'先破冰甲，留出火力应对车队'
    },
    {
      name:'史前裂谷', theme:'兽群与重击', elite:'rockpuncher', boss:'bossrex',
      tip:'群攻击退鸡群，留爆发破巨石', counter:'群攻清鸡群', banner:'巨石冲锋',
      line:'imp jurassic dodo jurassic jurassic impdragon', lanes:[2,0,4,1,3], offsets:[0,1,-1,2,-2],
      groups:{ A:'jurassic', B:'dodo', C:'impdragon', D:'chickenwrangler', F:'zombiebull', G:'punk', H:'bug', E:'rockpuncher jurassic' },
      score:'A B DC H FC EBD GH FD CG EFD BH FG CD DG EFCB GF DH EBG FC EEDH GBF ECD FGD EEFDC EEFGDC', reinforcements:'zchicken imp', intro:'小鬼龙免疫火焰，带上非火系输出'
    },
    {
      name:'潮汐灯塔', theme:'涨潮与破甲', elite:'breakwater', boss:'bosstide',
      tip:'定潮藻压浪，锥贝兰破甲', counter:'定潮藻控速', banner:'破浪骑士登陆',
      line:'brine surfskate limpet brine urchin limpet crabguard',
      lanes:[2,1,3,0,4,2,0,3,1,4], offsets:[0,0,1,-1,2],
      groups:{
        A:'brine', B:'surfskate surfskate', C:'limpet brine', D:'conch brine',
        E:'breakwater surfskate', F:'lanternfish', G:'pearlnurse limpet', H:'urchin',
        I:'inkpot', J:'crabguard', K:'stormray', L:'reefsmith limpet', M:'whalebell', N:'saltarcher'
      },
      score:'A B C D FB ECB GH ID CJ EGB KF LB MHD NG ECLI BJG KFM EHDN LJC EEMG IBK FNL EJMD EEKLI EMNJGKF',
      reinforcements:'', intro:'蓝箭头预告涨潮行，留意破浪骑士冲锋'
    },
    {
      name:'星轨天文台', theme:'星门与陨星', elite:'warpknight', boss:'bosseclipse',
      tip:'锚星草锁定原路，星弦花跨行追击', counter:'锚星草封门', banner:'跃迁骑士列阵',
      line:'stargazer sparkscout moonplate cometkid stargazer dustguard halberd',
      lanes:[2,1,3,0,4,1,2,3,0,4],offsets:[0,0,-1,1,2],
      groups:{
        A:'stargazer', B:'sparkscout stargazer', C:'moonplate', D:'cometkid sparkscout',
        E:'warpknight cometkid', F:'dustguard', G:'gravmage moonplate', H:'halberd',
        I:'orbitsmith dustguard', J:'prismeye', K:'starcaller', L:'meteorgiant',
        M:'chronist sparkscout', N:'nightveil'
      },
      score:'A B C DF CD EFB GA HB ID EGJ KF LC MD NG EIJH KFB LMD ENK GJI EELF MJH IKN EGML EENKJ ELNMKJI',
      reinforcements:'', intro:'蓝紫星门换行，留意蓝紫两端'
    },
    {
      name:'熔钟铸造厂',theme:'过热与泄压',elite:'bellwarden',boss:'bossfoundry',
      tip:'点左阀降温，过热再点可震晕',counter:'霜阀草抑热',banner:'熔钟监工敲响警钟',
      line:'apprentice coalimp riveter apprentice slagpot ironrunner cinderplate',
      lanes:[2,3,1,0,4,2,1,3,4,0],offsets:[0,0,1,-1,2],
      groups:{
        A:'apprentice',B:'coalimp apprentice',C:'riveter',D:'slagpot',F:'ironrunner',
        G:'cinderplate',E:'bellwarden riveter',H:'fanworker coalimp',I:'arcwelder',
        J:'pliers',K:'oilsmith',L:'kilnram',M:'ashcaller',N:'clockguard'
      },
      score:'A B C D FC GB EAF HD IG EJH KD LC MH NI EJKG FHL IMD EGL KNI EELH NMF JKL EIMN EEHLG ELNMIKJ',
      reinforcements:'',intro:'左侧阀门每轮可开一次，红热时泄压可震晕'
    }
  ];
  const counts = [
    [2,3,4,5,7,6,7,7,9,13],
    [2,3,4,5,8,6,7,7,8,11,9,9,13,10,17],
    [3,4,5,6,10,7,8,8,9,13,9,10,11,16,12,21],
    [3,4,6,7,10,8,9,9,10,15,11,11,12,12,17,12,13,18,14,24],
    [3,5,6,7,12,8,9,10,11,16,12,12,13,13,18,13,14,14,20,15,15,22,16,28],
    [4,6,10,8,9,10,15,11,12,13,14,21,15,15,16,17,24,17,18,19,26,18,21,27,33],
    [4,6,10,8,10,15,12,13,14,19,14,15,16,16,23,17,18,19,19,24,19,20,21,27,33],
    [5,7,11,10,11,17,13,14,15,22,16,17,18,19,26,20,21,22,23,31,24,25,26,34,40],
    [5,7,11,10,12,17,14,15,16,22,17,18,19,20,27,21,22,23,24,32,25,26,27,36,42],
    [5,7,11,11,13,18,14,16,17,23,18,19,20,21,28,22,23,24,25,33,26,27,28,38,44],
    [5,7,11,12,14,17,20,16,18,24,19,20,21,22,29,23,24,25,26,34,27,28,29,39,46]
  ];
  function schedule(c, i, code, wi, old) {
    const final = wi === counts[i].length - 1;
    const big = !!old.big || code.includes('E') || (i===6 && code.includes('K'));
    const spawns = [], n = counts[i][wi], wave = wi + 1;
    const regulars = c.line.split(' ');
    const lead = c.lanes[wi % c.lanes.length];
    const groups = [...code].map(k => c.groups[k].split(' '));
    const duration = Math.min(32, 5 + Math.min(n, 10) * 1.35 + Math.max(0,n-10)*.52 + (final?4:0));
    const add = (type,row,t) => spawns.push([type,(row+5)%5,Math.round(t*10)/10]);
    if(final) add(c.boss,2,4);
    // Keep supports together: guards around their king, dancers in a fan,
    // sleds behind their ice truck, and camel trains in single file.
    groups.forEach((group,j) => {
      let row = (lead + j * 2) % 5;
      if(group[0]==='zombieking') row = Math.max(1, Math.min(3,row));
      const start = j * duration / groups.length;
      group.forEach((id,k) => add(id,row+c.offsets[k],start+k*(id==='bobsled'?4:1.35)));
    });
    // After the opening, add a staggered escort behind the vanguard.
    // Limit disruptive casters and long-range artillery to scripted groups.
    const escorts = ['cone','arcade','parasol','barrel','knight','excavator','troglobite','chickenwrangler','limpet','moonplate','riveter'];
    if(wi>=6) {
      const count = (i<2 ? Number(big) : Math.min(3,Math.floor(n/8)));
      for(let j=0;j<count;j++) add(escorts[i],lead+1+2*j, duration*(.28+j*.27));
    }
    const fill = n-spawns.length;
    const pool = regulars.slice(0,Math.min(regulars.length,1+Math.floor(wi/2)));
    for(let j=0;j<fill;j++){
      const row = wi===0 ? lead + (i<3?0:j%2) : wi===1 ? lead + j%3 : lead + [2,-1,1,-2,0][j%5];
      const type = pool[(wi+j)%pool.length];
      add(type,row,duration*(j+1)/fill);
    }
    spawns.sort((a,b)=>a[2]-b[2]);
    const eliteWave = code.includes('E');
    const frost = i===6 && code.includes('K');
    const banner = final?'最终波 · '+ZOMBIES[c.boss].name : frost?'冰霜雪怪王苏醒！':eliteWave?c.banner+'！':c.name+' · 大波来袭';
    const sub = final?ZOMBIES[c.boss].bossSub || c.tip : frost?'用火焰击碎冰甲，注意冰霜吐息':eliteWave?c.tip:c.intro;
    return {label:'第 '+wave+' 波',big,final,eliteWave,banner,sub,spawns,
      gapAfter:final?0:(wi<2?14:big?12:9)+(i<2?2:0)};
  }
  chapters.forEach((c,i)=>{
    const level=LEVELS[i];
    level.legacyWaves=level.waves;
    const waves=c.score.split(' ').map((code,wi)=>schedule(c,i,code,wi,level.legacyWaves[wi] || {big:[2,5,9,14,19,23,24].includes(wi)}));
    if (!level.legacyWaves.length) level.legacyWaves=waves;
    const first=waves.findIndex(w=>w.eliteWave)+1;
    const eliteName=ZOMBIES[c.elite].name.replace(/僵尸$/,'');
    const bossName=ZOMBIES[c.boss].name.split('·')[0];
    const direct=waves.flatMap(w=>w.spawns.map(s=>s[0]));
    const roster=[...new Set([c.elite,c.boss,...direct,...c.reinforcements.split(' ').filter(Boolean)])];
    Object.assign(level,{name:c.name,elite:c.elite,boss:c.boss,roster,waves,tip:c.tip,themeLabel:c.theme,
      subtitle:waves.length+' 波 · '+c.theme,
      desc:'精英  '+eliteName+'\n'+c.counter+'\n首领  '+bossName,
      selectSub:'精英首现 · 第 '+first+' 波 · '+eliteName,
      previewNote:'精英首现于第 '+first+' 波  ·  '+c.tip,
      unlockHint:i?'通关'+LEVELS[i-1].short+'解锁':''});
  });
  // Preserve the original catalogue order and add formerly missing entries.
  const listed = new Set(PREVIEW_ZOMBIE_TABS.flat());
  const extra = Object.keys(ZOMBIES).filter(id=>!listed.has(id));
  for(let i=0;i<extra.length;i+=16) PREVIEW_ZOMBIE_TABS.push(extra.slice(i,i+16));
  BOSS_LEVEL_TYPES.splice(0,BOSS_LEVEL_TYPES.length,...chapters.map(c=>c.boss));
  // Read saved progress only once the last stage and all plants exist.
  restoreCampaignProgress();
})();
