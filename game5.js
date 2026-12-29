/* ============================================================================
 * 第八关「史前裂谷」扩展（game5.js）
 * 在 game.js / game4.js 之后加载：
 *   - 新增第八关（25 波 · 四批 75 种僵尸混编 · 606 只基础僵尸），场景「史前裂谷」与熔岩氛围
 *   - 新增终局首领「暴龙化石王」（bossrex）：熔岩陨石 / 化石复苏 / 二阶段熔岩吐息
 *   - 通过包装第四批钩子接入既有战斗系统，不修改前三批与第四批逻辑
 * ========================================================================== */
(function () {
  'use strict';
  if (typeof LEVELS === 'undefined' || typeof ZOMBIES === 'undefined') return;

  /* ============================== 一、首领像素画 ============================== */
  const BONE = '#efe6c8', BONE_L = '#fff7e0', BONE_D = '#bfb08a', BONE_DD = '#7a6a50';
  const OBS = '#3a2a2a', OBS_L = '#5a4238', LAVA = '#ff8c2a', LAVA_L = '#ffd15c', LAVA_D = '#c9401a';

  function drawBossRexArt(p, frame, rage) {
    const bob = frame === 'walk2' ? 1 : 0;
    const legShift = frame === 'walk2' ? 1 : 0;
    // 尾巴（粗壮向后延伸）
    p.ell(31, 27 + bob, 6.0, 4.0, BONE_D); p.ell(36, 30 + bob, 3.8, 2.6, BONE_D); p.ell(39, 31.6 + bob, 1.9, 1.5, BONE);
    p.line(30, 27 + bob, 35, 30 + bob, BONE_DD); p.line(36, 31 + bob, 39, 32 + bob, rage ? LAVA : BONE_DD);
    if (rage) { p.set(33, 29 + bob, LAVA_L); p.set(37, 31 + bob, LAVA); }
    // 远侧腿（较暗）
    p.ell(25.4, 33 + bob, 3.6, 4.2, BONE_D); p.rect(23, 36 + bob, 4, 6, BONE_D);
    p.rect(21 - legShift, 42 + bob, 7, 3, BONE_DD); p.set(20 - legShift, 44 + bob, BONE_L); p.set(22 - legShift, 44 + bob, BONE_L);
    // 近侧腿（粗壮骨头 + 爪）
    p.ell(17.6, 33.4, 4.2, 4.8, BONE); p.rect(15, 36, 5, 6, BONE_D);
    p.rect(12 + legShift, 41 + bob, 8, 3, BONE); p.rect(11 + legShift, 43 + bob, 3, 2, BONE_D);
    p.set(10 + legShift, 44 + bob, BONE_L); p.set(13 + legShift, 44 + bob, BONE_L); p.set(16 + legShift, 44 + bob, BONE_L);
    // 躯干：二阶段为暴露肋骨与熔岩核心；一阶段包裹熔岩护甲
    if (!rage) {
      p.ell(21, 23.4, 10.0, 8.8, OBS); p.ell(21, 23.0, 8.8, 7.4, OBS_L);
      // 熔岩裂纹
      p.line(14, 19, 18, 22, LAVA); p.line(18, 22, 22, 20, LAVA_D); p.set(16, 19, LAVA_L);
      p.line(23, 27, 27, 24, LAVA); p.line(27, 24, 30, 26, LAVA_D); p.set(25, 26, LAVA_L);
      p.line(15, 27, 19, 30, LAVA_D); p.set(17, 28, LAVA_L); p.set(29, 21, LAVA_D);
      // 护甲板接缝与铆钉
      p.line(18, 16, 19, 25, '#241818'); p.line(25, 17, 26, 29, '#241818');
      p.set(15, 22, '#8a6a54'); p.set(24, 19, '#8a6a54'); p.set(28, 28, '#8a6a54');
      // 背脊尖刺（玄武岩）
      for (let i = 0; i < 5; i++) {
        const sx = 15 + i * 3.1, sy = 14 - (i === 2 ? 2 : i === 4 ? 1 : 0);
        p.rect(Math.round(sx), sy, 2, 4, OBS); p.set(Math.round(sx) + 1, sy - 1, LAVA_D);
      }
      // 肩甲破口微光
      p.rect(12, 17, 3, 3, OBS); p.set(13, 18, LAVA);
    } else {
      // 熔岩核心 + 肋骨
      p.ell(21, 23.4, 8.4, 8.0, '#2a1612');
      p.ell(21, 23.6, 6.2, 6.0, LAVA_D); p.ell(21, 23.6, 4.4, 4.2, LAVA); p.ell(20, 22.6, 2.4, 2.2, LAVA_L, true);
      for (let k = 0; k < 5; k++) {
        const ry = 17.4 + k * 2.6, half = 6.6 - Math.abs(k - 2) * 0.8;
        p.rect(Math.round(21 - half), Math.round(ry), Math.round(half * 2), 1.4, BONE);
        p.set(Math.round(21 - half) - 1, Math.round(ry), BONE_L); p.set(Math.round(21 + half), Math.round(ry), BONE_D);
      }
      // 肩部断裂甲片
      p.rect(11, 16, 4, 3, OBS); p.rect(27, 16, 3, 3, OBS); p.set(12, 17, LAVA_L); p.set(28, 17, LAVA);
    }
    // 小前爪
    if (rage) { p.rect(8, 23, 4, 2, BONE); p.rect(6, 21, 3, 2, BONE_D); p.set(5, 21, BONE_L); p.set(5, 23, BONE_L); }
    else { p.rect(10, 24, 4, 2, BONE_D); p.rect(8, 25, 3, 2, BONE_D); p.set(7, 26, BONE); p.set(7, 25, BONE); }
    // 颈椎
    p.ell(13.2, 18.4 + bob, 4.2, 3.8, BONE_D); p.ell(11.6, 16.0 + bob, 3.8, 3.4, BONE);
    p.rect(12, 16 + bob, 2, 2, BONE_DD); p.rect(14, 18 + bob, 2, 2, BONE_DD);
    // 头骨（朝左）
    p.ell(7.6, 11.6 + bob, 7.6, 6.0, BONE_D);
    p.ell(6.8, 11.0 + bob, 6.6, 5.2, BONE);
    p.rect(0, 10 + bob, 6, 5, BONE); p.ell(2.4, 12.2 + bob, 2.6, 2.4, BONE); p.rect(0, 14 + bob, 6, 2, BONE_D);
    // 颅顶骨冠
    p.rect(10, 5 + bob, 3, 3, rage ? LAVA_D : OBS); p.rect(13, 6 + bob, 2, 2, rage ? LAVA : BONE_D); p.set(11, 4 + bob, rage ? LAVA_L : BONE_L);
    // 眉骨与眼窝
    p.rect(3, 7 + bob, 6, 2, BONE_D); p.rect(2, 8 + bob, 2, 2, BONE_D);
    p.ell(4.8, 10.2 + bob, 2.0, 1.7, '#1c1210');
    p.set(4, 10 + bob, rage ? '#fff3b0' : LAVA_L); p.set(5, 10 + bob, rage ? '#ff5a22' : LAVA); p.set(4, 9 + bob, LAVA);
    // 鼻孔
    p.set(1, 11 + bob, '#3a2420'); p.set(2, 11 + bob, '#3a2420');
    // 上排尖牙
    for (let i = 0; i < 6; i++) p.rect(1 + i * 2, 15 + bob, 1, 2, i % 2 ? BONE_L : '#ffffff');
    // 下颌（暴走时张得更大）
    const jy = bob + (rage ? 3 : 1);
    p.rect(1, 17 + jy, 10, 2, BONE_D); p.rect(2, 19 + jy, 8, 1, OBS);
    for (let i = 0; i < 4; i++) p.rect(2 + i * 2, 16 + jy, 1, 1, BONE_L);
    if (rage) { p.ell(5.4, 18.6 + bob, 2.2, 1.2, LAVA); p.set(4, 18 + bob, LAVA_L); }
    // 暴走火焰
    if (rage) {
      const f = frame === 'walk2' ? 1 : 0;
      p.rect(7, 1 + f, 2, 4, LAVA_D); p.rect(8, 0 + f, 1, 2, LAVA_L);
      p.rect(29, 12 + bob, 2, 4, LAVA); p.rect(30, 10 + bob, 1, 2, LAVA_L);
      p.rect(23, 3 + f, 2, 3, LAVA_D); p.set(24, 2 + f, LAVA_L);
      p.set(2, 3 + f, LAVA); p.set(3, 1 + f, LAVA_L);
    }
    p.outline('#1a0e0c');
  }

  function z5Set(fn, w, h, arg) {
    const W = w || 40, H = h || 46;
    return {
      w1: makeSprite(W, H, (p) => fn(p, 'walk1', arg)),
      w2: makeSprite(W, H, (p) => fn(p, 'walk2', arg)),
      eat: makeSprite(W, H, (p) => fn(p, 'eat', arg))
    };
  }
  const B5_REX = {
    normal: z5Set((p, f) => drawBossRexArt(p, f, false)),
    rage: z5Set((p, f) => drawBossRexArt(p, f, true))
  };

  /* ============================== 二、首领配置 ============================== */
  ZOMBIES.bossrex = {
    id: 'bossrex', name: '暴龙化石王', hp: 3600, speed: 9, bite: 0, armor: 2400, armorType: 'fossil',
    boss: true, big: true, smashWindup: 1.15,
    bossName: '暴龙化石王', bossTag: '第八关终局首领 · 陨石与熔岩吐息', bossColor: '#ff9a3c',
    bossSub: '熔岩深处，暴龙化石王睁开双眼！', firstSkill: 5, skillEvery: 7.5, enrageAt: 0.5, enrageSpeed: 1.25,
    desc: '第八关终局首领：熔岩护甲保护远古骨架，约每 7.5 秒降下陨石轰击三行、每 13 秒复活原始僵尸；护甲崩裂后暴走，陨石更密集并喷吐双行熔岩', zshort: '终局首领·陨石+熔岩吐息', score: 300
  };
  if (typeof BOSS_LEVEL_TYPES !== 'undefined' && BOSS_LEVEL_TYPES) BOSS_LEVEL_TYPES.push('bossrex');
  if (typeof Z4_SPR !== 'undefined' && Z4_SPR) {
    Z4_SPR.bossrex = B5_REX.normal;
    if (typeof PREVIEW_ZOMBIE_TABS !== 'undefined' && PREVIEW_ZOMBIE_TABS && PREVIEW_ZOMBIE_TABS[3]) PREVIEW_ZOMBIE_TABS[3].push('bossrex');
  }

  /* ============================== 三、第八关波次 ============================== */
  function gcd(a, b) { while (b) { const t = a % b; a = b; b = t; } return a; }
  function l8Wave(spec, opts) {
    opts = opts || {};
    const flat = [];
    for (const e of spec) {
      const id = e[0], row = ((e[1] % ROWS) + ROWS) % ROWS, cnt = e[2];
      for (let k = 0; k < cnt; k++) flat.push([id, (row + k * 2) % ROWS]);
    }
    const n = flat.length;
    const dur = opts.final ? 34 : opts.big ? 25 : 16;
    let stride = 7;
    while (n > 1 && gcd(stride, n) !== 1) stride++;
    const spawns = [];
    for (let i = 0; i < n; i++) {
      const e = flat[(i * stride) % n];
      spawns.push([e[0], e[1], Math.round((0.7 + (n <= 1 ? 0 : (i / (n - 1)) * dur)) * 10) / 10]);
    }
    const w = { spawns, gapAfter: opts.final ? 0 : (opts.big ? 15 : 11) };
    if (opts.big) w.big = true;
    if (opts.final) w.final = true;
    if (opts.banner) w.banner = opts.banner;
    if (opts.sub) w.sub = opts.sub;
    return w;
  }
  function buildLevel8Waves() {
    const B = '大波僵尸正在接近！';
    const waves = [
      l8Wave([['mummy', 0, 6], ['pirate', 2, 4], ['pompadour', 4, 3]]),
      l8Wave([['mummy', 1, 5], ['pirate', 3, 4], ['cone', 0, 3], ['jurassic', 2, 2]]),
      l8Wave([['mummy', 0, 6], ['cone', 2, 4], ['bucket', 4, 2], ['pirate', 1, 4], ['pompadour', 3, 3], ['jurassic', 0, 3], ['chickenwrangler', 2, 2], ['flag', 2, 1]], { big: true, banner: B, sub: '四批尸潮初次合流：海盗、原始人与僵尸鸡齐上阵' }),
      l8Wave([['mummy', 2, 4], ['cone', 4, 3], ['pirate', 0, 3], ['jurassic', 1, 2], ['impdragon', 3, 2], ['blockhead', 4, 2]]),
      l8Wave([['newspaper', 1, 3], ['pirate', 3, 4], ['pompadour', 0, 3], ['chickenwrangler', 2, 2], ['excavator', 4, 2], ['punk', 1, 2], ['rockpuncher', 3, 1]]),
      l8Wave([['mummy', 0, 5], ['bucket', 2, 3], ['newspaper', 4, 3], ['pirate', 1, 4], ['jurassic', 3, 3], ['pianist', 2, 1], ['zombiebull', 0, 1], ['robocone', 4, 2], ['punk', 1, 1], ['impdragon', 3, 2], ['flag', 2, 1]], { big: true, banner: B, sub: '钢琴与僵尸牛登场：小心防线被换行冲散' }),
      l8Wave([['mummy', 1, 4], ['polevault', 3, 3], ['snorkel', 0, 3], ['pirate', 2, 3], ['pompadour', 4, 3], ['impdragon', 2, 2], ['tombracer', 0, 2]]),
      l8Wave([['cone', 0, 4], ['bucket', 3, 3], ['blockhead', 1, 2], ['jurassic', 4, 3], ['chickenwrangler', 2, 2], ['excavator', 1, 2], ['punk', 3, 2], ['rockpuncher', 0, 2]]),
      l8Wave([['explorer', 1, 3], ['prospector', 4, 3], ['pirate', 0, 3], ['pompadour', 2, 2], ['pianist', 3, 1], ['zomboni', 1, 1], ['robocone', 2, 2], ['punk', 0, 2], ['impdragon', 4, 2]]),
      l8Wave([['mummy', 0, 5], ['cone', 2, 4], ['bucket', 4, 4], ['newspaper', 1, 3], ['pirate', 3, 4], ['jurassic', 0, 4], ['zombiebull', 2, 2], ['excavator', 1, 2], ['discotron', 4, 1], ['rockpuncher', 3, 2], ['impdragon', 2, 3], ['flag', 0, 1]], { big: true, banner: B, sub: '重甲与机械混编：迪斯科机器人开始召唤伴舞' }),
      l8Wave([['wizard', 1, 3], ['seagull', 3, 3], ['balloon', 0, 3], ['pirate', 2, 3], ['impdragon', 4, 2], ['robocone', 1, 2], ['rockpuncher', 3, 2], ['zomboni', 0, 1]]),
      l8Wave([['parasol', 2, 3], ['bug', 0, 3], ['dolphin', 4, 3], ['surfer', 1, 3], ['pompadour', 3, 3], ['pianist', 2, 1], ['excavator', 0, 2], ['punk', 4, 2]]),
      l8Wave([['knight', 0, 2], ['jester', 2, 2], ['disco', 4, 2], ['pirate', 1, 3], ['jurassic', 3, 3], ['zombiebull', 2, 1], ['discotron', 0, 1], ['impdragon', 4, 2], ['rockpuncher', 2, 2]]),
      l8Wave([['barrel', 1, 2], ['captain', 3, 2], ['hunter', 0, 2], ['dodo', 4, 2], ['pompadour', 2, 3], ['chickenwrangler', 0, 2], ['zomboni', 4, 2], ['robocone', 1, 2], ['punk', 3, 2]]),
      l8Wave([['mummy', 0, 5], ['bucket', 2, 4], ['knight', 4, 3], ['pirate', 1, 5], ['jurassic', 3, 4], ['pianist', 2, 2], ['zombiebull', 0, 2], ['excavator', 4, 2], ['discotron', 1, 2], ['zomboni', 3, 2], ['rockpuncher', 2, 2], ['impdragon', 0, 4], ['flag', 2, 1]], { big: true, banner: B, sub: '五路同时告急：冰车碾过草坪，僵尸牛低头冲锋' }),
      l8Wave([['mecha', 4, 1], ['arcade', 0, 1], ['impcannon', 2, 1], ['camel', 1, 2], ['pirate', 3, 4], ['jurassic', 0, 4], ['chickenwrangler', 2, 2], ['punk', 4, 2], ['robocone', 1, 2]]),
      l8Wave([['wizard', 0, 3], ['octopus', 2, 2], ['sungod', 4, 2], ['tombracer', 1, 2], ['pompadour', 3, 3], ['pianist', 2, 1], ['zombiebull', 0, 2], ['excavator', 4, 2], ['rockpuncher', 2, 2]]),
      l8Wave([['bucket', 0, 4], ['blockhead', 2, 3], ['troglobite', 4, 2], ['pirate', 1, 4], ['jurassic', 3, 4], ['impdragon', 0, 3], ['robocone', 2, 2], ['zomboni', 4, 1]]),
      l8Wave([['mecha', 1, 2], ['arcade', 3, 2], ['captain', 0, 2], ['fisherman', 4, 3], ['pompadour', 2, 3], ['punk', 1, 2], ['discotron', 4, 2], ['rockpuncher', 0, 2], ['excavator', 2, 2]]),
      l8Wave([['mummy', 0, 5], ['bucket', 2, 4], ['newspaper', 4, 3], ['knight', 1, 3], ['sungod', 3, 2], ['pirate', 0, 5], ['jurassic', 2, 5], ['zombiebull', 4, 2], ['pianist', 1, 2], ['robocone', 3, 3], ['impdragon', 0, 4], ['discotron', 2, 2], ['flag', 3, 1]], { big: true, banner: B, sub: '第四批全员压上：暴龙化石王的咆哮已经逼近' }),
      l8Wave([['yeti', 2, 1], ['turquoiseskull', 0, 2], ['mczomb', 4, 2], ['breakdancer', 1, 2], ['pirate', 3, 3], ['jurassic', 0, 4], ['excavator', 2, 2], ['zomboni', 4, 2], ['rockpuncher', 1, 2], ['punk', 3, 2]]),
      l8Wave([['gargantuar', 2, 1], ['imp', 0, 2], ['dodo', 4, 2], ['parasol', 1, 3], ['pompadour', 3, 4], ['jurassic', 0, 4], ['chickenwrangler', 2, 3], ['impdragon', 4, 3], ['robocone', 1, 2], ['discotron', 3, 1]]),
      l8Wave([['gargantuar', 0, 2], ['mecha', 2, 2], ['arcade', 4, 2], ['knight', 1, 3], ['barrel', 3, 2], ['pirate', 0, 4], ['jurassic', 2, 4], ['zombiebull', 4, 2], ['rockpuncher', 1, 2], ['excavator', 3, 2], ['punk', 0, 2]]),
      l8Wave([['bossmech', 2, 1], ['mummy', 0, 6], ['bucket', 2, 4], ['knight', 4, 3], ['pirate', 1, 5], ['jurassic', 3, 5], ['zombiebull', 0, 2], ['impdragon', 2, 4], ['rockpuncher', 4, 2], ['discotron', 1, 2], ['flag', 2, 1]], { big: true, banner: '精英首领来袭！', sub: '僵尸博士·南瓜机甲返场：导弹与增援封锁草坪！' }),
      l8Wave([['bossrex', 2, 1], ['mummy', 0, 5], ['bucket', 4, 3], ['knight', 1, 3], ['pirate', 3, 6], ['pompadour', 0, 4], ['jurassic', 2, 6], ['rockpuncher', 4, 3], ['excavator', 1, 3], ['punk', 3, 3], ['robocone', 0, 3], ['impdragon', 2, 4], ['zombiebull', 4, 2], ['pianist', 1, 2], ['discotron', 3, 2], ['zomboni', 0, 2], ['chickenwrangler', 4, 3], ['flag', 2, 1]], { big: true, final: true, banner: '最终波来袭！', sub: '暴龙化石王从熔岩中苏醒：陨石、熔岩吐息与四批尸潮倾巢而出！' })
    ];
    // 波次标签与最终波首领登场时间
    for (let i = 0; i < waves.length; i++) waves[i].label = '第 ' + (i + 1) + ' 波';
    const fw = waves[waves.length - 1];
    for (const s of fw.spawns) if (s[0] === 'bossrex') s[2] = 4.2;
    return waves;
  }

  const LEVEL8_WAVES = buildLevel8Waves();
  LEVELS.push({
    id: 'frontyard-8',
    short: '第八关',
    name: '前院 · 史前裂谷',
    subtitle: '25 波 · 八关终章',
    desc: '四批 75 种僵尸倾巢而出，25 波极限攻防，终波迎战暴龙化石王。',
    difficulty: 3,
    waves: LEVEL8_WAVES,
    prepTime: 30,
    scene: 'jurassic',
    theme: 'lava',
    firstSkySun: 2.6, skySunMin: 5.8, skySunMax: 8.2,
    previewNote: '25 波 · 大波 3/6/10/15/20 · 终波首领「暴龙化石王」',
    selectSub: '五类 80 种植物任选 8 种 · 按功能分类 · 悬停查看技能',
    unlockHint: '通关第七关后解锁'
  });

  /* ============================== 四、史前裂谷场景与熔岩氛围 ============================== */
  function sceneJurassic(c, rnd) {
    // 底色：火山灰褐
    c.fillStyle = '#2a1913'; c.fillRect(0, 0, VIEW_W, VIEW_H);
    // 顶部：火山黄昏天空
    const sky = c.createLinearGradient(0, 0, 0, 122);
    sky.addColorStop(0, '#2a1018'); sky.addColorStop(0.55, '#6a2418'); sky.addColorStop(1, '#c45a24');
    c.fillStyle = sky; c.fillRect(0, 0, VIEW_W, 118);
    sceneStars(c, rnd, 0, 4, VIEW_W, 58, 26, ['#ffe9b8', '#ffc27a', '#ffffff']);
    // 远处火山剪影（冒烟 + 熔岩口）
    c.fillStyle = '#3a1c1a';
    c.beginPath(); c.moveTo(250, 114); c.lineTo(330, 40); c.lineTo(352, 52); c.lineTo(372, 42); c.lineTo(452, 114); c.closePath(); c.fill();
    c.fillStyle = '#5a2a20'; c.beginPath(); c.moveTo(318, 52); c.lineTo(330, 40); c.lineTo(352, 52); c.lineTo(372, 42); c.lineTo(384, 56); c.lineTo(352, 62); c.closePath(); c.fill();
    c.fillStyle = '#ff9a3c'; c.fillRect(340, 45, 8, 3); c.fillStyle = '#ffd15c'; c.fillRect(343, 46, 4, 2);
    c.fillStyle = '#ff7a2a'; c.fillRect(334, 56, 3, 14); c.fillRect(356, 54, 3, 20); c.fillRect(366, 58, 2, 12);
    c.fillStyle = 'rgba(120, 72, 58, 0.55)';
    c.beginPath(); c.arc(344, 26, 14, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(360, 16, 18, 0, Math.PI * 2); c.fill();
    // 右侧入口：火山灰坡地 + 熔岩沟
    const px0 = GRID_X + GRID_W + 2;
    c.fillStyle = '#2e1c15'; c.fillRect(px0 - 4, 102, VIEW_W - px0 + 4, VIEW_H - 102);
    const rs = c.createLinearGradient(0, 102, 0, 176);
    rs.addColorStop(0, '#3a1c1a'); rs.addColorStop(1, '#a84c22');
    c.fillStyle = rs; c.fillRect(px0, 102, VIEW_W - px0, 74);
    c.fillStyle = '#3f2a20'; c.fillRect(px0, 176, VIEW_W - px0, VIEW_H - 176);
    c.fillStyle = '#553a2a'; c.fillRect(px0, 176, VIEW_W - px0, 5);
    sceneSpeck(c, rnd, px0 + 4, 188, VIEW_W - px0 - 8, 330, 26, ['#4d3427', '#34221a', '#6a4632', '#5a3a2a'], 8, 2);
    // 最右侧熔岩裂隙
    c.fillStyle = '#c9401a'; c.fillRect(VIEW_W - 10, 190, 10, 372);
    c.fillStyle = '#ff7a2a'; c.fillRect(VIEW_W - 7, 200, 5, 340);
    c.fillStyle = '#ffd15c';
    for (let y = 210; y < 540; y += 34) c.fillRect(VIEW_W - 6 + Math.floor(rnd() * 3), y + Math.floor(rnd() * 12), 2, 12);
    // 右侧蕨类与棕榈剪影
    function fern(tx, ty, sc, col) {
      c.fillStyle = col;
      for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + k * 10 * sc, ty - 28 * sc, tx + k * 17 * sc, ty - 42 * sc + Math.abs(k) * 10 * sc); c.quadraticCurveTo(tx + k * 8 * sc, ty - 24 * sc, tx, ty); c.fill(); }
      c.fillRect(tx - 2, ty - 6, 4, 10);
    }
    fern(772, 540, 0.9, '#243c2a'); fern(746, 490, 0.65, '#2c4a32');
    fern(24, 548, 1.05, '#243c2a'); fern(80, 540, 0.72, '#2c4a32');
    // 右侧枯树与骨架
    c.fillStyle = '#3a2a20'; c.fillRect(778, 300, 5, 86); c.fillRect(770, 320, 14, 4); c.fillRect(778, 336, 12, 4); c.fillRect(766, 306, 9, 4);
    // 底部：火山灰与熔岩裂缝
    c.fillStyle = '#2a1913'; c.fillRect(0, GRID_Y + GRID_H + 4, VIEW_W, 14);
    c.fillStyle = '#3c261c'; c.fillRect(0, GRID_Y + GRID_H + 14, VIEW_W, VIEW_H - GRID_Y - GRID_H - 14);
    c.fillStyle = '#ff7a2a';
    for (let x = 18; x < VIEW_W; x += 92) { const w = 22 + Math.floor(rnd() * 22); c.fillRect(x, GRID_Y + GRID_H + 22 + Math.floor(rnd() * 12), w, 3); c.fillStyle = '#ffd15c'; c.fillRect(x + 4, GRID_Y + GRID_H + 23 + Math.floor(rnd() * 4), 8, 1); c.fillStyle = '#ff7a2a'; }
    // 割草机通道：压实火山灰石道
    c.fillStyle = '#2a1913'; c.fillRect(100, 102, 48, GRID_H + 12);
    for (let r = 0; r < ROWS; r++) {
      c.fillStyle = r % 2 === 0 ? '#6f5a48' : '#665242';
      c.fillRect(100, cellY(r), 48, CELL_H);
      c.fillStyle = 'rgba(255, 220, 180, 0.14)'; c.fillRect(100, cellY(r), 48, 3);
      c.fillStyle = 'rgba(20, 12, 8, 0.3)'; c.fillRect(100, cellY(r) + Math.floor(CELL_H / 2), 48, 2);
      for (let i = 0; i < 5; i++) { c.fillStyle = rnd() > 0.5 ? '#7d6652' : '#5a4638'; c.fillRect(103 + Math.floor(rnd() * 40), cellY(r) + 6 + Math.floor(rnd() * (CELL_H - 12)), 4, 2); }
    }
    c.fillStyle = '#3a2418'; c.fillRect(146, 102, 4, GRID_H + 12);
    c.fillStyle = '#c9864a'; c.fillRect(146, 102, 1, GRID_H + 12);
    // 左侧：火山岩崖壁、洞穴与熔岩瀑布
    c.fillStyle = '#1c120e'; c.fillRect(0, 128, 100, VIEW_H - 128);
    c.fillStyle = '#4a3328'; c.fillRect(4, 136, 92, VIEW_H - 136);
    for (let y = 140; y < VIEW_H; y += 26) {
      c.fillStyle = ((Math.floor((y - 140) / 26)) % 2 === 0) ? '#523a2c' : '#463025';
      c.fillRect(4, y, 92, 22);
      c.fillStyle = 'rgba(255, 210, 160, 0.10)'; c.fillRect(4, y, 92, 2);
      c.fillStyle = 'rgba(20, 10, 6, 0.35)'; c.fillRect(4, y + 21, 92, 2);
      for (let i = 0; i < 3; i++) c.fillRect(8 + Math.floor(rnd() * 72), y + 4 + Math.floor(rnd() * 12), 8 + Math.floor(rnd() * 10), 2);
    }
    // 崖顶岩台
    c.fillStyle = '#2a1a14'; c.fillRect(0, 124, 104, 16);
    c.fillStyle = '#6a4a36'; for (let x = 2; x < 100; x += 18) c.fillRect(x, 126, 12, 5);
    // 熔岩瀑布
    c.fillStyle = '#c9401a'; c.fillRect(8, 142, 10, 128);
    c.fillStyle = '#ff7a2a'; c.fillRect(10, 142, 6, 130);
    c.fillStyle = '#ffd15c'; for (let y = 150; y < 268; y += 22) c.fillRect(11 + Math.floor(rnd() * 3), y, 2, 12);
    // 洞穴入口
    c.fillStyle = '#160d0b'; c.fillRect(30, 250, 46, 116); c.beginPath(); c.arc(53, 254, 23, Math.PI, 0); c.fill();
    c.fillStyle = '#2c1c16'; c.fillRect(34, 258, 38, 108); c.beginPath(); c.arc(53, 262, 19, Math.PI, 0); c.fill();
    c.fillStyle = '#0f0a08'; c.fillRect(38, 268, 30, 98);
    // 洞口钟乳石与兽骨
    c.fillStyle = '#523a2c'; c.beginPath(); c.moveTo(40, 256); c.lineTo(43, 286); c.lineTo(46, 256); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(58, 256); c.lineTo(61, 278); c.lineTo(64, 256); c.closePath(); c.fill();
    c.fillStyle = '#d9cfb2'; c.fillRect(74, 338, 12, 3); c.fillRect(76, 334, 2, 8); c.fillRect(82, 334, 2, 8);
    c.fillStyle = '#b8a884'; c.fillRect(74, 342, 12, 2);
    // 火把
    c.fillStyle = '#ffb347'; c.fillRect(70, 300, 8, 12); c.fillStyle = '#fff0a8'; c.fillRect(72, 302, 4, 6);
    c.fillStyle = '#5a3a24'; c.fillRect(67, 300, 14, 3);
    c.fillStyle = 'rgba(255, 150, 60, 0.24)'; c.beginPath(); c.arc(74, 306, 24, 0, Math.PI * 2); c.fill();
    // 崖壁上的骨化石与苔藓
    c.fillStyle = 'rgba(230, 222, 198, 0.55)'; c.fillRect(22, 402, 12, 2); c.fillRect(24, 398, 2, 8); c.fillRect(30, 398, 2, 8);
    for (let i = 0; i < 7; i++) { c.fillStyle = 'rgba(92, 128, 70, 0.5)'; c.fillRect(8 + Math.floor(rnd() * 78), 190 + Math.floor(rnd() * 330), 10 + Math.floor(rnd() * 8), 3); }
    // 崖脚碎石堆
    c.fillStyle = '#4a3328'; c.fillRect(0, 534, 104, 66);
    c.fillStyle = '#5c4232'; c.fillRect(4, 538, 28, 9); c.fillRect(4, 548, 20, 7); c.fillRect(52, 540, 32, 9); c.fillRect(58, 534, 18, 8);
    c.fillStyle = '#ff7a2a'; c.fillRect(14, 546, 12, 2); c.fillRect(68, 550, 10, 2);
    // 格子边框（暖金镶边）
    c.fillStyle = '#2a1913'; c.fillRect(GRID_X - 8, GRID_Y - 8, GRID_W + 16, GRID_H + 16);
    c.fillStyle = '#a8683a'; c.fillRect(GRID_X - 5, GRID_Y - 5, GRID_W + 10, GRID_H + 10);
    c.fillStyle = '#f0b46a'; c.fillRect(GRID_X - 5, GRID_Y - 5, GRID_W + 10, 3);
    for (let i = 0; i < 8; i++) { c.fillStyle = '#d9cfb2'; c.fillRect(GRID_X + 30 + i * 82, GRID_Y + GRID_H + 4, 8, 2); c.fillRect(GRID_X + 32 + i * 82, GRID_Y + GRID_H + 2, 2, 5); }
    sceneGrid(c, rnd, 'jurassic');
    // 画面角落的恐龙脚印与火山岩
    c.fillStyle = '#3a2418'; c.beginPath(); c.moveTo(752, 548); c.lineTo(768, 522); c.lineTo(786, 548); c.closePath(); c.fill();
    c.fillStyle = '#6a4632'; c.beginPath(); c.moveTo(758, 544); c.lineTo(768, 527); c.lineTo(778, 544); c.closePath(); c.fill();
    c.fillStyle = '#ff9a3c'; c.fillRect(766, 548, 4, 2); c.fillRect(760, 552, 14, 2);
    sceneVignette(c, 'rgba(28, 10, 8, 0.36)');
  }
  if (typeof SCENE_BUILDERS !== 'undefined' && SCENE_BUILDERS) SCENE_BUILDERS.jurassic = sceneJurassic;

  // 熔岩氛围：橙红脉动渐晕 + 上升余烬（绘制在 HUD 之下，不遮挡操作）
  window.drawLavaOverlay = function (ctx, clock) {
    const t = clock || 0;
    ctx.save();
    const g = ctx.createRadialGradient(400, 330, 210, 400, 330, 520);
    const a = 0.15 + 0.035 * Math.sin(t * 1.7);
    g.addColorStop(0, 'rgba(255, 120, 40, 0)');
    g.addColorStop(0.7, 'rgba(255, 96, 32, 0.05)');
    g.addColorStop(1, 'rgba(255, 70, 20, ' + a.toFixed(3) + ')');
    ctx.fillStyle = g; ctx.fillRect(0, 100, VIEW_W, VIEW_H - 100);
    // 上升火星
    for (let i = 0; i < 16; i++) {
      const speed = 18 + (i % 5) * 6;
      const x = ((i * 113 + Math.sin(t * 0.7 + i * 1.9) * 26 + t * (7 + (i % 3) * 4)) % 840 + 840) % 840 - 20;
      const y = 580 - ((t * speed + i * 67) % 460);
      const tw = 0.5 + 0.5 * Math.sin(t * 5 + i * 2.1);
      if (tw < 0.28) continue;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 225, 140, ' + (0.5 + tw * 0.4) + ')' : 'rgba(255, 130, 50, ' + (0.4 + tw * 0.4) + ')';
      const s = i % 4 === 0 ? 3 : 2;
      ctx.fillRect(Math.round(x), Math.round(y), s, s);
      if (i % 4 === 0) ctx.fillRect(Math.round(x) + 1, Math.round(y) - 2, 1, 2);
    }
    // 底部热气微光
    const hg = ctx.createLinearGradient(0, 470, 0, 540);
    hg.addColorStop(0, 'rgba(255, 110, 40, 0)'); hg.addColorStop(1, 'rgba(255, 110, 40, 0.09)');
    ctx.fillStyle = hg; ctx.fillRect(100, 470, 700, 70);
    ctx.restore();
  };

  /* ============================== 五、暴龙化石王战斗逻辑 ============================== */
  const REX_X = 716;
  function enterRexPhase2(g, z) {
    if (z.b4RexPhase) return;
    z.b4RexPhase = true;
    z.armor = 0;
    z.maxHp = scaledZombieHp(1800, z);
    z.hp = Math.min(z.hp, z.maxHp);
    if (z.hp < scaledZombieHp(700, z)) z.hp = scaledZombieHp(700, z);
    z.b4RexMeteorCd = 2.6; z.b4RexBreathCd = 2.2; z.b4RexSummonCd = 6.2;
    z.b4RexCastT = 0; z.b4RexCastKind = ''; z.b4RexTargets = []; z.b4RexRows = [];
    addFloater(g, z.x - 40, rowCenterY(z.row) - 150, '熔岩护甲崩裂! 暴龙暴走!', '#ff8c3a', 2.0, 18);
    showToast(g, '暴龙化石王护甲碎裂，进入暴走阶段：陨石更密集并喷吐双行熔岩！', '#ff9a4a', 2.2);
    spawnBurst(g, z.x - 26, rowCenterY(z.row) - 76, 34, [OBS, '#6a4a3a', LAVA, LAVA_L, BONE], { radial: true, spread: 190, up: 140, gravity: 300, sizeMin: 4, sizeMax: 10, lifeMin: 0.4, lifeMax: 0.9, cross: true });
    addShake(g, 0.65);
    if (SFX.explosion) SFX.explosion();
  }
  function rexRowsWithPlants(g, count) {
    const plantRows = [];
    for (const pl of g.plants) {
      if (pl.remove) continue;
      if (plantRows.indexOf(pl.row) < 0) plantRows.push(pl.row);
    }
    for (let i = plantRows.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const tmp = plantRows[i]; plantRows[i] = plantRows[j]; plantRows[j] = tmp; }
    const pool = plantRows.slice(0, count);
    // 植物所在行不足时才用空行补齐，保证技能始终优先威胁有植物的路线
    while (pool.length < count) {
      const rest = [];
      for (let r = 0; r < ROWS; r++) if (pool.indexOf(r) < 0) rest.push(r);
      if (!rest.length) break;
      pool.push(rest[Math.floor(Math.random() * rest.length)]);
    }
    return pool.sort((a, b) => a - b);
  }
  function rexMeteorTargets(g, count) {
    const rows = rexRowsWithPlants(g, count);
    const out = [];
    for (const row of rows) {
      const cols = [];
      for (const pl of g.plants) if (!pl.remove && pl.row === row && cols.indexOf(pl.col) < 0) cols.push(pl.col);
      const col = cols.length ? cols[Math.floor(Math.random() * cols.length)] : Math.floor(Math.random() * COLS);
      out.push({ row: row, col: col });
    }
    return out;
  }
  function rexMeteorImpact(g, z, tg, dmg) {
    const px = cellX(tg.col) + CELL_W / 2;
    const py = rowCenterY(tg.row) - 6;
    const rowY = rowCenterY(tg.row);
    for (const pl of g.plants) {
      if (pl.remove) continue;
      const pcx = cellX(pl.col) + CELL_W / 2;
      const pcy = rowCenterY(pl.row);
      if (Math.abs(pcx - px) <= 82 && Math.abs(pcy - rowY) <= CELL_H * 1.05) b4HurtPlant(g, pl, dmg, z);
    }
    spawnBurst(g, px, py, 26, [LAVA, LAVA_L, LAVA_D, '#5a3a2a', '#2a1913', '#ffffff'], { radial: true, spread: 110, up: 110, gravity: 240, sizeMin: 4, sizeMax: 9, lifeMin: 0.3, lifeMax: 0.7, cross: true });
    spawnBurst(g, px, py + 16, 14, ['#3a2a22', '#5a4030', '#ff7a2a'], { radial: true, spread: 90, up: 70, gravity: 320, sizeMin: 3, sizeMax: 7, lifeMin: 0.4, lifeMax: 0.8 });
    if (g.rings) g.rings.push({ x: px, y: py, r: 10, maxR: 74, life: 0.32, maxLife: 0.32, color: LAVA, thick: 6 });
    if (g.rings) g.rings.push({ x: px, y: py, r: 4, maxR: 44, life: 0.22, maxLife: 0.22, color: LAVA_L, thick: 4 });
    addShake(g, 0.42);
    if (SFX.explosion) SFX.explosion();
  }
  function updateBossRex(g, z, dt) {
    if (z.b4RexPhase == null) z.b4RexPhase = false;
    if (z.b4RexMeteorCd == null) z.b4RexMeteorCd = 4.6;
    if (z.b4RexSummonCd == null) z.b4RexSummonCd = 9;
    if (z.b4RexBreathCd == null) z.b4RexBreathCd = 3;
    if (z.b4RexCastT == null) z.b4RexCastT = 0;
    if (z.b4RexCastKind == null) z.b4RexCastKind = '';
    if (!z.b4RexTargets) z.b4RexTargets = [];
    if (!z.b4RexRows) z.b4RexRows = [];
    if (!z.b4RexPhase && z.armor <= 0) enterRexPhase2(g, z);

    if (z.b4RexCastT > 0) {
      z.b4RexCastT -= dt;
      const kind = z.b4RexCastKind;
      if (kind === 'meteor' && z.b4RexCastT <= 0.32 && !z.b4RexCastHit) {
        z.b4RexCastHit = true;
        const dmg = z.b4RexPhase ? 180 : 210;
        for (const tg of z.b4RexTargets) rexMeteorImpact(g, z, tg, dmg);
      } else if (kind === 'breath' && z.b4RexCastT <= 0.28 && !z.b4RexCastHit) {
        z.b4RexCastHit = true;
        for (const row of z.b4RexRows) {
          for (const pl of g.plants) if (!pl.remove && pl.row === row) b4HurtPlant(g, pl, 120, z);
          spawnBurst(g, GRID_X + GRID_W / 2, rowCenterY(row) - 8, 26, [LAVA, LAVA_L, LAVA_D, '#ffffff'], { radial: true, spread: 300, up: 30, gravity: 30, sizeMin: 3, sizeMax: 7, lifeMin: 0.25, lifeMax: 0.55, cross: true });
        }
        addShake(g, 0.4);
        if (SFX.flame) SFX.flame(); else if (SFX.explosion) SFX.explosion();
      } else if (kind === 'summon' && z.b4RexCastT <= 0.25 && !z.b4RexCastHit) {
        z.b4RexCastHit = true;
        let active = 0;
        for (const zo of g.zombies) if (!zo.dying && zo.b4RexOwner === z.uid) active++;
        const cap = z.b4RexPhase ? 4 : 3;
        const list = z.b4RexPhase ? ['rockpuncher', 'jurassic', 'impdragon', 'punk'] : ['jurassic', 'impdragon'];
        let spawned = 0;
        for (let i = 0; i < 2 && active + spawned < cap; i++) {
          const id = list[(Math.floor(Math.random() * 2) + i) % list.length];
          if (!ZOMBIES[id]) continue;
          const rr = clamp(z.row + (i === 0 ? -1 : 1), 0, ROWS - 1);
          const m = spawnZombie(g, id, rr);
          if (!m) continue;
          m.x = 756 + i * 16 + rand(-4, 4);
          m.b4RexOwner = z.uid;
          spawned++;
        }
        if (spawned) {
          addFloater(g, z.x - 44, rowCenterY(z.row) - 132, '化石复苏!', '#ffd38a', 1.1, 15);
          spawnBurst(g, z.x - 40, rowCenterY(z.row) - 60, 18, [BONE, BONE_L, LAVA_D, '#5a4030'], { radial: true, spread: 110, up: 90, gravity: 100, sizeMin: 4, sizeMax: 8, lifeMin: 0.35, lifeMax: 0.7, cross: true });
        }
      }
      if (z.b4RexCastT <= 0) { z.b4RexCastT = 0; z.b4RexCastKind = ''; z.b4RexTargets = []; z.b4RexRows = []; }
      z.animT += dt * 1.2;
      return true;
    }
    // 缓慢入场到右侧
    if (z.x > REX_X) {
      z.x = Math.max(REX_X, z.x - 9 * zombieSpdMul(z) * dt);
      z.animT += dt * 3;
      return true;
    }
    z.animT += dt * (z.b4RexPhase ? 4.2 : 2.6);
    z.b4RexMeteorCd -= dt; z.b4RexSummonCd -= dt; z.b4RexBreathCd -= dt;
    let pick = '';
    if (z.b4RexSummonCd <= 0) pick = 'summon';
    else if (z.b4RexPhase && z.b4RexBreathCd <= 0) pick = 'breath';
    else if (z.b4RexMeteorCd <= 0) pick = 'meteor';
    if (pick === 'summon') {
      z.b4RexCastKind = 'summon'; z.b4RexCastT = 0.8; z.b4RexCastHit = false;
      z.b4RexSummonCd = z.b4RexPhase ? 11.5 : 13;
      addFloater(g, z.x - 44, rowCenterY(z.row) - 132, '化石复苏!', '#ffd38a', 0.9, 15);
      if (SFX.warning) SFX.warning();
    } else if (pick === 'breath') {
      z.b4RexRows = rexRowsWithPlants(g, 2);
      z.b4RexCastKind = 'breath'; z.b4RexCastT = 1.0; z.b4RexCastHit = false; z.b4RexBreathCd = 6.6;
      addFloater(g, z.x - 50, rowCenterY(z.b4RexRows[0]) - 66, '熔岩吐息!', '#ff7a3a', 0.9, 15);
      if (SFX.warning) SFX.warning();
    } else if (pick === 'meteor') {
      z.b4RexTargets = rexMeteorTargets(g, z.b4RexPhase ? 4 : 3);
      z.b4RexCastKind = 'meteor'; z.b4RexCastT = z.b4RexPhase ? 0.95 : 1.1; z.b4RexCastHit = false;
      z.b4RexMeteorCd = z.b4RexPhase ? 4.8 : 7.5;
      addFloater(g, z.x - 78, rowCenterY(z.row) - 136, '陨石天降!', '#ffb347', 0.9, 15);
      if (SFX.warning) SFX.warning();
    }
    return true;
  }

  /* ============================== 六、钩子包装接入 ============================== */
  // 精灵：一阶段玄武岩熔岩护甲 / 二阶段暴走熔核
  const origPick = window.pickFourthZombieSprite;
  window.pickFourthZombieSprite = function (z, eating) {
    if (z && z.type === 'bossrex') return z.b4RexPhase ? B5_REX.rage : B5_REX.normal;
    return origPick ? origPick(z, eating) : null;
  };
  const origScale = window.fourthZombieScale;
  window.fourthZombieScale = function (z, base) {
    if (z && z.type === 'bossrex') return 4.0;
    return origScale ? origScale(z, base) : base;
  };
  const origPreview = window.drawFourthZombiePreview;
  window.drawFourthZombiePreview = function (ctx, id, cx, footY) {
    if (id === 'bossrex') {
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.beginPath(); ctx.ellipse(cx, footY - 2, 18, 4, 0, 0, Math.PI * 2); ctx.fill();
      B5_REX.normal.w1.drawAt(ctx, cx - 1, footY, 1.15, {});
      ctx.restore();
      return true;
    }
    return origPreview ? origPreview(ctx, id, cx, footY) : false;
  };
  const origUpdate = window.updateFourthZombie;
  window.updateFourthZombie = function (g, z, dt, slowMul) {
    if (z && z.type === 'bossrex') { updateBossRex(g, z, dt); return true; }
    return origUpdate ? origUpdate(g, z, dt, slowMul) : false;
  };
  const origArmor = window.batch4OnArmorBreak;
  window.batch4OnArmorBreak = function (g, z, o) {
    if (z && z.type === 'bossrex') { enterRexPhase2(g, z); return; }
    if (origArmor) origArmor(g, z, o);
  };
  const origDmgHook = window.batch4ZombieDamageHook;
  window.batch4ZombieDamageHook = function (g, z, dmg, o, kind) {
    if (z && z.type === 'bossrex') {
      const electric = kind === 'electric' || kind === 'emp' || kind === 'lightning' || kind === 'thunder' || kind === 'zap';
      const fire = kind === 'fire' || kind === 'firepea' || kind === 'pepper' || kind === 'lava';
      if (z.armor > 0 && (electric || fire)) {
        z.armor = Math.max(0, z.armor - dmg * (electric ? (kind === 'emp' ? 1.0 : 0.4) : 0.3));
        if (electric) { z.stunTimer = Math.max(z.stunTimer || 0, 0.5); z.b4EmpFx = 0.5; }
        if (z.armor <= 0) onArmorBroken(g, z, o);
      }
      return false;
    }
    return origDmgHook ? origDmgHook(g, z, dmg, o, kind) : false;
  };
  // 断点恢复：applySavedPrimitives 默认只复制数字 / 布尔 / 字符串，这里补回暴龙阵列与二阶段生命上限
  const origApplySaved = window.applySavedPrimitives;
  if (origApplySaved) {
    window.applySavedPrimitives = function (target, src, reserved) {
      const out = origApplySaved(target, src, reserved);
      if (target && target.type === 'bossrex' && src) {
        if (Array.isArray(src.b4RexTargets)) target.b4RexTargets = src.b4RexTargets.map((t) => ({ row: t.row, col: t.col }));
        if (Array.isArray(src.b4RexRows)) target.b4RexRows = src.b4RexRows.slice();
        if (target.b4RexPhase) {
          target.maxHp = scaledZombieHp(1800, target);
          if (target.hp > target.maxHp) target.hp = target.maxHp;
          if (target.hp < scaledZombieHp(700, target)) target.hp = scaledZombieHp(700, target);
        }
      }
      return out;
    };
  }
  const origDeath = window.batch4OnZombieDeath;
  window.batch4OnZombieDeath = function (g, z, o) {
    if (z && z.type === 'bossrex') {
      spawnBurst(g, z.x - 20, rowCenterY(z.row) - 70, 30, [BONE, BONE_L, OBS, LAVA, LAVA_L], { radial: true, spread: 180, up: 140, gravity: 280, sizeMin: 4, sizeMax: 10, lifeMin: 0.4, lifeMax: 0.9, cross: true });
      addShake(g, 0.7);
      if (SFX.explosion) SFX.explosion();
      return;
    }
    if (origDeath) origDeath(g, z, o);
  };
  // 首领预警与施法特效（在地面与实体之上、HUD 之下）
  const origFX = window.drawFourthFX;
  window.drawFourthFX = function (ctx, g) {
    if (origFX) origFX(ctx, g);
    if (!g || !g.zombies) return;
    for (const z of g.zombies) {
      if (!z || z.type !== 'bossrex' || z.dying) continue;
      const kind = z.b4RexCastKind, ct = z.b4RexCastT || 0;
      if (!kind || ct <= 0) continue;
      const pulse = 0.55 + 0.45 * Math.abs(Math.sin((g.clock || 0) * 12));
      ctx.save();
      if (kind === 'meteor') {
        for (const tg of (z.b4RexTargets || [])) {
          const cx = cellX(tg.col) + CELL_W / 2, cy = rowCenterY(tg.row);
          // 天空坠落光柱
          const grad = ctx.createLinearGradient(0, 112, 0, cy);
          grad.addColorStop(0, 'rgba(255, 120, 40, 0)');
          grad.addColorStop(0.6, 'rgba(255, 120, 40, ' + (0.12 * pulse).toFixed(3) + ')');
          grad.addColorStop(1, 'rgba(255, 170, 60, ' + (0.34 * pulse).toFixed(3) + ')');
          ctx.fillStyle = grad;
          ctx.fillRect(cx - 26, 112, 52, Math.max(0, cy - 112));
          // 落点瞄准圈（随倒计时收缩）
          const k = Math.min(1, Math.max(0, 1 - ct / 1.1));
          const r = 44 - 16 * k;
          ctx.strokeStyle = 'rgba(255, 90, 40, ' + (0.55 + 0.4 * pulse).toFixed(3) + ')';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = 'rgba(255, 225, 130, ' + (0.5 + 0.4 * pulse).toFixed(3) + ')';
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = 'rgba(255, 80, 30, ' + (0.35 + 0.35 * pulse).toFixed(3) + ')';
          ctx.fillRect(cx - 2, cy - r - 10, 4, 12); ctx.fillRect(cx - 2, cy + r - 2, 4, 12);
          ctx.fillRect(cx - r - 10, cy - 2, 12, 4); ctx.fillRect(cx + r - 2, cy - 2, 12, 4);
          // 坠落中的陨石火球
          const fallY = Math.max(118, cy - 150 * k - 30);
          ctx.fillStyle = 'rgba(255, 140, 42, 0.85)';
          ctx.beginPath(); ctx.arc(cx, fallY, 10, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255, 225, 140, 0.95)';
          ctx.beginPath(); ctx.arc(cx - 2, fallY - 2, 5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255, 100, 30, 0.35)';
          ctx.beginPath(); ctx.moveTo(cx - 8, fallY + 4); ctx.lineTo(cx, fallY - 34); ctx.lineTo(cx + 8, fallY + 4); ctx.closePath(); ctx.fill();
        }
      } else if (kind === 'breath') {
        for (const row of (z.b4RexRows || [])) {
          const y = rowCenterY(row);
          const grad = ctx.createLinearGradient(GRID_X, 0, GRID_X + GRID_W, 0);
          grad.addColorStop(0, 'rgba(255, 100, 30, ' + (0.32 * pulse).toFixed(3) + ')');
          grad.addColorStop(1, 'rgba(255, 150, 40, ' + (0.18 * pulse).toFixed(3) + ')');
          ctx.fillStyle = grad;
          ctx.fillRect(GRID_X, y - 34, GRID_W, 68);
          ctx.strokeStyle = 'rgba(255, 210, 110, ' + (0.55 + 0.35 * pulse).toFixed(3) + ')';
          ctx.lineWidth = 2.5;
          ctx.strokeRect(GRID_X + 2, y - 34, GRID_W - 4, 68);
          for (let k = 0; k < 7; k++) {
            const bx = GRID_X + ((g.clock || 0) * 92 + k * 84) % GRID_W;
            ctx.fillStyle = 'rgba(255, 190, 90, ' + (0.35 + 0.3 * pulse).toFixed(3) + ')';
            ctx.fillRect(bx, y - 20 + (k % 3) * 16, 28, 4);
            ctx.fillStyle = 'rgba(255, 90, 30, 0.45)';
            ctx.fillRect(bx + 8, y - 8 + (k % 2) * 14, 16, 3);
          }
        }
      } else if (kind === 'summon') {
        const cx = z.x - 46, cy = rowCenterY(z.row) - 20;
        ctx.strokeStyle = 'rgba(255, 170, 70, ' + (0.6 + 0.3 * pulse).toFixed(3) + ')';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(cx, cy + 34, 34, 10, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 230, 150, ' + (0.5 + 0.35 * pulse).toFixed(3) + ')';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(cx, cy + 34, 20, 6, 0, 0, Math.PI * 2); ctx.stroke();
        for (let k = 0; k < 6; k++) {
          const a = (g.clock || 0) * 3 + k * 1.05;
          ctx.fillStyle = 'rgba(255, 220, 150, ' + (0.5 + 0.4 * pulse).toFixed(3) + ')';
          ctx.fillRect(Math.round(cx + Math.cos(a) * 26), Math.round(cy + 22 - Math.abs(Math.sin(a)) * 24), 3, 3);
        }
      }
      ctx.restore();
    }
  };
})();
