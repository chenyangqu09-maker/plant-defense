/* ============================================================================
 * 第四批扩展（game4.js）—— 20 种新植物 + 15 种新僵尸
 * 由 index.html 在 game.js 之后同步加载，使用 game.js 暴露的全局函数与数据表：
 *   - 植物：PLANTS / PLANT_ORDER / PLANT_TABS / PLANT_SPR 追加；游戏循环通过 game.js 内的钩子分发；
 *   - 僵尸：ZOMBIES / Z4_SPR / PREVIEW_ZOMBIE_TABS 追加；第六、七关波次与第七关终波首领（僵王博士）；
 *   - 所有第四批专属的投射物（b4Shots）、电网、光环、冰道与特效均独立维护，不改变旧批次行为。
 * ========================================================================== */

const B4_PLANT_IDS = [
  'puffshroom', 'twinsunflower', 'tallnut', 'firepeashooter', 'splitpea', 'aloe', 'infinut', 'sweetpotato',
  'electriccurrant', 'goopeashooter', 'explodenut', 'solartomato', 'dandelion', 'moonflower', 'shadowshroom',
  'shadowpeashooter', 'parsnip', 'starfruit', 'toadstool', 'guacodile'
];

/* 第四批植物配置表（数值全部集中在此处） */
Object.assign(PLANTS, {
  puffshroom: {
    id: 'puffshroom', name: '小喷菇', cost: 0, cooldown: 4, hp: 180,
    tags: '攻击', desc: '零费短程射手：约每 1.2 秒向前方 1.5 格内喷出孢子雾，适合前期过渡', short: '零费短程孢子',
    attack: true, damage: 9, interval: 1.2, range: 96, shotSpeed: 300
  },
  twinsunflower: {
    id: 'twinsunflower', name: '双胞向日葵', cost: 125, cooldown: 10, hp: 300,
    tags: '经济', desc: '一根花茎上开着两朵向日葵：每 10 秒同时吐出阳光，合计 50 阳光', short: '双倍阳光',
    attack: false, sunValue: 50, interval: 10, firstProduce: 5
  },
  tallnut: {
    id: 'tallnut', name: '高坚果', cost: 125, cooldown: 30, hp: 1500,
    tags: '防御', desc: '高大的坚果肉盾，可阻挡撑杆跳与跳跳类僵尸的翻越，不攻击', short: '高大肉盾·拦翻越',
    attack: false, tall: true
  },
  firepeashooter: {
    id: 'firepeashooter', name: '火焰豌豆射手', cost: 175, cooldown: 5, hp: 300,
    tags: '攻击', desc: '每 1.5 秒发射火豌豆：30 直接伤害 + 小范围 15 溅射，可融化冰块并解除植物冻结', short: '火焰溅射·融冰',
    attack: true, damage: 30, interval: 1.5, splashDmg: 15, splashRadius: 66, shotSpeed: 410
  },
  splitpea: {
    id: 'splitpea', name: '双向射手', cost: 125, cooldown: 5, hp: 300,
    tags: '攻击', desc: '前方每轮连射 2 发、后方同时回射 1 发，每发 20 伤害，专防绕后与反向敌人', short: '前后双向射击',
    attack: true, damage: 20, interval: 1.5, burstGap: 0.16, shotSpeed: 390
  },
  aloe: {
    id: 'aloe', name: '芦荟', cost: 125, cooldown: 10, hp: 300,
    tags: '辅助', desc: '约每 4 秒为周围 3×3 内生命值最低的另一株植物恢复 30 生命（不治疗自己）', short: '3×3 植物治疗',
    attack: false, heal: 30, healInterval: 4, firstHeal: 2.2
  },
  infinut: {
    id: 'infinut', name: '全息坚果', cost: 100, cooldown: 20, hp: 600,
    tags: '防御', desc: '蓝色全息肉盾：4 秒未受击后每秒自动回复 30 生命，不攻击', short: '全息再生墙',
    attack: false, regenDelay: 4, regenPerSec: 30
  },
  sweetpotato: {
    id: 'sweetpotato', name: '甜薯', cost: 150, cooldown: 25, hp: 900,
    tags: '防御', desc: '约每 5 秒伸出藤蔓把上下相邻行最多 1 只地面僵尸拉到本行，优先承受攻击', short: '跨行拉怪',
    attack: false, pullEvery: 5, firstPull: 3
  },
  electriccurrant: {
    id: 'electriccurrant', name: '电流醋栗', cost: 150, cooldown: 10, hp: 150,
    tags: '控制', desc: '单株电击贴近的僵尸；同排相邻两株拉出电网，持续电击并减速经过的僵尸 30%', short: '同排电网',
    attack: true, damage: 20, interval: 1.1, shockRange: 66, gridDps: 42, gridSlow: 0.3
  },
  goopeashooter: {
    id: 'goopeashooter', name: '黏液豌豆射手', cost: 150, cooldown: 5, hp: 300,
    tags: '攻击', desc: '每 1.8 秒发射黏液球：15 伤害并使目标移动与啃咬速度降低 40%，持续 6 秒（刷新）', short: '黏液减速',
    attack: true, damage: 15, interval: 1.8, slowTime: 6, slowAmount: 0.4, shotSpeed: 350
  },
  explodenut: {
    id: 'explodenut', name: '爆炸坚果', cost: 100, cooldown: 20, hp: 500,
    tags: '防御', desc: '被僵尸啃咬后鼓胀 0.5 秒轰然炸开，对周围 3×3 造成范围伤害，一次性防线', short: '被咬自爆',
    attack: false, fuse: 0.5, blastDamage: 1500
  },
  solartomato: {
    id: 'solartomato', name: '阳光番茄', cost: 50, cooldown: 30, hp: 300,
    tags: '控制', desc: '种下 1 秒后释放 3×3 闪光：眩晕范围内僵尸 4 秒，每命中 1 只产生 25 阳光（最多 200）', short: '范围眩晕产阳光',
    attack: false, fuse: 1.0, stun: 4, sunPerHit: 25, maxSun: 200
  },
  dandelion: {
    id: 'dandelion', name: '蒲公英', cost: 175, cooldown: 5, hp: 300,
    tags: '攻击', desc: '每 2.5 秒向斜上、正前、斜下吹出 3 颗种子，每颗 15 伤害并穿透最多 2 只僵尸', short: '三向穿透种子',
    attack: true, damage: 15, interval: 2.5, pierce: 2, shotSpeed: 250
  },
  moonflower: {
    id: 'moonflower', name: '月光花', cost: 75, cooldown: 5, hp: 300,
    tags: '经济', desc: '每 9 秒生产 25 阳光；周围 3×3 内的暗影植物攻击力提高 30% 并被月光照亮', short: '月光经济·增幅暗影',
    attack: false, sunValue: 25, interval: 9, firstProduce: 5, shadowBonus: 0.3
  },
  shadowshroom: {
    id: 'shadowshroom', name: '毒影菇', cost: 50, cooldown: 15, hp: 300,
    tags: '陷阱', desc: '一次性陷阱：被啃食后对攻击者及周围 1 格僵尸施毒，每秒 25 伤害持续 6 秒；在月光花范围内额外减速', short: '毒雾陷阱',
    attack: false, poisonDps: 25, poisonTime: 6, cloudRadius: 78
  },
  shadowpeashooter: {
    id: 'shadowpeashooter', name: '暗影豌豆射手', cost: 200, cooldown: 5, hp: 300,
    tags: '攻击', desc: '每 1.8 秒发射可穿透 2 只僵尸的暗影豌豆（25 伤害）；在月光花 3×3 内攻击力 +30% 并一次射出两颗', short: '暗影穿透·月光增幅',
    attack: true, damage: 25, interval: 1.8, pierce: 2, shadowBonus: 0.3, shotSpeed: 430
  },
  parsnip: {
    id: 'parsnip', name: '防风草', cost: 125, cooldown: 8, hp: 300,
    tags: '近战', desc: '约每 2.5 秒猛地向前顶撞 1.5 格内的僵尸，造成 30 伤害并小幅击退', short: '近战冲撞',
    attack: true, damage: 30, interval: 2.5, reach: 96, knock: 18
  },
  starfruit: {
    id: 'starfruit', name: '杨桃', cost: 175, cooldown: 5, hp: 300,
    tags: '攻击', desc: '每 1.8 秒向五个方向各发射一颗 15 伤害星弹，覆盖本行及上下两行', short: '五角散射',
    attack: true, damage: 15, interval: 1.8, shotSpeed: 300
  },
  toadstool: {
    id: 'toadstool', name: '蟾蜍菇', cost: 200, cooldown: 15, hp: 160,
    tags: '重炮', desc: '吞下前方 1 格的普通僵尸咀嚼 8 秒，每完成一次咀嚼额外产出 50 阳光；咀嚼时易被啃咬', short: '吞噬产阳光',
    attack: true, damage: 0, chewTime: 8, sunPerChew: 50, swallowRange: 72
  },
  guacodile: {
    id: 'guacodile', name: '鳄梨', cost: 175, cooldown: 20, hp: 140,
    tags: '攻击', desc: '每 2 秒吐出 20 伤害的果核；僵尸贴近时沿本行冲锋 3 格，重创并击退路径上的僵尸后消失', short: '喷籽与冲锋',
    attack: true, damage: 20, interval: 2, shotSpeed: 360, chargeDamage: 420, chargeCells: 3, chargeKnock: 56, touchRange: 58
  }
});

for (const id of B4_PLANT_IDS) if (PLANT_ORDER.indexOf(id) < 0) PLANT_ORDER.push(id);
const FOURTH_BATCH_SET = new Set(B4_PLANT_IDS);

/* 重新按 5 大功能分类生成选卡标签与卡片列表（原数组为 const，复用内容） */
PLANT_TABS.length = 0;
for (const role of PLANT_ROLES) {
  PLANT_TABS.push(PLANT_ORDER.filter((id) => { const def = PLANTS[id]; return !!def && role.tags.indexOf(def.tags) >= 0; }));
}
TAB_LABELS.length = 0;
PLANT_ROLES.forEach((role, i) => TAB_LABELS.push(role.label + ' ' + PLANT_TABS[i].length));
for (const lv of LEVELS) {
  if (lv && typeof lv.selectSub === 'string') lv.selectSub = lv.selectSub.replace('60 种', '80 种');
}

/* 高坚果可挡下撑杆跳 / 跳跳僵尸的翻越 */
POGO_STOP_SET.add('tallnut');
if (typeof POLEVAULT_STOP_SET !== 'undefined' && POLEVAULT_STOP_SET && POLEVAULT_STOP_SET.add) POLEVAULT_STOP_SET.add('tallnut');

/* ============================== 第四批植物像素画（18×22） ============================== */
function b4P(w, h, fn) { return makeSprite(w, h, fn); }
function b4Eyes(p, y, c, c2) {
  p.rect(6, y, 2, 2, '#1a1418'); p.rect(10, y, 2, 2, '#1a1418');
  p.set(6, y, c || '#ffffff'); p.set(10, y, c || '#ffffff');
  if (c2) { p.set(7, y + 1, c2); p.set(11, y + 1, c2); }
}

function drawB4Puffshroom(p, frame) {
  const up = frame === 1 ? -1 : 0;
  // 短菌柄
  p.rect(7, 12, 5, 9, '#e9e0f2'); p.rect(7, 12, 2, 9, '#fbf6ff'); p.rect(10, 15, 2, 6, '#c9b8dc');
  p.rect(5, 19, 3, 2, '#d7cbe6'); p.rect(11, 19, 3, 2, '#d7cbe6');
  // 圆伞盖
  p.ell(9, 9 + up, 7.2, 5.6, '#b99be8'); p.ell(9, 8 + up, 6.4, 4.6, '#d7c2fb');
  p.ell(6.2, 6.2 + up, 2.2, 1.4, '#f3ebff', true); p.ell(12.4, 7.2 + up, 1.6, 1.0, '#c9b0f2', true);
  // 伞沿喷口
  p.rect(14, 10 + up, 3, 2, '#8f72c8'); p.rect(16, 11 + up, 1, 1, '#5a3f92');
  p.rect(2, 11 + up, 2, 2, '#8f72c8');
  // 奶黄斑点
  p.set(7, 5 + up, '#ffe9a8'); p.set(11, 6 + up, '#ffe9a8'); p.set(9, 3 + up, '#fff3c8'); p.set(4, 8 + up, '#ffe9a8');
  // 呆萌圆眼
  p.ell(7, 13, 1.6, 1.8, '#ffffff'); p.ell(11.2, 13, 1.6, 1.8, '#ffffff');
  p.rect(7, 13, 1, 2, '#2b1e3a'); p.rect(11, 13, 1, 2, '#2b1e3a');
  p.rect(8, 16, 2, 1, '#8f72c8');
  if (frame === 1) { p.set(15, 9, '#f0e4ff'); p.set(16, 7, '#d7c2fb'); }
  p.outline('#2a1e3c');
}

function drawB4TwinSunflower(p, frame) {
  const sway = frame === 1 ? 1 : 0;
  // 花茎与宽叶
  p.rect(8, 11, 3, 10, '#3f8a2c'); p.rect(8, 11, 1, 10, '#66c43a');
  p.ell(3.6, 18.2, 3.6, 1.9, '#3f8a2c'); p.ell(3.2, 17.6, 2.0, 0.9, '#8bd34d', true);
  p.ell(14.6, 18.2, 3.6, 1.9, '#3f8a2c'); p.ell(14.8, 17.6, 2.0, 0.9, '#8bd34d', true);
  // 两朵花盘
  const heads = [[5.4, 6.8], [12.6, 7.4]];
  for (let h = 0; h < 2; h++) {
    const hx = heads[h][0], hy = heads[h][1] + (frame === 1 ? -1 : 0) * (h ? 1 : 0);
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      p.ell(hx + Math.cos(a) * 3.4, hy + Math.sin(a) * 3.2, 1.8, 1.8, '#e08a12');
      p.ell(hx + Math.cos(a) * 3.0, hy + Math.sin(a) * 2.8, 1.4, 1.4, '#ffd534');
    }
    p.ell(hx, hy, 2.8, 2.6, '#8a4f16'); p.ell(hx, hy, 2.1, 2.0, '#b87324');
    p.rect(Math.round(hx - 1.4), Math.round(hy - 0.6), 1, 1, '#fff3d8'); p.rect(Math.round(hx + 0.8), Math.round(hy - 0.6), 1, 1, '#fff3d8');
    p.rect(Math.round(hx - 1), Math.round(hy + 0.4), 2, 1, '#5c3603');
  }
  p.set(1, 4, '#fff3a0'); p.set(16, 3, '#fff3a0'); p.set(15, 12, '#ffd534');
  p.outline('#1e3a18');
}

function drawB4Tallnut(p, frame) {
  // 长条坚果
  p.ell(9, 12.5, 5.2, 9.2, '#8a5a33'); p.ell(9, 12.2, 4.4, 8.4, '#b07a48');
  p.ell(7.2, 10.5, 1.6, 3.6, '#d9a86a', true); p.ell(11.4, 15.0, 1.6, 3.2, '#965f33', true);
  // 纵向纹理
  p.line(9, 5, 9, 9, '#8a5a33'); p.line(10, 16, 10, 20, '#8a5a33'); p.line(7, 17, 7, 19, '#965f33');
  // 嫩芽
  p.rect(8, 1, 1, 3, '#3f8a2c'); p.ell(7, 1.6, 1.6, 1.0, '#66c43a'); p.ell(10, 1.6, 1.6, 1.0, '#66c43a');
  p.set(7, 1, '#9be85a'); p.set(10, 2, '#9be85a');
  // 严肃小眼与嘴
  p.rect(6, 9, 2, 2, '#231a12'); p.rect(10, 9, 2, 2, '#231a12');
  p.set(6, 9, '#fff3d8'); p.set(10, 9, '#fff3d8');
  p.rect(5, 8, 3, 1, '#4a2f1e'); p.rect(10, 8, 3, 1, '#4a2f1e');
  p.rect(8, 13, 2, 1, '#4a2f1e');
  if (frame === 1) { p.set(4, 11, '#d9a86a'); p.set(14, 13, '#6e4526'); }
  p.outline('#2a1a0c');
}

function drawB4FirePeashooter(p, frame) {
  // 茎叶
  p.rect(7, 14, 3, 7, '#b8451e'); p.rect(7, 14, 1, 7, '#e06a28');
  p.ell(4.2, 18.4, 3.2, 1.6, '#3f8a2c'); p.ell(4.0, 17.9, 1.8, 0.8, '#8bd34d', true);
  // 火焰头
  const b = frame === 1 ? 1 : 0;
  p.ell(8.6, 9.6, 5.4, 5.2, '#d9481e'); p.ell(8.6, 9.4, 4.6, 4.4, '#ff7a2a');
  p.ell(7.4, 7.8, 2.2, 1.8, '#ffb347', true);
  // 烤红嘴筒（朝右）
  p.rect(12, 8, 5, 5, '#c93a18'); p.rect(13, 8, 4, 4, '#ff8c2e'); p.ell(16.2, 10.6, 1.6, 2.0, '#7a1f10'); p.ell(16.2, 10.6, 1.0, 1.4, '#ffd534');
  // 头顶火苗
  p.rect(8, 2 + b, 2, 4, '#ffd534'); p.set(8, 1 + b, '#fff3a0'); p.set(9, 0 + b, '#ff8c1e'); p.set(10, 3 + b, '#ff5a3d'); p.set(7, 4, '#ff8c1e');
  // 火热眼神
  p.rect(7, 8, 3, 2, '#fff3d8'); p.rect(11, 8, 2, 2, '#fff3d8'); p.rect(8, 8, 2, 2, '#2a1010'); p.rect(11, 8, 1, 2, '#2a1010');
  p.rect(6, 7, 4, 1, '#7a1f10'); p.rect(11, 7, 3, 1, '#7a1f10');
  // 身上火焰纹
  p.set(7, 16, '#ffd534'); p.set(5, 13, '#ffb347'); p.set(12, 14, '#ffd534');
  if (frame === 1) { p.set(15, 7, '#fff3a0'); p.set(14, 5, '#ff8c1e'); }
  p.outline('#3a1208');
}

function drawB4SplitPea(p, frame) {
  const b = frame === 1 ? 1 : 0;
  // 茎
  p.rect(8, 14, 3, 7, '#3f8a2c'); p.rect(8, 14, 1, 7, '#66c43a');
  p.ell(4.4, 19.0, 3.0, 1.4, '#3f8a2c'); p.ell(14.0, 19.0, 3.0, 1.4, '#3f8a2c');
  // 小脑袋（朝左）
  p.ell(5.6, 12.4, 4.0, 3.8, '#3f8a2c'); p.ell(5.6, 12.4, 3.2, 3.0, '#66c43a');
  p.rect(0, 11, 3, 3, '#3f8a2c'); p.rect(1, 11, 2, 2, '#4f9a34');
  p.rect(4, 11, 2, 2, '#fff3d8'); p.rect(4, 11, 1, 2, '#1a1410');
  p.rect(6, 11, 2, 1, '#2f6a22');
  // 大脑袋（朝右）
  p.ell(11.4, 7.8 + b, 5.2, 5.2, '#3f8a2c'); p.ell(11.4, 7.6 + b, 4.4, 4.4, '#66c43a');
  p.rect(15, 6 + b, 3, 5, '#3f8a2c'); p.rect(16, 6 + b, 2, 4, '#66c43a'); p.ell(17.8, 8.2 + b, 1.1, 1.5, '#1f4a16');
  p.ell(9.2, 6.2 + b, 1.8, 2.0, '#fff3d8'); p.rect(10, 6 + b, 1, 2, '#1a1410');
  p.rect(8, 4.6 + b, 3, 1, '#2f6a22');
  // 头顶两片叶子
  p.ell(11.6, 1.8 + b, 2.8, 1.3, '#66c43a'); p.ell(13.6, 2.6 + b, 2.0, 1.0, '#8bd34d');
  p.set(11, 1 + b, '#9be85a');
  if (frame === 1) { p.set(19, 9, '#c0ec5e'); p.set(0, 10, '#c0ec5e'); }
  p.outline('#12260e');
}

function drawB4Aloe(p, frame) {
  const open = frame === 1 ? 1 : 0;
  // 多肉叶片由中心向外张开
  const leaves = [[3.2, 9.2], [14.8, 9.2], [2.4, 14.4], [15.6, 14.4], [6.0, 4.4], [12.0, 4.4]];
  for (let i = 0; i < leaves.length; i++) {
    const lx = leaves[i][0], ly = leaves[i][1] - (open && i < 4 ? 1 : 0);
    p.ell(lx, ly, 2.8, 4.4, '#2f7a3c');
    p.ell(lx, ly - 0.4, 2.0, 3.6, '#63b85a');
    p.ell(lx - 0.4, ly - 1.0, 0.9, 2.2, '#a8e08a', true);
    // 叶缘小锯齿
    p.set(Math.round(lx) - 2, Math.round(ly) - 2, '#2f7a3c'); p.set(Math.round(lx) + 2, Math.round(ly) - 2, '#2f7a3c');
  }
  // 中央躯干与温柔笑脸
  p.ell(9, 13.6, 4.6, 5.4, '#3f8f46'); p.ell(9, 13.4, 3.8, 4.6, '#8fd472');
  p.rect(7, 12, 1, 2, '#1a2a14'); p.rect(11, 12, 1, 2, '#1a2a14');
  p.set(6, 11, '#3f8f46'); p.set(12, 11, '#3f8f46');
  p.rect(8, 15, 3, 1, '#2f6a32'); p.set(7, 14, '#c9f0a8'); p.set(11, 14, '#c9f0a8');
  // 透明凝胶珠
  p.set(13, 10, '#d8f8ff'); p.set(14, 12, '#a8e6f5'); p.set(4, 12, '#d8f8ff'); p.set(15, 7, '#ffffff');
  if (frame === 1) { p.set(2, 5, '#d8f8ff'); p.set(16, 4, '#a8e6f5'); }
  p.outline('#143018');
}

function drawB4InfiNut(p, frame) {
  const glitch = frame === 1;
  // 半透明蓝色全息坚果轮廓
  p.ell(9, 11.8, 6.2, 8.2, '#2f6ab8'); p.ell(9, 11.6, 5.5, 7.5, '#63b8f0');
  p.ell(7.0, 9.0, 1.8, 3.2, '#a8e0ff', true); p.ell(11.4, 15.4, 1.6, 2.8, '#3f8ad0', true);
  // 像素网格
  for (let y = 5; y <= 19; y += 4) for (let x = 4; x <= 14; x += 4) if (p.get(x, y)) p.set(x, y, '#bff0ff');
  // 扫描线
  p.rect(4, 8, 10, 1, '#e8fbff'); p.rect(5, 15, 8, 1, '#d0f4ff');
  // 亮白眼睛
  p.rect(6, 10, 2, 2, '#ffffff'); p.rect(10, 10, 2, 2, '#ffffff');
  if (glitch) { p.rect(10, 13, 3, 2, '#1e4a80'); p.set(5, 16, '#1e4a80'); p.set(12, 6, '#1e4a80'); }
  else { p.rect(8, 14, 2, 1, '#2f6ab8'); }
  p.outline('#102a4a');
}

function drawB4SweetPotato(p, frame) {
  const wob = frame === 1 ? 1 : 0;
  // 橙红甘薯身体（小水雷状）
  p.ell(9 + wob * 0.4, 14.6, 6.6, 5.2, '#b8452a'); p.ell(9 + wob * 0.4, 14.2, 5.8, 4.4, '#e0703a');
  p.ell(6.8, 12.4, 1.8, 1.4, '#ffa45a', true); p.ell(11.8 + wob, 16.4, 1.6, 1.2, '#c9582a', true);
  // 烤薯暖色纹理
  p.rect(4, 12, 3, 1, '#c9582a'); p.rect(12, 15, 3, 1, '#c9582a'); p.rect(7, 18, 3, 1, '#b8452a');
  // 头顶两片绿叶
  p.rect(8, 6, 2, 4, '#3f8a2c'); p.ell(6.2, 6.0, 2.4, 1.4, '#66c43a'); p.ell(11.4, 5.6, 2.4, 1.4, '#8bd34d');
  p.set(5, 5, '#9be85a'); p.set(12, 5, '#9be85a');
  // 爱心形眼睛 + 甜笑
  p.rect(5, 12, 2, 2, '#ff4f7a'); p.rect(7, 12, 2, 2, '#ff4f7a'); p.rect(6, 13, 2, 1, '#ff4f7a');
  p.rect(10, 12, 2, 2, '#ff4f7a'); p.rect(12, 12, 2, 2, '#ff4f7a'); p.rect(11, 13, 2, 1, '#ff4f7a');
  p.set(6, 11, '#ffffff'); p.set(11, 11, '#ffffff');
  p.rect(8, 16, 3, 1, '#7a2a1a'); p.set(7, 15, '#7a2a1a'); p.set(11, 15, '#7a2a1a');
  // 两边伸出的藤蔓
  p.line(2, 15, 1, 18 + wob, '#3f8a2c'); p.set(0, 19, '#66c43a'); p.line(16, 15, 17, 18 - wob, '#3f8a2c'); p.set(17, 19, '#66c43a');
  p.outline('#3a140c');
}

function drawB4ElectricCurrant(p, frame) {
  const b = frame === 1 ? 1 : 0;
  // 圆滚滚紫红身体
  p.ell(9, 14.4, 5.6, 5.2, '#7a1f4a'); p.ell(9, 14.2, 4.9, 4.4, '#c03872');
  p.ell(7.0, 12.2, 1.6, 1.2, '#ff7aa8', true);
  // 电极硬刺
  p.rect(2, 13, 2, 2, '#d8d0e8'); p.rect(14, 13, 2, 2, '#d8d0e8'); p.rect(8, 19, 2, 2, '#d8d0e8');
  p.set(1, 12, '#ffffff'); p.set(16, 12, '#ffffff');
  // 弯曲放电藤
  p.line(8, 9, 7, 6, '#6a2a8a'); p.line(7, 6, 10, 4, '#6a2a8a'); p.line(10, 4, 12, 6, '#6a2a8a');
  p.set(9, 2 + b, '#fff36a'); p.set(11, 3 + b, '#7ae8ff'); p.set(12, 5 + b, '#fff36a'); p.set(6, 4, '#7ae8ff');
  // 闪亮眼睛
  p.rect(6, 13, 2, 2, '#ffffff'); p.rect(10, 13, 2, 2, '#ffffff');
  p.set(7, 13, '#3a0f2a'); p.set(11, 13, '#3a0f2a');
  p.rect(8, 16, 2, 1, '#5a1636');
  // 小电火花
  p.set(3, 10, '#7ae8ff'); p.set(15, 9, '#fff36a'); p.set(4, 17, '#fff36a');
  p.outline('#2a0c1e');
}

function drawB4GooPeashooter(p, frame) {
  const b = frame === 1 ? 1 : 0;
  // 茎
  p.rect(7, 14, 3, 7, '#2f8a7a'); p.rect(7, 14, 1, 7, '#5fc8b0');
  p.ell(4.2, 18.4, 3.0, 1.5, '#2f7a5a'); p.ell(4.0, 17.9, 1.7, 0.8, '#7fe0b0', true);
  // 青绿色果冻头
  p.ell(8.6, 9.4 + b, 5.2, 4.8, '#1f6a5e'); p.ell(8.6, 9.2 + b, 4.4, 4.0, '#3fb89a');
  p.ell(7.2, 7.6 + b, 2.0, 1.4, '#a8f5d8', true);
  // 果冻管嘴筒（朝右）
  p.rect(12, 8 + b, 5, 4, '#1f6a5e'); p.rect(13, 8 + b, 4, 3, '#5fd8b8'); p.ell(16.2, 9.8 + b, 1.5, 1.8, '#0f3a34');
  p.set(16, 10 + b, '#a8f5d8');
  // 黏液包裹与滴落水珠
  p.rect(4, 12 + b, 9, 1, '#7fe8c8'); p.set(5, 14, '#a8f5d8'); p.set(12, 15, '#7fe8c8');
  p.rect(8, 2 + b, 1, 3, '#a8f5d8'); p.set(9, 5 + b, '#d8fff0');
  // 懒洋洋眼神
  p.rect(6, 9 + b, 3, 1, '#fff3d8'); p.rect(10, 9 + b, 2, 1, '#fff3d8'); p.set(9, 9 + b, '#123a32'); p.set(12, 9 + b, '#123a32');
  p.rect(5, 8 + b, 4, 1, '#1f6a5e'); p.rect(10, 8 + b, 2, 1, '#1f6a5e');
  p.rect(7, 12 + b, 2, 1, '#123a32');
  p.outline('#0c2a26');
}

function drawB4ExplodeNut(p, frame) {
  const swell = frame === 1;
  const s = swell ? 0.5 : 0;
  // 橙红爆炸坚果
  p.ell(9, 12.6, 5.6 + s, 6.6 + s, '#7a2414'); p.ell(9, 12.4, 4.8 + s, 5.8 + s, '#e0522a');
  p.ell(7.0, 10.2, 1.8, 2.6, '#ff8c5a', true);
  // 铆钉裂纹
  p.rect(5, 10, 1, 1, '#ffd534'); p.rect(12, 12, 1, 1, '#ffd534'); p.rect(7, 16, 1, 1, '#ffd534'); p.rect(11, 16, 1, 1, '#ffd534');
  p.line(6, 14, 8, 15, '#7a2414'); p.line(10, 9, 12, 10, '#7a2414');
  // 弯曲引线
  p.line(9, 6, 10, 3, '#4a3a2a'); p.line(10, 3, 13, 2, '#4a3a2a');
  if (swell) { p.set(14, 1, '#fff36a'); p.set(15, 2, '#ff8c1e'); p.set(13, 0, '#ffd534'); }
  else { p.set(14, 1, '#ff8c1e'); p.set(15, 0, '#ffd534'); }
  // 紧皱眉毛与决绝表情
  p.rect(5, 10, 3, 1, '#3a1008'); p.rect(10, 10, 3, 1, '#3a1008');
  p.rect(6, 12, 2, 2, '#fff3d8'); p.rect(10, 12, 2, 2, '#fff3d8'); p.set(7, 12, '#2a0c06'); p.set(10, 12, '#2a0c06');
  p.rect(8, 15, 3, 1, '#3a1008');
  p.outline('#2a0c06');
}

function drawB4SolarTomato(p, frame) {
  const jump = frame === 1 ? -1 : 0;
  // 红番茄
  p.ell(9, 13.4 + jump, 6.2, 5.6, '#8a1f1a'); p.ell(9, 13.2 + jump, 5.4, 4.8, '#e8402e');
  p.ell(6.8, 11.0 + jump, 1.8, 1.4, '#ff8c6a', true);
  // 太阳纹路
  p.rect(9, 9 + jump, 1, 9, '#ffb347'); p.rect(5, 13 + jump, 9, 1, '#ffb347');
  p.set(6, 10 + jump, '#ffd534'); p.set(12, 16 + jump, '#ffd534');
  // 金色番茄蒂（小太阳）
  p.rect(8, 6 + jump, 2, 3, '#3f8a2c');
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; p.set(Math.round(9 + Math.cos(a) * 2.4), Math.round(6 + jump + Math.sin(a) * 1.8), i % 2 ? '#ffd534' : '#ffe9a8'); }
  p.set(9, 6 + jump, '#fff3a0');
  // 眯成月牙的眼睛与灿烂笑容
  p.rect(5, 13 + jump, 2, 1, '#3a0c08'); p.set(6, 12 + jump, '#3a0c08');
  p.rect(11, 13 + jump, 2, 1, '#3a0c08'); p.set(11, 12 + jump, '#3a0c08');
  p.rect(7, 15 + jump, 4, 1, '#3a0c08'); p.set(6, 14 + jump, '#3a0c08'); p.set(11, 14 + jump, '#3a0c08');
  // 微微发光
  p.set(1, 8 + jump, '#ffe36a'); p.set(16, 10 + jump, '#ffe36a'); p.set(15, 5 + jump, '#fff3a0');
  p.outline('#3a0c08');
}

function drawB4Dandelion(p, frame) {
  const puff = frame === 1;
  // 细茎与叶
  p.rect(8, 12, 2, 9, '#3f8a2c'); p.ell(4.4, 18.0, 3.0, 1.5, '#3f8a2c'); p.ell(13.6, 18.4, 2.8, 1.4, '#4f9a34');
  // 白色绒球
  p.ell(9, 8, 6.4 + (puff ? 1 : 0), 5.6 + (puff ? 1 : 0), '#b8c8d8'); p.ell(9, 8, 5.6 + (puff ? 1 : 0), 4.8 + (puff ? 1 : 0), '#f4f8fc');
  // 毛绒种子
  p.rect(9, 2, 1, 2, '#ffffff'); p.rect(3, 6, 2, 1, '#ffffff'); p.rect(14, 6, 2, 1, '#ffffff');
  p.set(5, 4, '#ffffff'); p.set(13, 4, '#ffffff'); p.set(4, 10, '#e8f0f8'); p.set(15, 10, '#e8f0f8');
  // 黄色花心
  p.ell(9, 8, 2.6, 2.4, '#e0a81c'); p.ell(9, 8, 2.0, 1.8, '#ffd534'); p.set(8, 7, '#fff3a0');
  // 鼓腮帮 + 认真眼睛
  p.rect(6, 8, 2, 2, '#2a2a1a'); p.rect(10, 8, 2, 2, '#2a2a1a'); p.set(6, 8, '#ffffff'); p.set(10, 8, '#ffffff');
  p.ell(4.6, 11.4, 1.4, 1.2, '#ffe9a8'); p.ell(13.4, 11.4, 1.4, 1.2, '#ffe9a8');
  if (puff) { p.set(0, 4, '#ffffff'); p.set(17, 3, '#ffffff'); p.set(16, 12, '#ffffff'); }
  p.outline('#1a2a34');
}

function drawB4Moonflower(p, frame) {
  const open = frame === 1 ? 1 : 0;
  // 深蓝绿茎叶
  p.rect(8, 13, 2, 8, '#1f5a5a'); p.ell(4.4, 18.4, 3.2, 1.5, '#1f5a5a'); p.ell(13.8, 18.6, 3.2, 1.4, '#256a68');
  // 银蓝月牙花瓣
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI * 2 * i) / 6 - Math.PI / 2;
    const r = open ? 6.2 : 5.6;
    p.ell(9 + Math.cos(a) * r * 0.82, 8.4 + Math.sin(a) * r * 0.78, 2.8, 2.2, '#3a6a9a');
    p.ell(9 + Math.cos(a) * r * 0.78, 8.2 + Math.sin(a) * r * 0.72, 2.2, 1.7, '#9fd0f0');
    p.set(Math.round(9 + Math.cos(a) * r), Math.round(8.4 + Math.sin(a) * r * 0.9), '#e8f8ff');
  }
  // 白色满月花心
  p.ell(9, 8.4, 3.4, 3.2, '#bfe0f5'); p.ell(9, 8.4, 2.8, 2.6, '#ffffff');
  p.ell(8.2, 7.6, 1.0, 0.8, '#fffbe0', true);
  // 温柔眼睛
  p.rect(7, 8, 1, 2, '#1f3a5a'); p.rect(10, 8, 1, 2, '#1f3a5a'); p.set(6, 11, '#9fd0f0'); p.set(11, 11, '#9fd0f0');
  // 漂浮淡蓝星点
  p.set(1, 4, '#bfe8ff'); p.set(16, 5, '#bfe8ff'); p.set(15, 12, '#e8f8ff'); p.set(2, 10, '#e8f8ff');
  p.outline('#12243a');
}

function drawB4ShadowShroom(p, frame) {
  const drip = frame === 1;
  // 短柄
  p.rect(7, 13, 4, 8, '#4a2f5a'); p.rect(7, 13, 2, 8, '#6a4680');
  // 黑紫小雨伞
  p.ell(9, 9.4, 7.4, 5.2, '#2a1638'); p.ell(9, 9.0, 6.6, 4.4, '#4f2a6a');
  p.ell(6.4, 6.6, 2.0, 1.2, '#7a4a9a', true);
  // 垂下的暗紫孢子雾
  p.rect(2, 12, 2, 2 + (drip ? 1 : 0), '#5a3278'); p.rect(15, 12, 2, 2 + (drip ? 1 : 0), '#5a3278');
  p.rect(5, 13, 1, 2, '#3a1e52'); p.rect(12, 13, 1, 2, '#3a1e52');
  if (drip) { p.set(4, 15, '#9a6ac0'); p.set(14, 16, '#9a6ac0'); p.set(16, 9, '#7a4a9a'); }
  // 半闭阴郁眼
  p.rect(6, 10, 2, 1, '#d7c2f2'); p.rect(10, 10, 2, 1, '#d7c2f2'); p.set(7, 11, '#1a0c26'); p.set(11, 11, '#1a0c26');
  p.rect(8, 13, 2, 1, '#2a1638');
  // 菌盖紫斑
  p.set(8, 6, '#7a4a9a'); p.set(12, 8, '#7a4a9a');
  p.outline('#120816');
}

function drawB4ShadowPeashooter(p, frame) {
  const b = frame === 1 ? 1 : 0;
  // 暗紫茎
  p.rect(7, 14, 3, 7, '#3a1e52'); p.rect(7, 14, 1, 7, '#5a3278');
  p.ell(4.2, 18.6, 3.0, 1.5, '#2f1842'); p.ell(4.0, 18.1, 1.6, 0.8, '#6a4680', true);
  // 暗影头
  p.ell(8.8, 9.6 + b, 5.2, 5.0, '#2a123a'); p.ell(8.8, 9.4 + b, 4.4, 4.2, '#4f2a6a');
  // 叶片兜帽
  p.ell(8.4, 5.0 + b, 6.0, 2.6, '#2f5a3a'); p.ell(7.4, 4.4 + b, 4.0, 1.8, '#4f8f5a');
  p.ell(13.6, 5.6 + b, 2.2, 1.4, '#3f7a4a'); p.set(5, 4 + b, '#8bd34d');
  // 黑曜石嘴筒
  p.rect(12, 8 + b, 5, 4, '#1a0c26'); p.rect(13, 8 + b, 4, 3, '#3a2050'); p.ell(16.2, 9.8 + b, 1.4, 1.8, '#0e0616'); p.set(16, 10 + b, '#b07ad9');
  // 泛紫光的眼睛
  p.rect(6, 9 + b, 3, 2, '#e8d0ff'); p.rect(10, 9 + b, 2, 2, '#e8d0ff'); p.rect(7, 9 + b, 1, 2, '#8a3fd0'); p.rect(11, 9 + b, 1, 2, '#8a3fd0');
  p.set(6, 8 + b, '#5a3278'); p.set(10, 8 + b, '#5a3278');
  // 暗纹
  p.set(8, 14, '#2f1842'); p.set(10, 16, '#2f1842'); p.set(6, 16, '#5a3278');
  if (frame === 1) { p.set(15, 6 + b, '#b07ad9'); p.set(17, 11 + b, '#7a4a9a'); }
  p.outline('#0e0616');
}

function drawB4Parsnip(p, frame) {
  const b = frame === 1 ? 1 : 0;
  // 米黄粗壮根身
  p.ell(9, 13.6, 4.6, 7.2, '#8a6a3a'); p.ell(9, 13.4, 3.8, 6.4, '#efe0b8');
  p.ell(7.6, 11.2, 1.4, 3.0, '#fff6dc', true); p.ell(11.2, 15.6, 1.2, 2.4, '#d8c48f', true);
  // 根须角
  p.rect(4, 14, 2, 1, '#d8c48f'); p.rect(12, 14, 2, 1, '#d8c48f'); p.set(3, 13, '#8a6a3a'); p.set(14, 13, '#8a6a3a');
  // 绿色莫西干头
  p.rect(9, 1 + b, 2, 6, '#3f8a2c'); p.rect(8, 2 + b, 1, 4, '#66c43a'); p.rect(11, 3 + b, 1, 3, '#66c43a');
  p.set(9, 0 + b, '#8bd34d'); p.set(11, 2 + b, '#8bd34d'); p.set(7, 4 + b, '#3f8a2c');
  // 倔强眼睛
  p.rect(6, 11, 2, 2, '#fff3d8'); p.rect(10, 11, 2, 2, '#fff3d8');
  p.rect(7, 11, 1, 2, '#2a1a10'); p.rect(10, 11, 1, 2, '#2a1a10');
  p.rect(5, 10, 3, 1, '#4a2f1e'); p.rect(10, 10, 3, 1, '#4a2f1e');
  p.rect(8, 14, 2, 1, '#4a2f1e');
  // 前蹄刨地
  p.rect(6, 19, 3, 2, '#d8c48f'); p.rect(10, 19, 3, 2, '#d8c48f'); p.set(5, 20, '#8a6a3a'); p.set(13, 20, '#8a6a3a');
  if (frame === 1) { p.set(2, 18, '#c9b38a'); p.set(15, 19, '#c9b38a'); p.set(1, 20, '#8a6a3a'); }
  p.outline('#2a1a10');
}

function drawB4Starfruit(p, frame) {
  const sp = frame === 1 ? 1 : 0;
  // 五角星形身体
  const pts = [[9, 2], [11.2, 7.6], [17.2, 8.0], [12.6, 12.0], [14.4, 18.4], [9, 15.0], [3.6, 18.4], [5.4, 12.0], [0.8, 8.0], [6.8, 7.6]];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b2 = pts[(i + 1) % pts.length];
    for (let t = 0; t <= 1; t += 0.12) p.set(Math.round(a[0] + (b2[0] - a[0]) * t), Math.round(a[1] + (b2[1] - a[1]) * t), '#d99a12');
  }
  for (let y = 3; y <= 18; y++) for (let x = 1; x <= 17; x++) {
    if (!p.get(x, y)) continue;
    const cx = x + 0.5 - 9, cy = y + 0.5 - 10;
    if (Math.abs(cx) + Math.abs(cy) < 9.6) p.set(x, y, Math.abs(cx) + Math.abs(cy) < 5.6 ? '#ffe36a' : '#ffc928');
  }
  // 棱角高光
  p.set(9, 3, '#fff6c0'); p.set(6, 8, '#fff6c0'); p.set(12, 8, '#fff6c0'); p.set(4, 16, '#ffe36a'); p.set(13, 16, '#ffe36a');
  // 眨眼笑脸
  p.rect(6, 10, 2, 2, '#3a2608'); p.rect(11, 10, 2, 1, '#3a2608'); p.set(11, 10, '#3a2608'); p.set(12, 11, '#3a2608');
  p.rect(8, 12, 3, 1, '#3a2608'); p.set(7, 11, '#d99a12'); p.set(11, 12, '#d99a12');
  // 头顶小绿叶
  p.ell(13.6, 3.0, 2.2, 1.0, '#3f8a2c'); p.ell(15.0, 2.2, 1.6, 0.8, '#8bd34d'); p.set(14, 3, '#8bd34d');
  if (sp) { p.set(2, 4, '#fff6c0'); p.set(16, 14, '#fff6c0'); }
  p.outline('#3a2608');
}

function drawB4Toadstool(p, frame) {
  const open = frame === 1;
  // 米黄粗柄
  p.rect(6, 12, 7, 9, '#8a7048'); p.rect(6, 12, 4, 9, '#d8c088'); p.rect(9, 14, 3, 7, '#b89c68');
  // 宽大菌盖（蟾蜍背）
  p.ell(9, 8.4, 8.6, 5.6, '#6a5230'); p.ell(9, 8.0, 7.8, 4.8, '#c9ad78'); p.ell(9, 7.4, 6.4, 3.4, '#e0c898');
  // 浅褐斑点与疙瘩
  p.ell(5.0, 6.6, 1.6, 1.2, '#9a7a4a'); p.ell(12.4, 6.2, 1.8, 1.2, '#9a7a4a'); p.ell(8.6, 4.2, 1.2, 0.9, '#9a7a4a');
  p.set(4, 9, '#7a5e36'); p.set(13, 9, '#7a5e36'); p.set(9, 9, '#b0925e');
  // 鼓鼓的眼睛
  p.ell(5.4, 10.2, 1.8, 1.8, '#ffffff'); p.ell(12.6, 10.2, 1.8, 1.8, '#ffffff');
  p.rect(5, 10, 1, 2, '#1a1410'); p.rect(12, 10, 1, 2, '#1a1410');
  // 宽大嘴巴
  if (open) { p.ell(9, 14.4, 4.0, 3.0, '#2a120c'); p.rect(6, 12, 6, 1, '#fff3d8'); p.rect(7, 16, 4, 1, '#c94a3a'); }
  else { p.rect(6, 14, 6, 1, '#4a2f1e'); p.set(6, 13, '#4a2f1e'); p.set(11, 13, '#4a2f1e'); }
  if (frame === 1) { p.set(2, 4, '#ffe9a8'); p.set(16, 5, '#ffe9a8'); }
  p.outline('#2a1e10');
}

function drawB4Guacodile(p, frame) {
  const chomp = frame === 1;
  // 半个牛油果：深绿粗糙外皮 + 浅绿果肉
  p.ell(9, 12.6, 6.6, 8.0, '#1f3a1e'); p.ell(9, 12.4, 5.8, 7.2, '#2f5a2a');
  p.ell(9, 12.6, 4.8, 6.2, '#8fc45a'); p.ell(9, 12.4, 4.0, 5.4, '#c9e88a');
  // 外皮疙瘩
  p.set(3, 12, '#3f6a2e'); p.set(14, 10, '#3f6a2e'); p.set(4, 17, '#3f6a2e'); p.set(14, 17, '#3f6a2e');
  // 圆鼻子果核
  p.ell(9, 10.6, 2.6, 2.4, '#6a4a22'); p.ell(8.6, 10.0, 1.8, 1.6, '#a87a3a'); p.set(8, 9, '#d9a86a');
  // 咧到两侧的嘴巴与小牙
  if (chomp) { p.ell(9, 15.2, 4.4, 2.6, '#3a1a12'); p.rect(6, 14, 2, 2, '#fff3d8'); p.rect(10, 14, 2, 2, '#fff3d8'); p.rect(8, 16, 2, 2, '#fff3d8'); }
  else { p.rect(4, 14, 10, 1, '#3a1a12'); p.set(4, 13, '#3a1a12'); p.set(13, 13, '#3a1a12'); p.set(5, 15, '#fff3d8'); p.set(8, 15, '#fff3d8'); p.set(11, 15, '#fff3d8'); }
  // 顶部叶子背鳍
  p.ell(9, 3.2, 2.8, 1.8, '#2f7a3c'); p.ell(9.4, 2.8, 1.8, 1.0, '#66c43a'); p.rect(9, 4, 1, 3, '#2f7a3c');
  // 小眼睛（贴近时变红）
  const eye = frame === 1 ? '#ff3a2a' : '#ffffff';
  p.rect(6, 7, 2, 2, eye); p.rect(11, 7, 2, 2, eye); p.set(7, 8, '#1a1410'); p.set(11, 8, '#1a1410');
  p.outline('#10200e');
}

PLANT_SPR.puffshroom = [b4P(18, 22, (p) => drawB4Puffshroom(p, 0)), b4P(18, 22, (p) => drawB4Puffshroom(p, 1))];
PLANT_SPR.twinsunflower = [b4P(18, 22, (p) => drawB4TwinSunflower(p, 0)), b4P(18, 22, (p) => drawB4TwinSunflower(p, 1))];
PLANT_SPR.tallnut = b4P(18, 22, (p) => drawB4Tallnut(p, 0));
PLANT_SPR.firepeashooter = [b4P(18, 22, (p) => drawB4FirePeashooter(p, 0)), b4P(18, 22, (p) => drawB4FirePeashooter(p, 1))];
PLANT_SPR.splitpea = [b4P(18, 22, (p) => drawB4SplitPea(p, 0)), b4P(18, 22, (p) => drawB4SplitPea(p, 1))];
PLANT_SPR.aloe = [b4P(18, 22, (p) => drawB4Aloe(p, 0)), b4P(18, 22, (p) => drawB4Aloe(p, 1))];
PLANT_SPR.infinut = [b4P(18, 22, (p) => drawB4InfiNut(p, 0)), b4P(18, 22, (p) => drawB4InfiNut(p, 1))];
PLANT_SPR.sweetpotato = [b4P(18, 22, (p) => drawB4SweetPotato(p, 0)), b4P(18, 22, (p) => drawB4SweetPotato(p, 1))];
PLANT_SPR.electriccurrant = [b4P(18, 22, (p) => drawB4ElectricCurrant(p, 0)), b4P(18, 22, (p) => drawB4ElectricCurrant(p, 1))];
PLANT_SPR.goopeashooter = [b4P(18, 22, (p) => drawB4GooPeashooter(p, 0)), b4P(18, 22, (p) => drawB4GooPeashooter(p, 1))];
PLANT_SPR.explodenut = [b4P(18, 22, (p) => drawB4ExplodeNut(p, 0)), b4P(18, 22, (p) => drawB4ExplodeNut(p, 1))];
PLANT_SPR.solartomato = [b4P(18, 22, (p) => drawB4SolarTomato(p, 0)), b4P(18, 22, (p) => drawB4SolarTomato(p, 1))];
PLANT_SPR.dandelion = [b4P(18, 22, (p) => drawB4Dandelion(p, 0)), b4P(18, 22, (p) => drawB4Dandelion(p, 1))];
PLANT_SPR.moonflower = [b4P(18, 22, (p) => drawB4Moonflower(p, 0)), b4P(18, 22, (p) => drawB4Moonflower(p, 1))];
PLANT_SPR.shadowshroom = [b4P(18, 22, (p) => drawB4ShadowShroom(p, 0)), b4P(18, 22, (p) => drawB4ShadowShroom(p, 1))];
PLANT_SPR.shadowpeashooter = [b4P(18, 22, (p) => drawB4ShadowPeashooter(p, 0)), b4P(18, 22, (p) => drawB4ShadowPeashooter(p, 1))];
PLANT_SPR.parsnip = [b4P(18, 22, (p) => drawB4Parsnip(p, 0)), b4P(18, 22, (p) => drawB4Parsnip(p, 1))];
PLANT_SPR.starfruit = [b4P(18, 22, (p) => drawB4Starfruit(p, 0)), b4P(18, 22, (p) => drawB4Starfruit(p, 1))];
PLANT_SPR.toadstool = [b4P(18, 22, (p) => drawB4Toadstool(p, 0)), b4P(18, 22, (p) => drawB4Toadstool(p, 1))];
PLANT_SPR.guacodile = [b4P(18, 22, (p) => drawB4Guacodile(p, 0)), b4P(18, 22, (p) => drawB4Guacodile(p, 1))];

/* ============================== 第四批植物运行逻辑 ============================== */
function b4Ensure(g) {
  if (!g.b4) g.b4 = { shots: [], ice: [] };
  if (!g.b4.shots) g.b4.shots = [];
  if (!g.b4.ice) g.b4.ice = [];
  return g.b4;
}

function b4MoonAuraAt(g, row, col) {
  for (const pl of g.plants) {
    if (pl.remove || pl.type !== 'moonflower') continue;
    if (Math.abs(pl.row - row) <= 1 && Math.abs(pl.col - col) <= 1) return true;
  }
  return false;
}
function b4InMoonAura(g, pl) { return b4MoonAuraAt(g, pl.row, pl.col); }

function b4ZombieList(g) {
  const out = [];
  for (const z of g.zombies) if (!z.dying && !z.charmed) out.push(z);
  return out;
}
function b4HasBehind(g, row, cx) {
  for (const z of g.zombies) {
    if (z.dying || z.charmed || z.row !== row) continue;
    if (zombieIsSubmerged(z)) continue;
    if (z.x < cx - 12) return true;
  }
  return false;
}

/* 第四批植物初始化（由 initPlantRuntime 末尾钩子调用） */
function initFourthPlantRuntime(pl, def) {
  pl.b4T = 0; pl.b4AnimT = 0; pl.b4Recoil = 0; pl.b4OffX = 0;
  if (def.id === 'puffshroom') { pl.shootT = 0.3; }
  else if (def.id === 'twinsunflower') { pl.prodT = def.firstProduce; pl.prodAnim = 0; }
  else if (def.id === 'firepeashooter') { pl.shootT = 0.35; }
  else if (def.id === 'splitpea') { pl.shootT = 0.35; pl.b4BurstT = 0; pl.b4BackT = 0.5; }
  else if (def.id === 'aloe') { pl.healT = def.firstHeal; pl.b4HealAnim = 0; pl.b4HealRow = -1; pl.b4HealCol = -1; }
  else if (def.id === 'infinut') { pl.b4LastHp = pl.hp; pl.b4HitT = 99; pl.b4RegenFx = 0; }
  else if (def.id === 'sweetpotato') { pl.pullT = def.firstPull; pl.b4PullAnim = 0; }
  else if (def.id === 'electriccurrant') { pl.shockT = 0.25; pl.b4ZapFx = 0; }
  else if (def.id === 'goopeashooter') { pl.shootT = 0.4; }
  else if (def.id === 'explodenut') { pl.b4FuseT = -1; pl.b4FuseMax = def.fuse; }
  else if (def.id === 'solartomato') { pl.b4FuseT = def.fuse; pl.b4FuseMax = def.fuse; }
  else if (def.id === 'dandelion') { pl.shootT = 0.5; }
  else if (def.id === 'moonflower') { pl.prodT = def.firstProduce; pl.prodAnim = 0; }
  else if (def.id === 'shadowpeashooter') { pl.shootT = 0.4; }
  else if (def.id === 'parsnip') { pl.meleeT = 0.45; pl.lungeT = 0; }
  else if (def.id === 'starfruit') { pl.shootT = 0.45; }
  else if (def.id === 'toadstool') { pl.chewT = 0; pl.b4SwallowAnim = 0; }
  else if (def.id === 'guacodile') { pl.shootT = 0.45; pl.b4ChargeT = -1; pl.b4ChargeX = 0; }
}

/* 植物受伤辅助：爆炸坚果被碰即点燃引线；其他直接扣血（走护盾） */
function b4HurtPlant(g, pl, dmg, z) {
  if (!pl || pl.remove) return;
  // 难度伤害倍率统一结算一次（僵尸对植物的所有第四批特殊攻击走这里）
  dmg = z ? scaledZombieDamage(dmg, z) : scaledZombieDamageForGame(g, dmg);
  if (pl.type === 'explodenut') {
    if (pl.b4FuseT < 0) { pl.b4FuseT = pl.def.fuse; pl.b4FuseMax = pl.def.fuse; addFloater(g, cellX(pl.col) + 32, rowCenterY(pl.row) - 44, '引线点燃!', '#ff8c3a', 0.8, 13); }
    pl.hp = Math.max(1, pl.hp - dmg * 0.25);
    return;
  }
  const real = eggShieldAbsorb(g, pl, dmg);
  pl.hp -= real;
  pl.hurtT = 0.25; pl.hurtFlash = 0.1;
  if (typeof batch4OnPlantBitten === 'function') batch4OnPlantBitten(g, pl, z);
  if (pl.hp <= 0 && !pl.remove) {
    if (typeof batch4OnPlantEaten === 'function') batch4OnPlantEaten(g, pl, z);
    removePlant(g, pl, { eaten: true });
  }
}

/* 被普通僵尸啃咬时的钩子 */
function batch4OnPlantBitten(g, pl, z) {
  if (!pl || pl.remove) return;
  if (pl.type === 'explodenut' && pl.b4FuseT < 0) {
    pl.b4FuseT = pl.def.fuse; pl.b4FuseMax = pl.def.fuse;
    addFloater(g, cellX(pl.col) + 32, rowCenterY(pl.row) - 44, '引线点燃!', '#ff8c3a', 0.8, 13);
  }
}

/* 被吃掉（生命归零）时的一次性植物效果：毒影菇 */
function batch4OnPlantEaten(g, pl, z) {
  if (!pl || pl.type !== 'shadowshroom' || pl.b4PoisonBurstDone) return;
  pl.b4PoisonBurstDone = true;
  const cx = cellX(pl.col) + CELL_W / 2;
  const cy = rowCenterY(pl.row) + 14;
  const inMoon = b4InMoonAura(g, pl);
  for (const zb of g.zombies) {
    if (zb.dying || zb.charmed) continue;
    const near = (zb === z) || (Math.abs(zb.row - pl.row) <= 1 && Math.abs(zb.x - cx) <= pl.def.cloudRadius);
    if (!near) continue;
    zb.b4PoisonT = pl.def.poisonTime;
    zb.b4PoisonTickT = 0.5;
    zb.b4PoisonSrc = pl.def.poisonDps;
    if (inMoon) zb.b4Slow30T = Math.max(zb.b4Slow30T || 0, pl.def.poisonTime);
  }
  spawnBurst(g, cx, cy, 26, ['#6a2a8a', '#9a4ac0', '#3a1450', '#c48ae0', '#d7b0ff'], {
    radial: true, spread: 120, up: 80, gravity: 20, sizeMin: 4, sizeMax: 9, lifeMin: 0.5, lifeMax: 1.0, cross: true
  });
  addFloater(g, cx, rowCenterY(pl.row) - 54, '毒雾弥漫!', '#c48ae0', 1.1, 14);
  if (g.rings) g.rings.push({ x: cx, y: rowCenterY(pl.row), r: 12, maxR: pl.def.cloudRadius, life: 0.45, maxLife: 0.45, color: '#9a4ac0', thick: 5 });
  SFX.shoot();
}

/* 第四批植物每帧逻辑 */
function updateFourthPlant(g, pl, dt, cx) {
  const def = pl.def, t = pl.type;
  pl.b4T += dt; pl.b4AnimT += dt;
  if (pl.b4Recoil > 0) pl.b4Recoil = Math.max(0, pl.b4Recoil - dt * 4);
  const b4 = b4Ensure(g);

  if (t === 'puffshroom') {
    pl.shootT -= dt;
    if (pl.shootT <= 0) {
      const tgt = targetAhead(g, pl.row, cx, true, false);
      if (tgt && tgt.x - cx <= def.range + 46) {
        b4.shots.push({ kind: 'spore', row: pl.row, x: cx + 12, y: rowCenterY(pl.row) - 22, vx: def.shotSpeed, vy: 0, dmg: def.damage, traveled: 0 });
        pl.shootT = def.interval; pl.b4Recoil = 1; SFX.shoot();
      } else pl.shootT = 0.15;
    }
  } else if (t === 'twinsunflower') {
    pl.prodT -= dt * eggProdMul(pl) * sunRateOf(g);
    if (pl.prodAnim > 0) pl.prodAnim = Math.max(0, pl.prodAnim - dt * 1.6);
    if (pl.prodT <= 0) {
      pl.prodT = def.interval; pl.prodAnim = 0.7;
      spawnSunFromPlant(g, pl, def.sunValue);
      if (g.rings) g.rings.push({ x: cx, y: rowCenterY(pl.row) - 26, r: 10, maxR: 46, life: 0.35, maxLife: 0.35, color: '#ffe36a', thick: 4 });
      spawnBurst(g, cx, rowCenterY(pl.row) - 28, 10, ['#ffd534', '#fff3a0', '#e08a12'], { radial: true, spread: 60, up: 80, gravity: 20, sizeMin: 3, sizeMax: 5, lifeMin: 0.3, lifeMax: 0.6, cross: true });
    }
  } else if (t === 'firepeashooter') {
    pl.shootT -= dt;
    if (pl.shootT <= 0) {
      if (hasZombieAhead(g, pl)) {
        b4.shots.push({ kind: 'firepea', row: pl.row, x: cx + 14, y: rowCenterY(pl.row) - 22, vx: def.shotSpeed, vy: 0, dmg: def.damage, splashDmg: def.splashDmg, splashRadius: def.splashRadius });
        pl.shootT = def.interval; pl.b4Recoil = 1; SFX.shoot();
        spawnBurst(g, cx + 16, rowCenterY(pl.row) - 22, 5, ['#ffd534', '#ff8c1e', '#ff5a3d'], { spread: 30, up: 30, gravity: -20, sizeMin: 2, sizeMax: 4, lifeMin: 0.15, lifeMax: 0.3 });
      } else pl.shootT = 0.12;
    }
  } else if (t === 'splitpea') {
    pl.shootT -= dt; pl.b4BackT -= dt;
    if (pl.b4BurstT > 0) {
      pl.b4BurstT -= dt;
      if (pl.b4BurstT <= 0) {
        b4.shots.push({ kind: 'back', row: pl.row, x: cx + 14, y: rowCenterY(pl.row) - 22, vx: def.shotSpeed, vy: 0, dmg: def.damage });
        SFX.shoot();
      }
    }
    if (pl.shootT <= 0) {
      const ahead = hasZombieAhead(g, pl);
      const behind = b4HasBehind(g, pl.row, cx);
      if (ahead || behind) {
        if (ahead) {
          b4.shots.push({ kind: 'back', row: pl.row, x: cx + 14, y: rowCenterY(pl.row) - 22, vx: def.shotSpeed, vy: 0, dmg: def.damage });
          pl.b4BurstT = def.burstGap;
        }
        if (behind) {
          b4.shots.push({ kind: 'back', row: pl.row, x: cx - 12, y: rowCenterY(pl.row) - 26, vx: -def.shotSpeed, vy: 0, dmg: def.damage });
        }
        pl.shootT = def.interval; pl.b4Recoil = 1; SFX.shoot();
      } else pl.shootT = 0.12;
    }
  } else if (t === 'aloe') {
    pl.healT -= dt;
    if (pl.b4HealAnim > 0) pl.b4HealAnim = Math.max(0, pl.b4HealAnim - dt * 1.2);
    if (pl.healT <= 0) {
      let best = null, bestRatio = 1;
      for (const o of g.plants) {
        if (o === pl || o.remove) continue;
        if (Math.abs(o.row - pl.row) > 1 || Math.abs(o.col - pl.col) > 1) continue;
        if (o.hp >= o.maxHp - 0.5) continue;
        const ratio = o.hp / o.maxHp;
        if (ratio < bestRatio) { bestRatio = ratio; best = o; }
      }
      if (best) {
        const heal = Math.min(def.heal, best.maxHp - best.hp);
        best.hp = Math.min(best.maxHp, best.hp + def.heal);
        pl.b4HealAnim = 0.85; pl.b4HealRow = best.row; pl.b4HealCol = best.col;
        addFloater(g, cellX(best.col) + 32, rowCenterY(best.row) - 46, '+' + Math.round(heal), '#8bf06a', 0.8, 14);
        spawnBurst(g, cellX(best.col) + 32, rowCenterY(best.row) - 22, 10, ['#8bf06a', '#d8ffb0', '#4fbf3a', '#ffffff'], { radial: true, spread: 48, up: 70, gravity: -30, sizeMin: 3, sizeMax: 6, lifeMin: 0.45, lifeMax: 0.85, cross: true });
        pl.healT = def.healInterval;
      } else pl.healT = 0.6;
    }
  } else if (t === 'infinut') {
    if (pl.hp < pl.b4LastHp - 0.01) { pl.b4HitT = 0; pl.b4LastHp = pl.hp; }
    else {
      pl.b4HitT += dt; pl.b4LastHp = pl.hp;
      if (pl.b4HitT >= def.regenDelay && pl.hp < pl.maxHp) {
        pl.hp = Math.min(pl.maxHp, pl.hp + def.regenPerSec * dt);
        pl.b4RegenFx += dt;
        if (pl.b4RegenFx > 0.35) {
          pl.b4RegenFx = 0;
          spawnBurst(g, cx + rand(-18, 18), rowCenterY(pl.row) + rand(-24, 12), 2, ['#a8e0ff', '#63b8f0', '#ffffff'], { radial: true, spread: 16, up: 36, gravity: -34, sizeMin: 2, sizeMax: 4, lifeMin: 0.35, lifeMax: 0.7 });
        }
      }
    }
  } else if (t === 'sweetpotato') {
    pl.pullT -= dt;
    if (pl.b4PullAnim > 0) pl.b4PullAnim = Math.max(0, pl.b4PullAnim - dt * 1.5);
    if (pl.pullT <= 0) {
      let best = null, bd = 1e9;
      for (const z of g.zombies) {
        if (z.dying || z.charmed) continue;
        if (Math.abs(z.row - pl.row) !== 1) continue;
        if (z.x < GRID_X - 10 || z.x > GRID_X + GRID_W + 30) continue;
        if (z.def.boss || z.def.big) continue;
        if (z.def.fly || (z.def.dive) || zombieIsSubmerged(z)) continue;
        const d = Math.abs(z.x - cx);
        if (d < bd) { bd = d; best = z; }
      }
      if (best) {
        best.row = pl.row;
        best.x = clamp(cx + 34, GRID_X + 34, VIEW_W - 46);
        best.eating = false; best.eatTarget = null;
        pl.b4PullAnim = 0.75; pl.pullT = def.pullEvery;
        addFloater(g, best.x, rowCenterY(pl.row) - 50, '拉过来!', '#ffb45a', 0.9, 14);
        spawnBurst(g, best.x - 12, rowCenterY(pl.row) - 10, 10, ['#66c43a', '#3f8a2c', '#c9f0a0'], { radial: true, spread: 40, up: 40, gravity: 180, sizeMin: 2, sizeMax: 5, lifeMin: 0.3, lifeMax: 0.55 });
      } else pl.pullT = 0.8;
    }
  } else if (t === 'electriccurrant') {
    const isCurrant = (cc) => cc >= 0 && cc < COLS && g.grid[pl.row][cc] && g.grid[pl.row][cc].type === 'electriccurrant' && !g.grid[pl.row][cc].remove;
    const hasLeft = isCurrant(pl.col - 1), hasRight = isCurrant(pl.col + 1);
    if (hasLeft || hasRight) {
      // 同排相邻成网：仅由连续醋栗段最左侧一株结算一次，攻击范围覆盖整段电网与右侧啃咬位
      if (!hasLeft) {
        let rightCol = pl.col;
        while (isCurrant(rightCol + 1)) rightCol++;
        const rightX = cellX(rightCol) + CELL_W / 2;
        const zoneMin = cx - 8, zoneMax = rightX + def.shockRange;
        pl.b4ZapFx += dt;
        for (const z of g.zombies) {
          if (z.dying || z.charmed || z.row !== pl.row) continue;
          if (z.x < zoneMin || z.x > zoneMax) continue;
          z.b4ZapT = (z.b4ZapT || 0) + dt;
          z.b4GridSlowT = 0.35;
          if (z.b4ZapT >= 0.25) {
            z.b4ZapT -= 0.25;
            damageZombie(g, z, def.gridDps * 0.25, { kind: 'electric', cause: 'electric', fromPlant: true });
            spawnBurst(g, z.x + rand(-8, 8), rowCenterY(z.row) - 26 + rand(-14, 14), 3, ['#7ae8ff', '#bfb0ff', '#ffffff'], { radial: true, spread: 30, up: 30, gravity: 0, sizeMin: 2, sizeMax: 4, lifeMin: 0.15, lifeMax: 0.3, cross: true });
          }
        }
      }
    } else {
      pl.shockT -= dt;
      if (pl.shockT <= 0) {
        let hit = false;
        for (const z of g.zombies) {
          if (z.dying || z.charmed || z.row !== pl.row) continue;
          if (z.x < cx - 8 || z.x > cx + def.shockRange) continue;
          damageZombie(g, z, def.damage, { kind: 'electric', cause: 'electric', fromPlant: true });
          spawnBurst(g, z.x, rowCenterY(z.row) - 24, 5, ['#7ae8ff', '#bfb0ff', '#fff36a'], { radial: true, spread: 30, up: 36, gravity: 0, sizeMin: 2, sizeMax: 4, lifeMin: 0.15, lifeMax: 0.32, cross: true });
          hit = true;
        }
        pl.shockT = hit ? def.interval : 0.25;
      }
    }
  } else if (t === 'goopeashooter') {
    pl.shootT -= dt;
    if (pl.shootT <= 0) {
      if (hasZombieAhead(g, pl)) {
        b4.shots.push({ kind: 'goo', row: pl.row, x: cx + 14, y: rowCenterY(pl.row) - 22, vx: def.shotSpeed, vy: 0, dmg: def.damage, slowTime: def.slowTime });
        pl.shootT = def.interval; pl.b4Recoil = 1; SFX.shoot();
      } else pl.shootT = 0.12;
    }
  } else if (t === 'explodenut') {
    if (pl.b4FuseT >= 0) {
      pl.b4FuseT -= dt;
      if (pl.b4FuseT <= 0) {
        pl.b4FuseT = -1;
        const cy = rowCenterY(pl.row);
        for (const z of g.zombies) {
          if (z.dying) continue;
          if (Math.abs(z.row - pl.row) <= 1 && Math.abs(z.x - cx) <= 112) {
            damageZombie(g, z, def.blastDamage, { kind: 'explosion', cause: 'explosion', fromPlant: true });
          }
        }
        spawnBurst(g, cx, cy - 8, 34, ['#ffd534', '#ff8c1e', '#e0453a', '#8a5a33', '#fff3a0'], { radial: true, spread: 220, up: 140, gravity: 360, sizeMin: 4, sizeMax: 10, lifeMin: 0.4, lifeMax: 0.85, cross: true });
        spawnBurst(g, cx, cy - 8, 14, ['#b07a48', '#6e4526', '#d9a86a'], { radial: true, spread: 130, up: 90, gravity: 80, sizeMin: 5, sizeMax: 10, lifeMin: 0.5, lifeMax: 0.9 });
        if (g.rings) g.rings.push({ x: cx, y: cy, r: 14, maxR: 112, life: 0.38, maxLife: 0.38, color: '#ff9d2e', thick: 7 });
        addShake(g, 0.42); SFX.explosion();
        removePlant(g, pl);
      }
    }
  } else if (t === 'solartomato') {
    if (pl.b4FuseT >= 0) {
      pl.b4FuseT -= dt;
      if (pl.b4FuseT <= 0) {
        pl.b4FuseT = -1;
        const cy = rowCenterY(pl.row);
        let hits = 0;
        for (const z of g.zombies) {
          if (z.dying || z.charmed) continue;
          if (Math.abs(z.row - pl.row) <= 1 && Math.abs(z.x - cx) <= 112) {
            z.stunTimer = Math.max(z.stunTimer || 0, def.stun);
            hits++;
            spawnBurst(g, z.x, rowCenterY(z.row) - 44, 6, ['#ffe36a', '#fff3a0', '#ffffff'], { radial: true, spread: 44, up: 40, gravity: 0, sizeMin: 2, sizeMax: 4, lifeMin: 0.3, lifeMax: 0.6, cross: true });
          }
        }
        const sunCount = Math.min(Math.floor(def.maxSun / def.sunPerHit), hits);
        for (let i = 0; i < sunCount; i++) {
          spawnSunFromPlant(g, pl, def.sunPerHit);
          const s = g.suns[g.suns.length - 1];
          if (s) { s.x = cx + rand(-46, 46); s.y = cy - 20 + rand(-12, 8); }
        }
        spawnBurst(g, cx, cy - 6, 30, ['#ffe36a', '#ffd534', '#fff3a0', '#ffffff', '#ff9d2e'], { radial: true, spread: 190, up: 120, gravity: 60, sizeMin: 4, sizeMax: 9, lifeMin: 0.4, lifeMax: 0.85, cross: true });
        if (g.rings) g.rings.push({ x: cx, y: cy, r: 14, maxR: 126, life: 0.42, maxLife: 0.42, color: '#ffe36a', thick: 7 });
        if (hits) addFloater(g, cx, cy - 64, '闪光眩晕 ×' + hits, '#ffe36a', 1.1, 15);
        addShake(g, 0.24); SFX.explosion();
        removePlant(g, pl);
      }
    }
  } else if (t === 'dandelion') {
    pl.shootT -= dt;
    if (pl.shootT <= 0) {
      let any = false;
      for (let dr = -1; dr <= 1; dr++) {
        const rr = pl.row + dr;
        if (rr < 0 || rr >= ROWS) continue;
        for (const z of g.zombies) { if (!z.dying && !z.charmed && z.row === rr && z.x > cx + 10) { any = true; break; } }
        if (any) break;
      }
      if (any) {
        const dirs = [-1, 0, 1];
        for (const dr of dirs) {
          const rr = pl.row + dr;
          if (rr < 0 || rr >= ROWS) continue;
          const vy = dr === 0 ? 0 : (dr * CELL_H) / 0.55;
          const vx = dr === 0 ? def.shotSpeed : def.shotSpeed * 0.84;
          b4.shots.push({ kind: 'dand', row: pl.row, x: cx + 8, y: rowCenterY(pl.row) - 26, vx, vy, dmg: def.damage, pierce: def.pierce, hit: [], life: 2.6, dr });
        }
        pl.shootT = def.interval; pl.b4Recoil = 1; SFX.shoot();
        spawnBurst(g, cx + 12, rowCenterY(pl.row) - 26, 6, ['#ffffff', '#e8f0f8', '#ffe36a'], { spread: 40, up: 20, gravity: -10, sizeMin: 2, sizeMax: 4, lifeMin: 0.25, lifeMax: 0.5 });
      } else pl.shootT = 0.15;
    }
  } else if (t === 'moonflower') {
    pl.prodT -= dt * eggProdMul(pl) * sunRateOf(g);
    if (pl.prodAnim > 0) pl.prodAnim = Math.max(0, pl.prodAnim - dt * 1.6);
    if (pl.prodT <= 0) {
      pl.prodT = def.interval; pl.prodAnim = 0.7;
      spawnSunFromPlant(g, pl, def.sunValue);
      spawnBurst(g, cx, rowCenterY(pl.row) - 28, 8, ['#bfe8ff', '#ffffff', '#9fd0f0'], { radial: true, spread: 44, up: 76, gravity: -24, sizeMin: 2, sizeMax: 5, lifeMin: 0.35, lifeMax: 0.7, cross: true });
    }
  } else if (t === 'shadowshroom') {
    // 待机冒出一缕深紫毒雾（纯视觉，不造成伤害）
    pl.b4IdleFx = (pl.b4IdleFx || 0) + dt;
    if (pl.b4IdleFx > 0.7) {
      pl.b4IdleFx = 0;
      spawnBurst(g, cx + rand(-8, 8), rowCenterY(pl.row) - 34, 2, ['#6a2a8a', '#3a1450', '#9a4ac0'], { spread: 14, up: 30, gravity: -26, sizeMin: 2, sizeMax: 4, lifeMin: 0.5, lifeMax: 0.9 });
    }
  } else if (t === 'shadowpeashooter') {
    pl.shootT -= dt;
    if (pl.shootT <= 0) {
      if (hasZombieAhead(g, pl)) {
        const buff = b4InMoonAura(g, pl);
        const dmg = Math.round(def.damage * (buff ? 1 + def.shadowBonus : 1));
        b4.shots.push({ kind: 'shadowpea', row: pl.row, x: cx + 14, y: rowCenterY(pl.row) - 22, vx: def.shotSpeed, vy: 0, dmg, pierce: def.pierce, hit: [], buff });
        if (buff) b4.shots.push({ kind: 'shadowpea', row: pl.row, x: cx + 2, y: rowCenterY(pl.row) - 22, vx: def.shotSpeed, vy: 0, dmg, pierce: def.pierce, hit: [], buff });
        pl.shootT = def.interval; pl.b4Recoil = 1; SFX.shoot();
        spawnBurst(g, cx + 14, rowCenterY(pl.row) - 22, 4, ['#8a3fd0', '#c48ae0', '#e8d0ff'], { spread: 24, up: 24, gravity: 0, sizeMin: 2, sizeMax: 4, lifeMin: 0.2, lifeMax: 0.4 });
      } else pl.shootT = 0.12;
    }
  } else if (t === 'parsnip') {
    pl.meleeT -= dt;
    if (pl.lungeT > 0) pl.lungeT = Math.max(0, pl.lungeT - dt);
    if (pl.meleeT <= 0) {
      let hitAny = false;
      for (const z of g.zombies) {
        if (z.dying || z.charmed || z.row !== pl.row) continue;
        if (z.x < cx - 10 || z.x > cx + def.reach) continue;
        damageZombie(g, z, def.damage, { kind: 'melee', cause: 'melee', fromPlant: true });
        z.x = Math.min(VIEW_W - 8, z.x + def.knock);
        hitAny = true;
      }
      if (hitAny) {
        pl.meleeT = def.interval; pl.lungeT = 0.38; pl.b4Recoil = 1;
        spawnBurst(g, cx + 44, rowCenterY(pl.row) - 10, 12, ['#c9b38a', '#8a6a3a', '#fff3a0', '#e8d8a8'], { radial: true, spread: 80, up: 60, gravity: 320, sizeMin: 3, sizeMax: 6, lifeMin: 0.3, lifeMax: 0.55, cross: true });
        SFX.clank && SFX.clank();
      } else pl.meleeT = 0.2;
    }
  } else if (t === 'starfruit') {
    pl.shootT -= dt;
    if (pl.shootT <= 0) {
      let any = false;
      for (const z of g.zombies) {
        if (z.dying || z.charmed) continue;
        if (Math.abs(z.row - pl.row) <= 1 && z.x > cx - 60) { any = true; break; }
      }
      if (any) {
        const dirs = [[1, 0], [0.92, -0.95], [0.92, 0.95], [-0.92, -0.95], [-0.92, 0.95]];
        const sp = def.shotSpeed;
        const cy = rowCenterY(pl.row) - 24;
        for (const d of dirs) {
          const len = Math.sqrt(d[0] * d[0] + d[1] * d[1]);
          b4.shots.push({ kind: 'star', row: pl.row, x: cx, y: cy, vx: (d[0] / len) * sp, vy: (d[1] / len) * sp * (CELL_H / CELL_W) * 0.9, dmg: def.damage, life: 1.35, hit: [], spin: Math.random() * 6 });
        }
        pl.shootT = def.interval; pl.b4Recoil = 1; SFX.shoot();
      } else pl.shootT = 0.15;
    }
  } else if (t === 'toadstool') {
    if (pl.b4SwallowAnim > 0) pl.b4SwallowAnim = Math.max(0, pl.b4SwallowAnim - dt * 2);
    if (pl.chewT > 0) {
      pl.chewT -= dt;
      pl.b4ChewFx = (pl.b4ChewFx || 0) + dt;
      if (pl.b4ChewFx > 0.55) {
        pl.b4ChewFx = 0;
        spawnBurst(g, cx + rand(-10, 10), rowCenterY(pl.row) - 26, 3, ['#ffe36a', '#c9ad78', '#fff3a0'], { spread: 16, up: 34, gravity: -18, sizeMin: 2, sizeMax: 4, lifeMin: 0.3, lifeMax: 0.55 });
      }
      if (pl.chewT <= 0) {
        pl.chewT = 0;
        spawnSunFromPlant(g, pl, def.sunPerChew);
        addFloater(g, cx, rowCenterY(pl.row) - 46, '+' + def.sunPerChew + ' 阳光', '#ffe36a', 0.9, 14);
        spawnBurst(g, cx, rowCenterY(pl.row) - 26, 10, ['#ffe36a', '#fff3a0', '#ffd534'], { radial: true, spread: 50, up: 70, gravity: -10, sizeMin: 3, sizeMax: 6, lifeMin: 0.35, lifeMax: 0.7, cross: true });
        SFX.sun();
      }
    } else {
      for (const z of g.zombies) {
        if (z.dying || z.charmed || z.row !== pl.row) continue;
        if (z.def.boss || z.def.big || z.def.fly || zombieIsSubmerged(z)) continue;
        if (z.x < cx - 8 || z.x > cx + def.swallowRange) continue;
        pl.chewT = def.chewTime; pl.b4SwallowAnim = 0.5;
        addFloater(g, z.x, rowCenterY(z.row) - 52, '一口吞下!', '#ffe9a8', 0.9, 14);
        spawnBurst(g, z.x, rowCenterY(z.row) - 24, 12, ['#c9ad78', '#8a7048', '#fff3d8', '#6a5230'], { radial: true, spread: 50, up: 50, gravity: 180, sizeMin: 3, sizeMax: 6, lifeMin: 0.25, lifeMax: 0.5 });
        killZombie(g, z, { kind: 'swallow', swallow: true });
        SFX.explosion && SFX.explosion();
        break;
      }
    }
  } else if (t === 'guacodile') {
    if (pl.b4ChargeT >= 0) {
      pl.b4ChargeT += dt;
      const dur = 0.3, total = def.chargeCells * CELL_W;
      const k = Math.min(1, pl.b4ChargeT / dur);
      pl.b4OffX = total * k;
      const curX = cx + pl.b4OffX;
      for (const z of g.zombies) {
        if (z.dying || z.charmed || z.row !== pl.row) continue;
        if (Math.abs(z.x - curX) > 34) continue;
        if (!pl.b4ChargeHit) pl.b4ChargeHit = [];
        if (pl.b4ChargeHit.indexOf(z.uid) >= 0) continue;
        pl.b4ChargeHit.push(z.uid);
        damageZombie(g, z, def.chargeDamage, { kind: 'charge', cause: 'charge', fromPlant: true });
        z.x = Math.min(VIEW_W - 8, z.x + def.chargeKnock);
        spawnBurst(g, z.x, rowCenterY(z.row) - 24, 12, ['#8fc45a', '#c9e88a', '#4f8a2e', '#fff3a0'], { radial: true, spread: 90, up: 70, gravity: 230, sizeMin: 3, sizeMax: 7, lifeMin: 0.3, lifeMax: 0.6, cross: true });
      }
      if (k >= 1) {
        pl.b4ChargeT = -1;
        spawnBurst(g, curX, rowCenterY(pl.row) - 16, 18, ['#8fc45a', '#c9e88a', '#4f8a2e'], { radial: true, spread: 120, up: 90, gravity: 240, sizeMin: 3, sizeMax: 7, lifeMin: 0.35, lifeMax: 0.65 });
        removePlant(g, pl);
      }
      return;
    }
    pl.shootT -= dt;
    if (pl.shootT <= 0) {
      let touch = null;
      for (const z of g.zombies) {
        if (z.dying || z.charmed || z.row !== pl.row || z.def.boss) continue;
        if (z.x >= cx - 6 && z.x <= cx + def.touchRange) { touch = z; break; }
      }
      if (touch) {
        pl.b4ChargeT = 0; pl.b4ChargeHit = []; pl.b4OffX = 0;
        addFloater(g, cx, rowCenterY(pl.row) - 50, '冲锋!', '#b8f06a', 0.8, 14);
        SFX.warning && SFX.warning();
      } else {
        if (hasZombieAhead(g, pl)) {
          b4.shots.push({ kind: 'seed', row: pl.row, x: cx + 12, y: rowCenterY(pl.row) - 24, vx: def.shotSpeed, vy: 0, dmg: def.damage });
          pl.shootT = def.interval; pl.b4Recoil = 1; SFX.shoot();
        } else pl.shootT = 0.15;
      }
    }
  }
}

/* 第四批投射物碰撞：返回 true 表示本帧已命中移除 */
function b4ShotHitTest(g, sh, z, rx, ry) {
  if (z.dying || z.charmed) return false;
  if (zombieIsSubmerged(z)) return false;
  const zy = rowCenterY(z.row) - 22;
  return Math.abs(z.x - sh.x) <= rx && Math.abs(zy - sh.y) <= ry;
}

function updateFourthSystems(g, dt) {
  const b4 = b4Ensure(g);
  // 僵尸状态：中毒、黏液减速、僵直星、电网减速、冰道提示计时
  for (const z of g.zombies) {
    if (z.dying) continue;
    if (z.b4GooT > 0) { z.b4GooT -= dt; if (z.b4GooT <= 0) z.b4GooT = 0; }
    if (z.b4Slow30T > 0) z.b4Slow30T = Math.max(0, z.b4Slow30T - dt);
    if (z.b4GridSlowT > 0) z.b4GridSlowT = Math.max(0, z.b4GridSlowT - dt);
    z.b4OnIce = b4OnIce(g, z);
    if (z.b4PoisonT > 0) {
      z.b4PoisonT -= dt;
      z.b4PoisonTickT = (z.b4PoisonTickT == null ? 0.5 : z.b4PoisonTickT) - dt;
      if (z.b4PoisonTickT <= 0) {
        z.b4PoisonTickT += 0.5;
        const dps = z.b4PoisonSrc || 25;
        damageZombie(g, z, dps * 0.5, { kind: 'poison', cause: 'poison', fromPlant: true });
        spawnBurst(g, z.x + rand(-8, 8), rowCenterY(z.row) - 22 + rand(-14, 6), 2, ['#9a4ac0', '#c48ae0', '#4f8a2e'], { spread: 16, up: 28, gravity: -26, sizeMin: 2, sizeMax: 4, lifeMin: 0.3, lifeMax: 0.55 });
      }
      if (z.b4PoisonT <= 0) { z.b4PoisonT = 0; z.b4PoisonTickT = null; }
    }
    // 阳光番茄眩晕星星视觉
    if (z.stunTimer > 0 && z.b4WasStunned == null) z.b4WasStunned = true;
  }

  // 投射物
  const next = [];
  for (const sh of b4.shots) {
    let dead = false;
    if (sh.kind === 'spore') {
      sh.x += sh.vx * dt; sh.traveled += sh.vx * dt;
      if (sh.traveled > 100) dead = true;
      else for (const z of g.zombies) {
        if (!b4ShotHitTest(g, sh, z, 14, 20)) continue;
        damageZombie(g, z, sh.dmg, { kind: 'spore', cause: 'shot', fromPlant: true });
        spawnBurst(g, sh.x, sh.y, 5, ['#d7c2fb', '#f3ebff', '#b99be8'], { spread: 22, up: 20, gravity: -6, sizeMin: 2, sizeMax: 4, lifeMin: 0.2, lifeMax: 0.4 });
        dead = true; break;
      }
    } else if (sh.kind === 'firepea') {
      sh.x += sh.vx * dt;
      if (sh.x > VIEW_W + 30) dead = true;
      else for (const z of g.zombies) {
        if (!b4ShotHitTest(g, sh, z, 16, 22)) continue;
        const hx = sh.x, hr = sh.row;
        damageZombie(g, z, sh.dmg, { kind: 'firepea', cause: 'shot', fromPlant: true });
        for (const zo of g.zombies) {
          if (zo === z || zo.dying || zo.charmed) continue;
          if (Math.abs(zo.row - hr) > 1) continue;
          if (Math.abs(zo.x - hx) > sh.splashRadius) continue;
          damageZombie(g, zo, sh.splashDmg, { kind: 'firepea', cause: 'splash', fromPlant: true });
        }
        // 解冻本行附近植物
        for (const pl of g.plants) {
          if (pl.remove) continue;
          if (pl.row === hr && pl.frozenT > 0) { pl.frozenT = 0; spawnBurst(g, cellX(pl.col) + 32, rowCenterY(pl.row) - 18, 6, ['#ffd534', '#ff8c1e', '#ffffff'], { radial: true, spread: 30, up: 30, gravity: -10, sizeMin: 2, sizeMax: 4, lifeMin: 0.2, lifeMax: 0.45 }); }
        }
        spawnBurst(g, hx, rowCenterY(hr) - 24, 16, ['#ffd534', '#ff8c1e', '#ff5a3d', '#fff3a0'], { radial: true, spread: 90, up: 60, gravity: 30, sizeMin: 3, sizeMax: 7, lifeMin: 0.25, lifeMax: 0.5, cross: true });
        if (g.rings) g.rings.push({ x: hx, y: rowCenterY(hr) - 22, r: 8, maxR: sh.splashRadius, life: 0.24, maxLife: 0.24, color: '#ff9d2e', thick: 5 });
        dead = true; break;
      }
    } else if (sh.kind === 'back') {
      sh.x += sh.vx * dt;
      if (sh.x < GRID_X - 40) dead = true;
      else for (const z of g.zombies) {
        if (!b4ShotHitTest(g, sh, z, 15, 21)) continue;
        damageZombie(g, z, sh.dmg, { kind: 'pea', cause: 'shot', fromPlant: true });
        spawnBurst(g, sh.x, sh.y, 5, ['#8bd34d', '#d8ffb0', '#ffffff'], { spread: 22, up: 20, gravity: 20, sizeMin: 2, sizeMax: 4, lifeMin: 0.2, lifeMax: 0.4 });
        dead = true; break;
      }
    } else if (sh.kind === 'goo') {
      sh.x += sh.vx * dt;
      if (sh.x > VIEW_W + 30) dead = true;
      else for (const z of g.zombies) {
        if (!b4ShotHitTest(g, sh, z, 16, 22)) continue;
        damageZombie(g, z, sh.dmg, { kind: 'goo', cause: 'shot', fromPlant: true });
        z.b4GooT = sh.slowTime;
        spawnBurst(g, sh.x, rowCenterY(z.row) - 24, 12, ['#3fb89a', '#7fe8c8', '#a8f5d8', '#1f6a5e'], { radial: true, spread: 60, up: 40, gravity: 200, sizeMin: 3, sizeMax: 6, lifeMin: 0.3, lifeMax: 0.55 });
        addFloater(g, z.x, rowCenterY(z.row) - 50, '黏液!', '#7fe8c8', 0.75, 12);
        dead = true; break;
      }
    } else if (sh.kind === 'dand') {
      sh.x += sh.vx * dt; sh.y += sh.vy * dt; sh.life -= dt;
      const wantRow = sh.row + sh.dr;
      if (sh.life <= 0 || sh.x > VIEW_W + 30 || sh.y < GRID_Y - 40 || sh.y > GRID_Y + GRID_H + 40) dead = true;
      else for (const z of g.zombies) {
        if (z.dying || z.charmed || zombieIsSubmerged(z)) continue;
        if (z.row !== wantRow) continue;
        if (Math.abs(rowCenterY(z.row) - 22 - sh.y) > 34) continue;
        if (sh.hit.indexOf(z.uid) >= 0) continue;
        if (Math.abs(z.x - sh.x) > 16) continue;
        sh.hit.push(z.uid);
        damageZombie(g, z, sh.dmg, { kind: 'dand', cause: 'shot', fromPlant: true });
        spawnBurst(g, sh.x, sh.y, 7, ['#ffffff', '#e8f0f8', '#fff3a0'], { radial: true, spread: 36, up: 24, gravity: 20, sizeMin: 2, sizeMax: 5, lifeMin: 0.25, lifeMax: 0.5 });
        sh.pierce--;
        if (sh.pierce <= 0) { dead = true; break; }
      }
    } else if (sh.kind === 'shadowpea') {
      sh.x += sh.vx * dt;
      if (sh.x > VIEW_W + 40) dead = true;
      else for (const z of g.zombies) {
        if (z.dying || z.charmed || zombieIsSubmerged(z)) continue;
        if (sh.hit.indexOf(z.uid) >= 0) continue;
        if (Math.abs(z.x - sh.x) > 16 || Math.abs(rowCenterY(z.row) - 22 - sh.y) > 26) continue;
        sh.hit.push(z.uid);
        damageZombie(g, z, sh.dmg, { kind: 'shadow', cause: 'shot', fromPlant: true });
        spawnBurst(g, sh.x, sh.y, 7, ['#8a3fd0', '#c48ae0', '#2a123a', '#e8d0ff'], { radial: true, spread: 40, up: 30, gravity: 10, sizeMin: 2, sizeMax: 5, lifeMin: 0.2, lifeMax: 0.45 });
        sh.pierce--;
        if (sh.pierce <= 0) { dead = true; break; }
      }
    } else if (sh.kind === 'star') {
      sh.x += sh.vx * dt; sh.y += sh.vy * dt; sh.life -= dt; sh.spin += dt * 12;
      if (sh.life <= 0 || sh.x < GRID_X - 50 || sh.x > VIEW_W + 30 || sh.y < GRID_Y - 30 || sh.y > GRID_Y + GRID_H + 30) dead = true;
      else for (const z of g.zombies) {
        if (z.dying || z.charmed || zombieIsSubmerged(z)) continue;
        if (sh.hit.indexOf(z.uid) >= 0) continue;
        if (Math.hypot(z.x - sh.x, (rowCenterY(z.row) - 22) - sh.y) > 24) continue;
        sh.hit.push(z.uid);
        damageZombie(g, z, sh.dmg, { kind: 'star', cause: 'shot', fromPlant: true });
        spawnBurst(g, sh.x, sh.y, 6, ['#ffe36a', '#fff6c0', '#ffc928'], { radial: true, spread: 36, up: 26, gravity: 30, sizeMin: 2, sizeMax: 5, lifeMin: 0.2, lifeMax: 0.42, cross: true });
        dead = true; break;
      }
    } else if (sh.kind === 'seed') {
      sh.x += sh.vx * dt;
      if (sh.x > VIEW_W + 30) dead = true;
      else for (const z of g.zombies) {
        if (!b4ShotHitTest(g, sh, z, 15, 22)) continue;
        damageZombie(g, z, sh.dmg, { kind: 'seed', cause: 'shot', fromPlant: true });
        spawnBurst(g, sh.x, sh.y, 7, ['#6a4a22', '#a87a3a', '#c9e88a', '#3f5a2a'], { radial: true, spread: 36, up: 28, gravity: 200, sizeMin: 2, sizeMax: 5, lifeMin: 0.25, lifeMax: 0.5 });
        dead = true; break;
      }
    }
    if (!dead) next.push(sh);
  }
  b4.shots = next;

  // 冰道：标记即将驶过的格子（由 updateFourthZombie 写入 b4.ice）
  if (b4.ice.length > 8) b4.ice.splice(0, b4.ice.length - 8);
}

/* ============================== 第四批植物绘制 ============================== */
function isFourthPlant(id) { return FOURTH_BATCH_SET.has(id); }
function drawFourthPlantEntity(ctx, g, pl, cx, footY, pop, t) {
  const spr = PLANT_SPR[pl.type];
  if (!spr) return;
  const cx2 = cx + (pl.b4OffX || 0);
  // 影子
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
  ctx.beginPath(); ctx.ellipse(cx2, footY - 1, 21, 6, 0, 0, Math.PI * 2); ctx.fill();
  let fi = 0;
  if (Array.isArray(spr)) {
    const def = pl.def;
    if (pl.b4Recoil > 0.2 || pl.b4HealAnim > 0 || pl.lungeT > 0 || pl.b4SwallowAnim > 0) fi = 1;
    else if (pl.type === 'twinsunflower' || pl.type === 'moonflower') fi = pl.prodAnim > 0 ? 1 : 0;
    else if (pl.type === 'explodenut') fi = pl.b4FuseT >= 0 ? 1 : 0;
    else if (pl.type === 'solartomato') fi = pl.b4FuseT >= 0 && pl.b4FuseT < 0.45 ? 1 : 0;
    else if (pl.type === 'guacodile') fi = (pl.b4ChargeT >= 0 || (pl.def.attack && hasZombieAhead(g, pl))) ? 1 : 0;
    else if (pl.type === 'toadstool') fi = pl.chewT > 0 ? 1 : 0;
    else if (pl.type === 'aloe' || pl.type === 'sweetpotato' || pl.type === 'infinut' || pl.type === 'shadowshroom' || pl.type === 'dandelion') fi = Math.floor((pl.b4AnimT + (pl.phase || 0)) * 0.8) % 2;
    else fi = Math.floor((pl.b4AnimT + (pl.phase || 0)) * 1.4) % 2;
  }
  const frame = Array.isArray(spr) ? spr[fi % spr.length] : spr;
  const lift = pl.lungeT > 0 ? Math.sin((pl.lungeT / 0.38) * Math.PI) * 4 : 0;
  const popS = 1 + (pl.pop || 0) * 0.5;
  // 受击白闪
  if (pl.hurtFlash > 0) ctx.globalAlpha = 0.75;
  frame.drawAt(ctx, cx2 + (pl.lungeT > 0 ? Math.sin((pl.lungeT / 0.38) * Math.PI) * 6 : 0), footY - lift, 3 * popS, {});
  ctx.globalAlpha = 1;
  // 爆炸坚果引线蓄爆红闪
  if (pl.type === 'explodenut' && pl.b4FuseT >= 0) {
    const k = clamp(1 - Math.max(0, pl.b4FuseT) / (pl.b4FuseMax || 0.5), 0, 1);
    ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 40);
    ctx.fillStyle = '#ff7a2a';
    ctx.beginPath(); ctx.arc(cx2, footY - 30, 20 + k * 10, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  // 阳光番茄蓄力金闪
  if (pl.type === 'solartomato' && pl.b4FuseT >= 0) {
    ctx.globalAlpha = 0.25 + 0.25 * Math.sin(t * 24);
    ctx.fillStyle = '#ffe36a';
    ctx.beginPath(); ctx.arc(cx2, footY - 28, 22, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  // 全息坚果受击缺口闪烁
  if (pl.type === 'infinut' && pl.b4HitT < 0.5) {
    ctx.globalAlpha = 0.3 + 0.3 * Math.sin(t * 60);
    ctx.fillStyle = '#a8e0ff';
    ctx.fillRect(cx2 - 14, footY - 42, 8, 6);
    ctx.fillRect(cx2 + 4, footY - 20, 7, 7);
    ctx.globalAlpha = 1;
  }
  // 芦荟治疗光束
  if (pl.type === 'aloe' && pl.b4HealAnim > 0 && pl.b4HealRow >= 0) {
    const tx = cellX(pl.b4HealCol) + 32, ty = rowCenterY(pl.b4HealRow) - 30;
    const a = Math.min(1, pl.b4HealAnim * 2);
    ctx.globalAlpha = a;
    ctx.strokeStyle = '#8bf06a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, footY - 30); ctx.quadraticCurveTo((cx + tx) / 2, Math.min(footY - 30, ty) - 26, tx, ty); ctx.stroke();
    ctx.fillStyle = '#d8ffb0'; ctx.fillRect(Math.round(tx) - 2, Math.round(ty) - 14, 4, 10); ctx.fillRect(Math.round(tx) - 6, Math.round(ty) - 10, 12, 4);
    ctx.globalAlpha = 1;
  }
  // 甜薯藤蔓
  if (pl.type === 'sweetpotato' && pl.b4PullAnim > 0) {
    ctx.save(); ctx.globalAlpha = Math.min(1, pl.b4PullAnim * 1.6);
    ctx.strokeStyle = '#3f8a2c'; ctx.lineWidth = 3;
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath(); ctx.moveTo(cx + s * 8, footY - 22);
      ctx.quadraticCurveTo(cx + s * 60, footY - 10 + s * 22, cx + s * 92, footY - 28 + s * 36); ctx.stroke();
      ctx.fillStyle = '#8bd34d'; ctx.fillRect(cx + s * 70, footY - 20 + s * 28, 6, 4);
    }
    ctx.restore();
  }
  // 护盾（暖光祝福）由通用绘制负责；这里补一层第四批受击红晕
  if (pl.hurtFlash > 0) {
    ctx.globalAlpha = Math.min(1, pl.hurtFlash * 8);
    ctx.fillStyle = '#ff6a5a';
    ctx.beginPath(); ctx.ellipse(cx2, footY - 26, 22, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawFourthPlantGhost(ctx, pl, cx, footY) {
  const id = pl && (pl.type || (pl.def && pl.def.id) || pl.id);
  const spr = PLANT_SPR[id];
  if (!spr) return;
  (Array.isArray(spr) ? spr[0] : spr).drawAt(ctx, cx, footY, 3, { alpha: 0.62 });
}

/* 第四批世界特效：电网 / 投射物 / 巨兽蓄力预警 / 冰道 */
function drawFourthGroundFX(ctx, g) {
  const b4 = g.b4;
  if (!b4) return;
  // 冰道
  for (const ic of b4.ice) {
    const x = cellX(ic.col), y = cellY(ic.row);
    ctx.save(); ctx.globalAlpha = 0.62;
    ctx.fillStyle = '#bfe8ff'; ctx.fillRect(x + 2, y + 12, CELL_W - 4, CELL_H - 24);
    ctx.fillStyle = '#e8f8ff'; ctx.fillRect(x + 6, y + 20, CELL_W - 18, 6); ctx.fillRect(x + 12, y + 44, CELL_W - 26, 5);
    ctx.fillStyle = '#7ac8e8'; ctx.fillRect(x + 2, y + 12, CELL_W - 4, 3); ctx.fillRect(x + 2, y + CELL_H - 15, CELL_W - 4, 3);
    ctx.restore();
  }
  // 月光花 3×3 光环（照亮暗影植物）
  for (const pl of g.plants) {
    if (pl.remove || pl.type !== 'moonflower') continue;
    const cx = cellX(pl.col) + 32, cy = rowCenterY(pl.row) + 6;
    ctx.save();
    ctx.globalAlpha = 0.10 + 0.05 * Math.sin((pl.b4AnimT || 0) * 2.2);
    ctx.fillStyle = '#9fd0f0';
    ctx.beginPath(); ctx.ellipse(cx, cy, CELL_W * 1.45, CELL_H * 1.35, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = '#bfe8ff'; ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.ellipse(cx, cy, CELL_W * 1.45, CELL_H * 1.35, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}

function drawFourthFX(ctx, g) {
  const b4 = g.b4;
  if (!b4) return;
  // 电流醋栗：同排相邻两株之间的锯齿电网
  for (const pl of g.plants) {
    if (pl.remove || pl.type !== 'electriccurrant') continue;
    const partner = (pl.col < COLS - 1 && g.grid[pl.row][pl.col + 1] && g.grid[pl.row][pl.col + 1].type === 'electriccurrant' && !g.grid[pl.row][pl.col + 1].remove) ? g.grid[pl.row][pl.col + 1] : null;
    if (!partner) continue;
    const x1 = cellX(pl.col) + 32 + 8, x2 = cellX(partner.col) + 32 - 8, y = rowCenterY(pl.row) - 16;
    ctx.save();
    ctx.globalAlpha = 0.65 + 0.3 * Math.sin((pl.b4AnimT || 0) * 26);
    ctx.strokeStyle = '#8f6aff'; ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 8; i++) {
      const px = x1 + ((x2 - x1) * i) / 8;
      const py = y + (i % 2 ? -8 : 8) * Math.sin((pl.b4AnimT || 0) * 17 + i);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.strokeStyle = '#d8f4ff'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = '#bfe8ff';
    for (let i = 1; i < 8; i += 2) ctx.fillRect(Math.round(x1 + ((x2 - x1) * i) / 8) - 1, Math.round(y + Math.sin((pl.b4AnimT || 0) * 20 + i) * 7) - 1, 3, 3);
    // 电网两侧啃咬位 / 经过目标：从右侧醋栗拉出电弧提示正在受击
    const shockRange = (PLANTS.electriccurrant && PLANTS.electriccurrant.shockRange) || 66;
    const leftCx = cellX(pl.col) + CELL_W / 2, rightCx = cellX(partner.col) + CELL_W / 2;
    const zoneMin = leftCx - 8, zoneMax = rightCx + shockRange;
    const now = g.clock || 0;
    for (const z of g.zombies) {
      if (!z || z.dying || z.charmed || z.row !== pl.row) continue;
      if (z.x < zoneMin || z.x > zoneMax || !(z.b4GridSlowT > 0)) continue;
      const zx = Math.max(zoneMin + 16, Math.min(VIEW_W - 12, z.x + 4));
      const zy = rowCenterY(z.row) - 26;
      ctx.save();
      ctx.globalAlpha = 0.62 + 0.28 * Math.sin(now * 24 + z.uid * 1.7);
      ctx.strokeStyle = '#8f6aff'; ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let k = 0; k <= 5; k++) {
        const f = k / 5;
        const px = rightCx + 4 + (zx - (rightCx + 4)) * f;
        const py = y + (zy - y) * f + (k > 0 && k < 5 ? Math.sin(now * 30 + k * 2.1 + z.uid) * 6 : 0);
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.strokeStyle = '#e6f8ff'; ctx.lineWidth = 1.1; ctx.stroke();
      ctx.fillStyle = '#cfefff';
      ctx.fillRect(Math.round(zx) - 2, Math.round(zy) - 2 + Math.round(Math.sin(now * 26 + z.uid) * 3), 4, 4);
      ctx.restore();
    }
    ctx.restore();
  }
  // 第四批投射物
  for (const sh of b4.shots) {
    ctx.save();
    if (sh.kind === 'spore') {
      ctx.fillStyle = '#e4d4ff'; ctx.fillRect(sh.x - 5, sh.y - 5, 10, 10); ctx.fillStyle = '#b99be8'; ctx.fillRect(sh.x - 8, sh.y - 2, 5, 4); ctx.fillRect(sh.x + 3, sh.y + 1, 4, 3);
    } else if (sh.kind === 'firepea') {
      ctx.fillStyle = '#ff8c1e'; ctx.fillRect(sh.x - 12, sh.y - 3, 12, 6); ctx.fillRect(sh.x - 6, sh.y - 5, 10, 10);
      ctx.fillStyle = '#ffe36a'; ctx.fillRect(sh.x - 2, sh.y - 3, 7, 6); ctx.fillStyle = '#d9481e'; ctx.fillRect(sh.x - 16, sh.y - 2, 6, 4);
    } else if (sh.kind === 'back') {
      ctx.fillStyle = '#6bc23a'; ctx.fillRect(sh.x - 7, sh.y - 4, 10, 8); ctx.fillStyle = '#d8ffb0'; ctx.fillRect(sh.x - 5, sh.y - 3, 4, 3);
    } else if (sh.kind === 'goo') {
      ctx.fillStyle = '#3fb89a'; ctx.fillRect(sh.x - 7, sh.y - 6, 13, 11); ctx.fillStyle = '#a8f5d8'; ctx.fillRect(sh.x - 4, sh.y - 4, 5, 4); ctx.fillStyle = '#1f6a5e'; ctx.fillRect(sh.x - 10, sh.y + 1, 5, 4);
    } else if (sh.kind === 'dand') {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(sh.x - 5, sh.y - 4, 8, 8); ctx.fillStyle = '#e0e8f0'; ctx.fillRect(sh.x - 10, sh.y - 3, 6, 6); ctx.fillStyle = '#ffe36a'; ctx.fillRect(sh.x - 2, sh.y - 2, 2, 2);
    } else if (sh.kind === 'shadowpea') {
      ctx.fillStyle = sh.buff ? '#b07ad9' : '#6a2a9a'; ctx.fillRect(sh.x - 12, sh.y - 3, 15, 7); ctx.fillRect(sh.x - 4, sh.y - 5, 9, 11);
      ctx.fillStyle = sh.buff ? '#e8d0ff' : '#a85ad9'; ctx.fillRect(sh.x - 2, sh.y - 3, 6, 5);
      ctx.fillStyle = 'rgba(120,60,180,0.45)'; ctx.fillRect(sh.x - 22, sh.y - 1, 10, 3);
    } else if (sh.kind === 'star') {
      ctx.translate(sh.x, sh.y); ctx.rotate(sh.spin || 0);
      ctx.fillStyle = '#ffc928'; ctx.fillRect(-7, -2, 14, 4); ctx.fillRect(-2, -7, 4, 14);
      ctx.fillStyle = '#fff6c0'; ctx.fillRect(-3, -3, 6, 6); ctx.fillStyle = '#ffe36a'; ctx.fillRect(-4, -1, 8, 2);
    } else if (sh.kind === 'seed') {
      ctx.fillStyle = '#6a4a22'; ctx.fillRect(sh.x - 6, sh.y - 5, 11, 10); ctx.fillStyle = '#a87a3a'; ctx.fillRect(sh.x - 4, sh.y - 4, 5, 5);
    }
    ctx.restore();
  }
  // 鳄梨冲锋残影
  for (const pl of g.plants) {
    if (pl.remove || pl.type !== 'guacodile' || pl.b4ChargeT < 0) continue;
    const cx = cellX(pl.col) + 32;
    ctx.save(); ctx.globalAlpha = 0.42; ctx.fillStyle = '#8fc45a';
    for (let i = 1; i <= 3; i++) ctx.fillRect(Math.round(cx + (pl.b4OffX || 0) - i * 22), rowCenterY(pl.row) - 18 - i * 3, 14, 22 + i * 2);
    ctx.restore();
  }
  // 僵尸牛蓄力 / 僵王博士机械爪预警与激光
  for (const z of g.zombies) {
    if (z.dying) continue;
    if (z.type === 'zombiebull' && z.b4ChargeWind > 0) {
      ctx.save(); ctx.globalAlpha = 0.6; ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 3;
      ctx.strokeRect(cellX(0) + 4, rowCenterY(z.row) - 34, GRID_W - 8, 56);
      ctx.restore();
    }
    if (z.type === 'bosszomboss') {
      const rowY = rowCenterY(z.row);
      if (z.b4CastKind === 'claw' && z.b4CastT > 0) {
        const cxp = cellX(z.b4TargetCol) + CELL_W / 2;
        ctx.save(); ctx.globalAlpha = 0.45 + 0.35 * Math.sin(z.b4CastT * 26);
        ctx.strokeStyle = '#ff8c3a'; ctx.lineWidth = 4; ctx.setLineDash([8, 6]);
        ctx.strokeRect(cxp - CELL_W / 2 + 4, GRID_Y + 6, CELL_W - 8, GRID_H - 8);
        ctx.restore();
      }
      if (z.b4CastKind === 'laser' && z.b4CastT > 0) {
        const ly = rowCenterY(z.b4LaserRow) - 12;
        ctx.save(); ctx.globalAlpha = 0.4 + 0.4 * Math.sin(z.b4CastT * 30);
        ctx.fillStyle = '#ff4a4a'; ctx.fillRect(GRID_X, ly - 4, GRID_W, 8);
        ctx.fillStyle = '#fff0a0'; ctx.fillRect(GRID_X, ly - 1, GRID_W, 2);
        ctx.restore();
      }
    }
  }
  // 阳光番茄 / 爆炸范围提示环由 g.rings 处理
}

/* ============================== 第四批僵尸配置表 ============================== */
Object.assign(ZOMBIES, {
  pirate: {
    id: 'pirate', name: '海盗僵尸', hp: 420, speed: 21, bite: 80, armor: 0, armorType: null,
    desc: '基础海盗步兵：中等生命与速度，没有特殊能力，构成海盗主题前期波次', zshort: '基础海盗步兵', score: 20
  },
  pompadour: {
    id: 'pompadour', name: '油头僵尸', hp: 300, speed: 28, bite: 80, armor: 0, armorType: null,
    desc: '海滩滑头：移动略快、生命稍低，无特殊技能，混在前期波次里增加节奏压力', zshort: '海滩滑头·较快', score: 20
  },
  chickenwrangler: {
    id: 'chickenwrangler', name: '鸡贼僵尸', hp: 650, speed: 20, bite: 70, armor: 380, armorType: 'cage',
    desc: '抱着木条鸡笼的农场僵尸：鸡笼被打破或被击败后放出 2~3 只僵尸鸡冲向最近植物', zshort: '打破鸡笼放出僵尸鸡', score: 45
  },
  zchicken: {
    id: 'zchicken', name: '僵尸鸡', hp: 70, speed: 72, bite: 26, armor: 0, armorType: null, tiny: true,
    desc: '拳头大小的僵尸鸡：低生命、高移速，需要范围攻击或快速射手清理', zshort: '极小·高速·低血', score: 8
  },
  pianist: {
    id: 'pianist', name: '钢琴僵尸', hp: 850, speed: 16, bite: 70, armor: 900, armorType: 'piano',
    desc: '破旧燕尾服钢琴师：约每 8 秒弹奏乐曲让附近地面僵尸横向换行；钢琴（独立生命）被毁后停止换行', zshort: '琴声让僵尸换行', score: 60
  },
  zombiebull: {
    id: 'zombiebull', name: '僵尸牛', hp: 1700, speed: 24, bite: 0, armor: 0, armorType: null, big: true,
    desc: '重型冲撞单位：低头猛冲撞飞沿途植物，冲锋后短暂喘气；骑手被击落（半血）后暴走一段再倒下', zshort: '重型冲撞·撞飞植物', score: 90
  },
  excavator: {
    id: 'excavator', name: '挖掘工僵尸', hp: 1050, speed: 17, bite: 60, armor: 0, armorType: null,
    desc: '黄色安全帽的挖掘工：接近植物后用大铁锹把整株植物铲起扔到身后 2~3 格，铲取有冷却', zshort: '铲走植物扔到身后', score: 65
  },
  impdragon: {
    id: 'impdragon', name: '小鬼龙僵尸', hp: 200, speed: 42, bite: 36, armor: 0, armorType: null, fireImmune: true,
    desc: '穿绿色龙形连体服的小鬼：高速低生命，完全免疫火焰伤害，偶尔喷出一小团火苗', zshort: '小鬼·高速·免疫火焰', score: 30
  },
  punk: {
    id: 'punk', name: '朋克僵尸', hp: 780, speed: 22, bite: 80, armor: 0, armorType: null,
    desc: '高攻击近战僵尸：约每 3 秒高举电吉他重砸前方植物，造成高额伤害并短暂硬直', zshort: '吉他重砸·高近战', score: 60
  },
  robocone: {
    id: 'robocone', name: '机械路障僵尸', hp: 360, speed: 18, bite: 80, armor: 680, armorType: 'robocone',
    desc: '未来世界机械僵尸：机械路障提供额外护甲，电磁类效果会瘫痪并额外破甲；护甲毁掉后速度变慢', zshort: '机械护甲·怕电磁', score: 55
  },
  discotron: {
    id: 'discotron', name: '迪斯科机器人', hp: 1150, speed: 13, bite: 0, armor: 0, armorType: null,
    desc: '镜面迪斯科球机器人：约每 12 秒用喇叭召唤 1 只伴舞僵尸（最多同时 3 只），瘫痪 / EMP 会中断召唤', zshort: '召唤伴舞·最多 3 只', score: 80
  },
  zomboni: {
    id: 'zomboni', name: '冰车僵尸', hp: 420, speed: 20, bite: 70, armor: 950, armorType: 'zomboni', vehicle: true,
    desc: '造冰车拥有独立生命：压扁沿途植物并留下冰道，冰道上的僵尸移速提高 30%；冰车毁掉后驾驶员下车步行', zshort: '压植物·留冰道', score: 75
  },
  jurassic: {
    id: 'jurassic', name: '侏罗纪僵尸', hp: 560, speed: 19, bite: 95, armor: 0, armorType: null,
    desc: '穿兽皮的原始人僵尸：生命和攻击略高于普通僵尸，无特殊能力，属于后期混合波次的基础单位', zshort: '原始高级步兵', score: 35
  },
  rockpuncher: {
    id: 'rockpuncher', name: '推石僵尸', hp: 980, speed: 15, bite: 80, armor: 560, armorType: 'rock',
    desc: '抱着圆形大石头的原始僵尸：约每 5 秒高举石头猛砸前方造成范围伤害；石头（护甲）被击碎后变为普通近战', zshort: '巨石范围砸击·可碎', score: 65
  },
  bosszomboss: {
    id: 'bosszomboss', name: '僵王博士', hp: 2600, speed: 9, bite: 0, armor: 2600, armorType: 'mech',
    boss: true, big: true, smashWindup: 1.0,
    bossName: '僵王博士', bossTag: '第七关首领 · 机械爪与激光', bossColor: '#9dff6a',
    bossSub: '僵王博士驾驶巨型机甲降临！', firstSkill: 5.5, skillEvery: 8, enrageAt: 0.5, enrageSpeed: 1.2,
    desc: '第七关最终首领：机甲护甲保护本体，约每 8 秒机械爪砸击一列、每 15 秒召唤 2 只小鬼；机甲生命归零后本体暴露，快速按键发射激光', zshort: '终局首领·机械爪+激光', score: 260
  }
});

/* ============================== 第四批僵尸像素画 ============================== */
function z4Set(fn, w, h, arg) {
  const W = w || 22, H = h || 30;
  return {
    w1: makeSprite(W, H, (p) => fn(p, 'walk1', arg)),
    w2: makeSprite(W, H, (p) => fn(p, 'walk2', arg)),
    eat: makeSprite(W, H, (p) => fn(p, 'eat', arg))
  };
}
const Z4_SKIN = '#a9ba8a';

function drawB4Pirate(p, frame) {
  z2Body(p, frame, Z4_SKIN, '#7a2a2a', '#4f1818', '#3f5a7a', '#2a3c54');
  // 条纹海盗衫
  p.rect(7, 15, 8, 8, '#e8e0c8'); p.rect(7, 17, 8, 1, '#2f4a7a'); p.rect(7, 20, 8, 1, '#2f4a7a');
  // 破马甲
  p.rect(6, 15, 2, 8, '#5a3a22'); p.rect(14, 15, 2, 8, '#5a3a22');
  // 红色头巾
  p.ell(9.6, 5.2, 4.8, 2.4, '#8f1f1f'); p.ell(9.6, 4.6, 3.8, 1.6, '#c0302a'); p.set(5, 5, '#e0503a'); p.set(13, 6, '#7a1818');
  // 单眼眼罩
  p.rect(5, 8, 3, 2, '#1a1414'); p.line(4, 6, 8, 10, '#1a1414'); z2Eyes(p, 'walk1', '#7c8f66'); p.rect(10, 9, 1, 1, '#1a1410');
  // 缺牙咧嘴
  if (frame === 'eat') { p.ell(5.8, 12.4, 2.0, 2.0, '#3a1622'); }
  else { p.rect(7, 12, 4, 1, '#3a1622'); p.set(8, 12, '#fff3d8'); p.set(10, 12, '#fff3d8'); }
  // 腰间弯刀
  p.rect(15, 21, 2, 2, '#c9a03a'); p.line(16, 21, 19, 14, '#d8e0e8'); p.set(19, 13, '#ffffff');
  // 破靴
  p.rect(4, 27, 6, 2, '#2b1e18'); p.rect(11, 27, 6, 2, '#3a2a1a'); p.set(3, 26, '#5a4030');
  p.set(2, 18, '#bfe8f5'); p.outline('#1e1214');
}

function drawB4Pompadour(p, frame) {
  z2Body(p, frame, Z4_SKIN, '#f0c03c', '#b8862a', '#2f6a9a', '#1f4a70');
  // 敞开的花衬衫（海蓝底亮黄花纹）
  p.rect(7, 15, 4, 8, '#3a8ac0'); p.rect(11, 15, 4, 8, '#3a8ac0');
  p.rect(8, 15, 1, 8, '#f0c03c'); p.rect(11, 15, 1, 8, '#f0c03c');
  p.set(7, 17, '#ff6a8a'); p.set(13, 18, '#ff6a8a'); p.set(9, 20, '#66e0c0'); p.set(14, 21, '#66e0c0');
  // 短裤与破拖鞋
  p.rect(6, 23, 4, 5, '#2f6a9a'); p.rect(11, 23, 4, 5, '#2f6a9a');
  p.rect(4, 28, 5, 1, '#8a5a33'); p.rect(12, 28, 5, 1, '#8a5a33');
  // 大背头 / 飞机头（高高向前卷起、油亮）
  p.ell(10.4, 4.2, 5.0, 3.2, '#1a1418'); p.ell(12.4, 2.8, 3.6, 2.4, '#2e242c'); p.ell(13.6, 2.0, 2.2, 1.4, '#4a3a44', true);
  p.rect(5, 5, 6, 2, '#1a1418'); p.set(7, 2, '#5a4a54'); p.set(11, 1, '#6a5a64');
  // 心形墨镜
  p.rect(5, 8, 3, 2, '#2a1a2a'); p.rect(10, 8, 3, 2, '#2a1a2a'); p.set(6, 8, '#ff5a8a'); p.set(11, 8, '#ff5a8a'); p.set(7, 9, '#ff9ab8');
  // 金链
  p.set(7, 16, '#ffd534'); p.set(8, 17, '#ffd534'); p.set(9, 17, '#ffd534'); p.set(10, 17, '#ffd534'); p.set(11, 16, '#ffd534');
  if (frame === 'eat') { p.ell(5.8, 12.4, 1.9, 1.9, '#3a1622'); }
  else { p.rect(8, 12, 3, 1, '#3a1622'); p.set(9, 12, '#fff3d8'); }
  p.outline('#18141a');
}

function drawB4ChickenWrangler(p, frame) {
  z2Body(p, frame, Z4_SKIN, '#4a6a8a', '#2f4a64', '#5a4632', '#3f3022');
  // 背带裤
  p.rect(7, 16, 8, 7, '#3a5a8a'); p.rect(8, 14, 2, 3, '#3a5a8a'); p.rect(12, 14, 2, 3, '#3a5a8a');
  p.set(8, 16, '#ffd534'); p.set(12, 16, '#ffd534');
  // 破草帽
  p.ell(9.6, 4.0, 6.4, 1.8, '#8a6a2a'); p.ell(9.6, 2.8, 3.8, 2.2, '#d9b85a'); p.rect(6, 4, 8, 1, '#8a2a2a');
  p.set(7, 3, '#8a6a2a'); p.set(11, 2, '#8a6a2a');
  // 胡茬
  p.rect(6, 11, 8, 1, '#6a5a44'); p.set(7, 11, '#4a3c2a'); p.set(10, 12, '#4a3c2a'); p.set(12, 11, '#4a3c2a');
  p.rect(5, 6, 3, 2, '#f7f1dc'); p.set(6, 7, '#1a1410'); p.rect(10, 6, 3, 2, '#f7f1dc'); p.set(11, 7, '#1a1410');
  // 怀里抱着的木条鸡笼（露出羽毛与黄色小眼睛）
  p.rect(1, 13, 8, 8, '#8a5a2a'); p.rect(1, 13, 8, 8, '#5a3a1a'); p.rect(2, 14, 6, 6, '#b07a3a');
  p.rect(2, 16, 6, 1, '#8a5a2a'); p.rect(2, 18, 6, 1, '#8a5a2a'); p.rect(4, 14, 1, 6, '#8a5a2a');
  p.set(3, 15, '#ffffff'); p.set(6, 15, '#fff3d8'); p.set(3, 17, '#ffd534'); p.set(6, 17, '#ffd534'); p.set(5, 17, '#ff8c1e');
  p.set(2, 12, '#ffffff'); p.set(7, 12, '#f0f0e8'); p.set(8, 21, '#e8e0d0');
  if (frame === 'eat') { p.ell(9.2, 12.6, 1.6, 1.6, '#3a1622'); } else { p.rect(9, 12, 2, 1, '#3a1622'); }
  p.outline('#1e1810');
}

function drawB4ZChicken(p, frame) {
  const legA = frame === 'walk2' ? 1 : 0;
  // 灰白乱羽身体
  p.ell(8, 9.4, 5.2, 4.4, '#b8b8b0'); p.ell(8.2, 9.0, 4.4, 3.6, '#f0f0e8');
  p.ell(6.0, 8.0, 1.8, 1.4, '#ffffff', true); p.set(11, 11, '#a8a8a0'); p.set(12, 8, '#c8c8c0');
  // 歪斜鸡冠
  p.rect(6, 3, 1, 3, '#d93a3a'); p.set(7, 2, '#d93a3a'); p.set(8, 4, '#d93a3a'); p.set(5, 4, '#b82a2a');
  // 喙与小尖牙、乱转眼珠
  p.rect(12, 8, 3, 2, '#ffb52e'); p.set(14, 9, '#d98a1a'); p.set(13, 10, '#fff3d8');
  p.set(9, 7, '#ffffff'); p.set(10, 7, '#1a1410'); p.set(9, 8, '#ffffff');
  // 短小翅膀
  p.ell(4.4, 10.4, 2.0, 1.4, '#d8d8d0'); p.set(3, 11, '#a8a8a0');
  // 飞快的细腿
  p.rect(6, 14, 1, 3 + legA, '#ffb52e'); p.rect(10, 14, 1, 4 - legA, '#ffb52e');
  p.rect(4, 16 + legA, 3, 1, '#ffb52e'); p.rect(10, 17 - legA, 3, 1, '#ffb52e');
  // 身后拖着的羽毛
  p.set(1, 12, '#ffffff'); p.set(0, 13, '#e0e0d8'); p.set(13, 5, '#ffffff');
  p.outline('#2a2420');
}

function drawB4Pianist(p, frame, withPiano) {
  if (withPiano) {
    // 立式钢琴（带灰尘、破海报与琴腿） + 坐在后面的燕尾服钢琴师
    p.rect(0, 5, 11, 17, '#5a3a1e'); p.rect(1, 6, 9, 14, '#7a5230'); p.rect(1, 15, 9, 5, '#4a2e16');
    p.rect(1, 13, 9, 3, '#e8e0d0'); // 黑白琴键
    for (let i = 0; i < 9; i += 2) p.set(1 + i, 13, '#1a1414');
    p.set(3, 14, '#1a1414'); p.set(7, 14, '#1a1414'); p.rect(4, 8, 4, 3, '#c9b48f'); p.set(5, 9, '#8a2a2a');
    p.set(2, 7, '#a89060'); p.set(8, 11, '#a89060');
    p.rect(1, 22, 2, 6, '#3a2412'); p.rect(8, 22, 2, 6, '#3a2412');
    // 演奏者
    p.rect(12, 13, 7, 9, '#2a2430'); // 燕尾服
    p.rect(13, 15, 3, 5, '#e8e0d0'); p.set(14, 16, '#8a2a2a');
    p.rect(13, 27, 6, 2, '#1a1414');
    p.ell(15.6, 8.4, 4.0, 4.0, Z4_SKIN); p.ell(15.8, 11.6, 3.0, 1.6, '#7c8f66', true);
    // 歪斜高礼帽
    p.rect(11, 1, 9, 4, '#1a1a22'); p.rect(10, 5, 11, 1, '#2e2e3a'); p.rect(12, 4, 7, 1, '#8a2a2a');
    // 长手指乱弹琴键
    p.rect(9, 13, 4, 1, Z4_SKIN); p.rect(8, 15, 5, 1, Z4_SKIN); p.set(8, 14, Z4_SKIN); p.set(7, 16, Z4_SKIN);
    p.set(13, 8, '#1a1410'); p.set(16, 8, '#1a1410'); p.rect(13, 12, 4, 1, '#3a1622');
    // 紫色音符
    const ny = frame === 'walk2' ? -1 : 0;
    p.set(19, 6 + ny, '#c47aff'); p.set(20, 5 + ny, '#c47aff'); p.set(20, 3 + ny, '#c47aff'); p.set(21, 6 + ny, '#e0a8ff');
    p.set(18, 12 - ny, '#9d5aff'); p.set(19, 11 - ny, '#9d5aff'); p.set(19, 9 - ny, '#9d5aff');
    p.outline('#1a1014');
  } else {
    // 钢琴被毁：抱着断琴键发呆
    z2Body(p, frame, Z4_SKIN, '#2a2430', '#18141c', '#1e1a24', '#141018');
    p.rect(8, 15, 4, 5, '#e8e0d0'); p.set(9, 16, '#8a2a2a');
    p.rect(11, 2, 5, 4, '#2a2a34'); p.rect(9, 5, 9, 1, '#3a3a46'); // 歪掉的无顶礼帽
    p.ell(9.4, 9.0, 3.8, 3.8, Z4_SKIN); z2Eyes(p, 'walk1', '#7c8f66');
    // 蚊香眼
    p.set(7, 8, '#1a1410'); p.set(11, 8, '#1a1410'); p.rect(8, 12, 3, 1, '#3a1622');
    // 手里的断琴键
    p.rect(2, 17, 5, 2, '#e8e0d0'); p.set(2, 17, '#1a1414'); p.set(4, 17, '#1a1414'); p.set(1, 18, '#c9c0b0');
    p.set(1, 8, '#c47aff'); p.set(2, 6, '#c47aff');
    p.outline('#14101a');
  }
}

function drawB4ZombieBull(p, frame, enraged) {
  const lunge = frame === 'walk2' ? 1 : 0;
  // 巨大灰绿牛身
  p.ell(15, 22.5, 12.4, 10.4, '#4a5a3a'); p.ell(15, 22.0, 11.4, 9.4, '#8a9a6a');
  p.ell(11.0, 17.0, 4.2, 3.0, '#b0bf8a', true); p.ell(21.0, 26.0, 4.0, 3.0, '#6a7a52', true);
  // 缝合线与破洞
  p.line(13, 16, 14, 24, '#3a2a22'); p.set(13, 18, '#e0d8c0'); p.set(14, 20, '#e0d8c0'); p.set(13, 22, '#e0d8c0');
  p.ell(20, 19.4, 2.4, 2.0, '#2a2a22');
  // 牛头（朝左）
  p.ell(8.0, 18.0, 8.4, 7.4, '#4a5a3a'); p.ell(7.6, 17.6, 7.4, 6.4, '#8a9a6a');
  p.ell(2.4, 20.4, 3.8, 3.2, '#9aaa78'); p.ell(1.2, 20.8, 1.5, 1.2, '#3a2a22');
  // 一高一低的牛角
  p.rect(5, 6, 2, 5, '#e8e0c8'); p.set(4, 5, '#f4eedc'); p.set(3, 4, '#e8e0c8'); p.set(2, 3, '#f4eedc');
  p.rect(11, 8, 2, 4, '#d8d0b8'); p.set(13, 8, '#e8e0c8');
  // 通红眼睛 + 鼻环 + 白气
  p.rect(4, 14, 3, 2, '#ff4a3a'); p.rect(9, 13, 3, 2, '#ff4a3a'); p.set(5, 14, '#fff3a0'); p.set(10, 13, '#fff3a0');
  if (enraged) { p.rect(3, 12, 4, 1, '#2a1a14'); p.rect(9, 11, 4, 1, '#2a1a14'); }
  p.rect(2, 21, 3, 3, '#c9b06a'); p.set(1, 22, '#8a7a4a');
  p.set(0, 15, '#ffffff'); p.set(1, 13, '#e8f0f0'); p.set(0, 11, '#ffffff');
  // 牛蹄
  p.rect(9, 31, 5, 4, '#2a2a22'); p.rect(18, 31, 5, 4, '#2a2a22');
  p.rect(8, 34, 7, 2, '#1a1a16'); p.rect(17, 34, 7, 2, '#1a1a16');
  // 背上骑手小僵尸（被甩落前）
  if (!enraged) {
    p.rect(17, 9, 7, 7, '#7a2a2a'); p.rect(19, 10, 3, 4, '#e8e0d0');
    p.ell(20.4, 6.0, 3.4, 3.2, Z4_SKIN);
    p.ell(20.4, 2.6, 5.0, 1.4, '#8a5a2a'); p.ell(20.4, 1.4, 2.8, 1.8, '#c9a05a'); // 牛仔帽
    p.set(19, 6, '#1a1410'); p.set(22, 6, '#1a1410'); p.rect(19, 8, 3, 1, '#3a1622');
    // 破缰绳
    p.line(17, 9, 11, 10, '#c9a05a'); p.line(16, 11, 11, 13, '#8a5a2a');
  } else {
    // 暴走：鼻子喷出蒸汽与红怒气
    p.set(0, 9, '#ff8a5a'); p.set(1, 7, '#ffd0a0'); p.set(2, 5, '#ff5a3a');
    p.rect(5, 12, 3, 1, '#ff3a2a'); p.rect(10, 11, 3, 1, '#ff3a2a');
  }
  p.outline('#1a1610');
}

function drawB4Excavator(p, frame) {
  z2Body(p, frame, Z4_SKIN, '#c98a2a', '#8f5f1a', '#4a5a6a', '#2f3c4a');
  // 工装背带与口袋
  p.rect(7, 15, 8, 9, '#e0a83a'); p.rect(8, 14, 2, 3, '#e0a83a'); p.rect(12, 14, 2, 3, '#e0a83a');
  p.rect(8, 19, 3, 2, '#b8862a');
  // 黄色安全帽
  p.ell(9.6, 4.4, 5.6, 2.8, '#c9961e'); p.ell(9.6, 3.4, 4.6, 2.2, '#ffd534'); p.rect(4, 5, 11, 1, '#b8861a');
  p.rect(9, 1, 2, 2, '#ffd534'); p.set(7, 3, '#fff3a0');
  // 小胡子与狡猾笑容
  p.rect(5, 6, 3, 2, '#f7f1dc'); p.rect(10, 6, 3, 2, '#f7f1dc'); p.set(6, 7, '#1a1410'); p.set(11, 7, '#1a1410');
  p.rect(6, 10, 5, 1, '#3a2a1a'); p.set(5, 9, '#3a2a1a'); p.set(11, 9, '#3a2a1a'); p.set(8, 10, '#fff3d8');
  if (frame === 'eat') p.rect(6, 11, 4, 2, '#3a1622');
  // 比人还高的大铁锹（银灰铲头 + 木柄）
  p.rect(16, 1, 2, 24, '#8a5a2a'); p.rect(16, 1, 1, 24, '#b07a3a');
  p.rect(13, 20, 8, 8, '#8a98a8'); p.rect(14, 21, 6, 5, '#c9d4e0'); p.rect(15, 26, 4, 2, '#6a7888');
  p.set(13, 22, '#6a7888'); p.set(20, 22, '#6a7888');
  // 握锹的手
  p.rect(14, 15, 3, 2, Z4_SKIN); p.rect(14, 19, 3, 2, Z4_SKIN);
  // 鞋上的泥土
  p.set(4, 28, '#8a5a33'); p.set(7, 28, '#6a4a2a');
  p.outline('#1a1410');
}

function drawB4ImpDragon(p, frame) {
  const hop = frame === 'walk2' ? -1 : 0;
  // 草绿龙形连体服
  z2Body(p, frame, '#8fbf6a', '#3f8a4a', '#2a6234', '#3f8a4a', '#2a6234');
  // 米黄肚皮
  p.ell(10.8, 18.2, 2.8, 3.4, '#f0e0a8');
  // 龙形头套与两只小角
  p.ell(9.8, 8.6 + hop, 5.0, 4.8, '#3f8a4a'); p.ell(10.0, 9.0 + hop, 4.2, 4.0, '#66b85a');
  p.rect(6, 3 + hop, 2, 3, '#f0e0a8'); p.rect(11, 3 + hop, 2, 3, '#f0e0a8'); p.set(5, 2 + hop, '#fff3d8'); p.set(13, 2 + hop, '#fff3d8');
  // 小尖牙与灰绿小手
  p.rect(7, 11 + hop, 2, 1, '#ffffff'); p.rect(11, 11 + hop, 2, 1, '#ffffff');
  p.set(8, 8 + hop, '#1a1410'); p.set(11, 8 + hop, '#1a1410'); p.set(8, 7 + hop, '#fff3d8'); p.set(11, 7 + hop, '#fff3d8');
  // 布尾巴与小翅膀
  p.line(15, 21, 19, 24, '#3f8a4a'); p.set(20, 25, '#66b85a'); p.set(19, 26, '#2a6234');
  p.ell(15.0, 14.6, 2.4, 1.6, '#66b85a'); p.set(17, 13, '#a8e08a');
  // 偶尔喷出的小火苗
  if (frame === 'eat') { p.set(3, 11, '#ff8c1e'); p.set(2, 10, '#ffd534'); p.set(1, 9, '#ffe9a8'); }
  p.outline('#14240e');
}

function drawB4Punk(p, frame, smash) {
  z2Body(p, frame, Z4_SKIN, '#2a2a34', '#18181e', '#24242e', '#14141a');
  // 黑皮夹克 + 铆钉 + 别针
  p.rect(6, 15, 10, 9, '#1e1e26'); p.set(7, 16, '#d8d8e0'); p.set(9, 18, '#d8d8e0'); p.set(13, 17, '#d8d8e0'); p.set(12, 21, '#d8d8e0');
  p.rect(9, 16, 3, 4, '#e8e0d0');
  // 荧光粉莫西干发型
  p.rect(7, 1, 2, 6, '#ff3a9a'); p.rect(9, 0, 2, 6, '#ff6ab8'); p.rect(11, 1, 2, 5, '#ff3a9a'); p.set(10, 0, '#ffa8d8');
  // 破墨镜 + 铆钉项圈
  p.rect(5, 8, 3, 2, '#141418'); p.rect(10, 8, 3, 2, '#141418'); p.set(6, 8, '#c47aff'); p.set(11, 8, '#c47aff');
  p.rect(8, 13, 5, 1, '#3a3a46'); p.set(9, 13, '#d8d8e0'); p.set(11, 13, '#d8d8e0');
  // 掉漆的锯齿电吉他
  const gy = smash ? 4 : 18;
  p.rect(15, gy, 3, 8, '#c9a03a'); p.rect(15, gy, 1, 8, '#e8c86a');
  p.rect(13, gy + 6, 7, 5, '#c93a4a'); p.rect(14, gy + 7, 5, 3, '#e85a6a'); p.set(16, gy + 8, '#2a2430'); p.set(18, gy + 7, '#c93a4a');
  if (smash) { // 举过头顶狠狠砸下
    p.rect(12, 1, 4, 8, '#2a2a34'); p.rect(14, 2, 6, 2, Z4_SKIN);
    p.rect(0, 19, 4, 1, '#ffd534'); p.set(1, 18, '#ffd534'); p.set(2, 20, '#ffd534');
  } else {
    p.rect(12, 17, 4, 2, '#2a2a34'); p.rect(11, 18, 2, 2, Z4_SKIN); p.set(20, 15, '#ffd534'); p.set(19, 14, '#ffe9a8');
  }
  // 裤链与破洞裤
  p.set(6, 20, '#ffd534'); p.set(7, 22, '#d8d8e0'); p.rect(13, 25, 2, 2, '#a9ba8a');
  if (frame === 'eat') p.ell(5.8, 12.6, 1.9, 1.9, '#3a1622');
  else { p.rect(7, 11, 4, 1, '#3a1622'); p.set(9, 11, '#fff3d8'); }
  p.outline('#121016');
}

function drawB4RoboCone(p, frame, withCone) {
  // 金属灰机械身体
  z2Body(p, frame, '#9aa4b0', '#7a8696', '#556070', '#4a5566', '#333c4a');
  // 缠着的破布
  p.rect(6, 16, 3, 5, '#c9c0a8'); p.set(7, 18, '#8a8270'); p.rect(12, 21, 4, 3, '#b0a890');
  // 关节电线与齿轮
  p.set(5, 19, '#ffd534'); p.line(5, 20, 6, 22, '#e0403a'); p.set(14, 17, '#63d8e8'); p.set(15, 19, '#ffd534');
  // 眼睛是两盏小红灯
  p.rect(5, 8, 3, 2, '#1a1414'); p.rect(10, 8, 3, 2, '#1a1414'); p.set(6, 8, '#ff3a3a'); p.set(11, 8, '#ff3a3a'); p.set(6, 9, '#ff9a8a');
  // 嘴部金属格栅
  p.rect(7, 11, 5, 2, '#556070'); p.set(8, 11, '#2a323c'); p.set(10, 11, '#2a323c');
  if (withCone) {
    // 机械路障（带铆钉与蓝色指示灯）
    p.rect(3, 4, 12, 2, '#c9861e'); p.rect(5, 1, 8, 4, '#ffb347'); p.rect(6, 2, 6, 2, '#ffd534');
    p.rect(3, 4, 12, 1, '#8a5f14'); p.set(4, 3, '#d8e0e8'); p.set(13, 3, '#d8e0e8'); p.set(9, 2, '#63d8e8'); p.set(10, 3, '#a8f0ff');
    p.set(7, 1, '#ffe9a8'); p.rect(7, 5, 4, 1, '#8a5f14');
    if (frame === 'walk2') { p.set(14, 0, '#63d8e8'); p.set(15, 2, '#ffd534'); }
  } else {
    // 路障被毁：头顶线路短路、冒黑烟
    p.rect(6, 4, 7, 2, '#6a7686'); p.set(8, 2, '#ffd534'); p.set(11, 5, '#e0403a'); p.set(7, 1, '#63d8e8');
    p.set(12, 2, '#5a5a5a'); p.set(13, 0, '#7a7a7a'); p.set(10, 0, '#4a4a4a');
    // 身体凹陷与黑烟
    p.set(4, 15, '#3a4452'); p.set(6, 13, '#3a4452'); p.set(15, 12, '#556070'); p.set(4, 7, '#3a4452');
  }
  p.outline('#141a22');
}

function drawB4Discotron(p, frame, stunned) {
  const sway = frame === 'walk2' ? 1 : 0;
  // 履带底座
  p.rect(3, 27, 18, 4, '#3a4250'); p.rect(4, 28, 16, 2, '#5a6474');
  for (let i = 4; i < 20; i += 4) p.set(i, 29, '#8a94a4');
  // 圆滚滚镜面迪斯科球机身
  p.ell(12, 16.4, 9.6, 9.0, '#3a5a8a'); p.ell(12, 16.2, 8.8, 8.2, '#8fc4e8');
  // 镜面瓷砖与彩色光斑
  for (let y = 10; y <= 23; y += 3) for (let x = 5; x <= 19; x += 3) {
    if (!p.get(x, y)) continue;
    const c = (x + y) % 4 === 0 ? '#ffffff' : (x + y) % 4 === 1 ? '#ff8ad8' : (x + y) % 4 === 2 ? '#a8e8ff' : '#ffe36a';
    p.set(x, y, c); p.set(x + 1, y, (x + y) % 2 ? '#63b0e0' : '#ffd0f0');
  }
  if (stunned) { p.rect(7, 14, 4, 3, '#3a4250'); p.rect(13, 14, 4, 3, '#3a4250'); p.set(8, 15, '#ffd534'); p.set(14, 15, '#ffd534'); }
  else { p.rect(7, 14, 4, 3, '#ff3a7a'); p.rect(13, 14, 4, 3, '#3ac8ff'); p.set(8, 15, '#ffffff'); p.set(14, 15, '#ffffff'); }
  // 胸口发光舞台灯
  p.rect(10, 20, 4, 3, '#ffe36a'); p.rect(11, 21, 2, 1, '#fffbe0');
  // 两侧举着喇叭的机械臂
  p.rect(1, 12, 4, 3, '#5a7a9a'); p.rect(0, 9 - sway, 4, 6, '#c9d4e0'); p.rect(0, 11 - sway, 3, 2, '#3a4a5a');
  p.rect(19, 12, 4, 3, '#5a7a9a'); p.rect(20, 9 + sway, 4, 6, '#c9d4e0'); p.rect(21, 11 + sway, 3, 2, '#3a4a5a');
  // 头顶旋转灯球与彩光束
  p.rect(11, 4, 2, 4, '#5a6474'); p.ell(12, 3.4, 3.0, 2.6, '#e8f4ff'); p.ell(11.4, 2.8, 1.4, 1.2, '#ffffff', true);
  const lx = frame === 'walk2' ? 20 : 4;
  p.set(lx, 1, '#ff8ad8'); p.set(lx + 1, 3, '#ffe36a'); p.set(lx - 1, 4, '#a8e8ff'); p.set(23 - lx, 2, '#c47aff');
  p.outline('#101a26');
}

function drawB4Zomboni(p, frame, withCar) {
  if (withCar) {
    // 褪色红白造冰车
    p.ell(9, 33, 5, 3, '#2a3038'); p.ell(9, 33, 2.4, 1.4, '#5a6474');
    p.ell(21, 33, 5, 3, '#2a3038'); p.ell(21, 33, 2.4, 1.4, '#5a6474');
    p.rect(3, 10, 22, 15, '#8a2a2a'); p.rect(4, 11, 20, 12, '#c0302a'); p.rect(4, 11, 20, 4, '#e8e0d0'); p.rect(4, 15, 20, 1, '#8a2a2a');
    // 驾驶座与戴护目镜的驾驶员
    p.rect(12, 16, 8, 8, '#5a2020'); p.ell(16.4, 13.2, 3.4, 3.2, Z4_SKIN);
    p.rect(13, 11, 7, 2, '#8a5a2a'); p.rect(14, 12, 2, 2, '#8fe8ff'); p.rect(17, 12, 2, 2, '#8fe8ff');
    p.rect(14, 15, 4, 1, '#3a1622'); p.set(15, 15, '#fff3d8');
    // 车头旋转滚筒与冰刀
    p.rect(0, 18, 6, 8, '#6a7686'); p.rect(1, 19, 4, 6, '#c9d4e0'); p.rect(0, 22, 2, 1, '#e8f4ff'); p.set(1, 20, '#6a7686'); p.set(3, 24, '#6a7686');
    p.rect(2, 26, 4, 2, '#8fe0f5'); p.set(0, 27, '#dff8ff');
    // 雪雾与冰渣
    p.set(0, 15, '#dff8ff'); p.set(1, 13, '#ffffff'); p.set(2, 11, '#bfe8f5');
    if (frame === 'walk2') { p.set(8, 8, '#dff8ff'); p.set(22, 9, '#ffffff'); }
    p.outline('#16161e');
  } else {
    // 冰车毁掉后跳下来的驾驶员（普通步行僵尸）
    z2Body(p, frame, Z4_SKIN, '#c0302a', '#8a2a2a', '#4a5a6a', '#2f3c4a');
    p.rect(5, 7, 8, 2, '#8a5a2a'); p.rect(5, 7, 3, 2, '#8fe8ff'); p.rect(10, 7, 3, 2, '#8fe8ff'); p.set(6, 7, '#ffffff');
    p.rect(7, 11, 4, 1, '#3a1622'); p.set(8, 11, '#fff3d8'); p.set(5, 14, '#e8e0d0'); p.set(12, 14, '#e8e0d0');
    p.set(4, 12, '#bfe8f5'); p.set(14, 10, '#ffffff');
    p.outline('#1a1414');
  }
}

function drawB4Jurassic(p, frame) {
  z2Body(p, frame, Z4_SKIN, '#9a6a3a', '#6e4526', '#7a5230', '#5a3a20');
  // 破旧毛皮披肩
  p.ell(7.4, 15.4, 3.4, 2.4, '#c9a86a'); p.ell(12.4, 15.4, 3.4, 2.4, '#c9a86a'); p.rect(5, 16, 10, 2, '#8a6a3a');
  p.set(6, 18, '#e0d0b0'); p.set(12, 20, '#e0d0b0');
  // 乱糟糟像鸟窝的头发
  p.ell(9.8, 4.2, 5.2, 2.8, '#3a2a1e'); p.set(5, 2, '#4a3626'); p.set(8, 1, '#3a2a1e'); p.set(12, 2, '#2e2016'); p.set(14, 4, '#4a3626'); p.set(6, 1, '#2e2016');
  // 额头绑着的兽骨
  p.rect(6, 5, 6, 2, '#f0ead8'); p.set(5, 5, '#f0ead8'); p.set(12, 6, '#f0ead8'); p.set(8, 5, '#c9c0a8'); p.set(10, 6, '#c9c0a8');
  // 白色部落条纹
  p.rect(7, 9, 1, 3, '#f3f1e4'); p.rect(9, 10, 1, 3, '#f3f1e4'); p.rect(11, 9, 1, 3, '#f3f1e4');
  p.set(6, 10, '#f3f1e4'); p.set(12, 11, '#f3f1e4');
  p.rect(8, 12, 3, 1, '#3a1622'); if (frame === 'eat') p.ell(5.8, 12.2, 1.9, 1.9, '#3a1622');
  // 带石头的木棒
  p.line(16, 10, 19, 25, '#7a5230'); p.rect(15, 6, 6, 6, '#8a949e'); p.rect(16, 7, 4, 4, '#b0bcc6'); p.set(19, 8, '#5a646e');
  // 沉重脚步
  p.rect(4, 27, 7, 2, '#2b1e18'); p.rect(12, 27, 7, 2, '#3a2a1a');
  p.outline('#1a140e');
}

function drawB4Rockpuncher(p, frame, withRock) {
  // 肌肉原始人
  z2Body(p, frame, Z4_SKIN, '#8a6a4a', '#5e452c', '#6a5a44', '#483c2c');
  p.rect(6, 15, 10, 3, '#a08a6a'); p.rect(6, 15, 5, 2, Z4_SKIN); p.set(7, 16, '#7c8f66'); p.set(12, 16, '#7c8f66');
  // 络腮胡与石片护额
  p.ell(9.6, 12.4, 4.4, 2.8, '#4a3a2a'); p.rect(7, 11, 3, 1, '#3a1622'); p.set(8, 11, '#fff3d8');
  p.rect(5, 4, 9, 2, '#c9d0d8'); p.rect(7, 3, 5, 2, '#e8eef4'); p.set(6, 4, '#8a949e'); p.set(12, 4, '#8a949e');
  // 憨蛮小眼
  p.rect(6, 8, 2, 2, '#fff3d8'); p.rect(11, 8, 2, 2, '#fff3d8'); p.set(7, 8, '#1a1410'); p.set(11, 8, '#1a1410');
  p.rect(5, 7, 3, 1, '#4a3a2a'); p.rect(10, 7, 3, 1, '#4a3a2a');
  if (withRock) {
    // 比脑袋还大的圆形大石头（抱在怀里）
    p.ell(9, 20.2, 7.8, 7.0, '#5a646e'); p.ell(9, 19.8, 7.0, 6.2, '#8a949e');
    p.ell(6.8, 17.4, 2.4, 1.8, '#b0bcc6', true); p.ell(11.8, 23.0, 2.2, 1.6, '#6a7686', true);
    p.set(7, 21, '#5a646e'); p.set(12, 18, '#5a646e'); p.line(9, 15, 10, 18, '#6a7686');
    // 抱住石头的双手
    p.rect(2, 19, 3, 3, Z4_SKIN); p.rect(14, 19, 3, 3, Z4_SKIN);
    // 石头与肩膀几乎挡住身体下半
    p.rect(5, 27, 4, 2, '#2b1e18'); p.rect(11, 27, 4, 2, '#2b1e18');
  } else {
    // 失去石头后挥拳前进
    p.rect(1, 16, 5, 3, Z4_SKIN); p.rect(0, 16, 2, 3, '#7c8f66');
    p.rect(15, 15, 4, 3, Z4_SKIN); p.rect(18, 15, 2, 3, '#7c8f66');
    p.rect(6, 19, 10, 5, '#a08a6a'); p.set(9, 21, '#7c8f66'); p.set(12, 21, '#7c8f66');
    if (frame === 'eat') { p.ell(5.8, 12.0, 2.0, 1.9, '#3a1622'); }
  }
  p.outline('#1a1610');
}

function drawB4BossZomboss(p, frame, broken) {
  const bob = frame === 'walk2' ? 1 : 0;
  if (!broken) {
    // 巨型机甲：银灰机身 + 屏幕荧光绿 + 巨型机械爪 + 喇叭
    p.ell(15, 37, 14, 2.6, 'rgba(0,0,0,0.18)');
    // 粗壮机腿
    p.rect(5, 28, 7, 8, '#556070'); p.rect(6, 29, 5, 6, '#7a8696'); p.rect(18, 28, 7, 8, '#556070'); p.rect(19, 29, 5, 6, '#7a8696');
    p.rect(3, 34, 10, 3, '#3a4452'); p.rect(17, 34, 10, 3, '#3a4452');
    // 驾驶舱与机身
    p.ell(15, 20 + bob, 13.0, 11.2, '#3a4452'); p.ell(15, 19.6 + bob, 12.0, 10.2, '#8a96a6');
    p.ell(15, 16.4 + bob, 9.6, 5.6, '#c9d4e0', true);
    // 警示条纹
    for (let i = 0; i < 6; i++) p.rect(6 + i * 3, 26, 2, 2, i % 2 ? '#ffb347' : '#3a4452');
    // 屏幕（显示他的卡通脸）
    p.rect(10, 11 + bob, 11, 8, '#1a2a22'); p.rect(11, 12 + bob, 9, 6, '#7ad97a');
    p.set(13, 14 + bob, '#1a2a1a'); p.set(16, 14 + bob, '#1a2a1a'); p.rect(13, 16 + bob, 4, 1, '#1a2a1a');
    // 喇叭
    p.rect(1, 12 + bob, 5, 4, '#5a6474'); p.rect(0, 10 + bob, 4, 8, '#c9d4e0'); p.rect(0, 12 + bob, 3, 4, '#3a4452');
    p.rect(24, 12 + bob, 5, 4, '#5a6474'); p.rect(26, 10 + bob, 4, 8, '#c9d4e0'); p.rect(27, 12 + bob, 3, 4, '#3a4452');
    // 巨大的机械爪（举在机身上方）
    p.rect(21, 2, 3, 9, '#7a8696'); p.rect(20, 0, 7, 4, '#c9d4e0');
    p.rect(19, 4, 2, 4, '#a8b4c0'); p.rect(26, 4, 2, 4, '#a8b4c0'); p.set(19, 8, '#e8eef4'); p.set(27, 8, '#e8eef4');
    p.set(23, 2, '#ffd534'); p.set(24, 6, '#63d8e8');
    // 露出舱盖的僵王博士小脑袋（秃顶两侧灰白乱发 + 圆框眼镜）
    p.ell(9.0, 8.8 + bob, 3.4, 2.8, '#9ab87a'); p.set(6, 7 + bob, '#e8e8e0'); p.set(12, 7 + bob, '#e8e8e0');
    p.rect(7, 9 + bob, 2, 2, '#e8f4ff'); p.rect(10, 9 + bob, 2, 2, '#e8f4ff'); p.set(8, 10 + bob, '#1a1410'); p.set(10, 10 + bob, '#1a1410');
    p.rect(7, 12 + bob, 4, 1, '#fff3d8');
    p.outline('#141a22');
  } else {
    // 机甲破损、舱盖弹开，僵王博士暴露并惊慌按按钮
    p.ell(15, 37, 14, 2.6, 'rgba(0,0,0,0.18)');
    p.rect(5, 29, 7, 7, '#556070'); p.rect(18, 29, 7, 7, '#556070'); p.rect(3, 34, 10, 3, '#3a4452'); p.rect(17, 34, 10, 3, '#3a4452');
    // 破损机身（缺口与火花）
    p.ell(15, 21, 12.6, 10.0, '#2a323e'); p.ell(15, 20.6, 11.6, 9.0, '#7a8696');
    p.rect(24, 15, 4, 4, '#1a2a22'); p.set(25, 16, '#ffd534'); p.set(8, 24, '#ffd534'); p.set(20, 27, '#e0403a');
    p.set(22, 10, '#5a5a5a'); p.set(23, 8, '#7a7a7a'); p.set(24, 6, '#4a4a4a'); p.set(21, 12, '#8a8a8a');
    // 弹开的舱盖
    p.rect(4, 8, 9, 3, '#c9d4e0'); p.set(4, 8, '#5a6474'); p.line(13, 9, 16, 13, '#5a6474');
    // 暴露的僵王博士：白发 + 圆框眼镜 + 白实验服 + 神经质笑容
    p.rect(9, 12, 6, 8, '#f3f1e8'); p.rect(10, 13, 4, 6, '#d9d8d0'); p.set(11, 15, '#e0403a');
    p.ell(12.0, 8.4, 4.0, 3.6, '#9ab87a'); p.set(8, 6, '#f0f0e8'); p.set(16, 6, '#f0f0e8'); p.set(8, 7, '#e0e0d8'); p.set(16, 7, '#e0e0d8');
    p.rect(9, 8, 3, 2, '#e8f4ff'); p.rect(13, 8, 3, 2, '#e8f4ff'); p.set(10, 9, '#1a1410'); p.set(13, 9, '#1a1410'); p.rect(10, 8, 2, 2, 'rgba(0,0,0,0)');
    p.rect(10, 11, 4, 1, '#fff3d8'); p.set(10, 12, '#3a1622'); p.set(13, 12, '#3a1622');
    // 快速按键的双手与控制台
    p.rect(15, 18, 6, 3, '#3a4452'); p.set(16, 18, '#ff3a3a'); p.set(18, 18, '#63d8e8'); p.set(20, 18, '#ffd534');
    p.rect(14, 14, 3, 2, '#9ab87a'); p.rect(19, 15, 3, 2, '#9ab87a');
    // 肩部喇叭破损
    p.rect(1, 15, 5, 4, '#3a4452'); p.rect(0, 13, 3, 8, '#8a96a6'); p.set(1, 14, '#ffd534');
    p.rect(25, 17, 4, 3, '#3a4452'); p.rect(27, 15, 3, 7, '#8a96a6');
    p.outline('#141a22');
  }
}

/* 第四批僵尸精灵表（22×30 为常规尺寸，大型/小型单独尺寸） */
const Z4_SPR = {
  pirate: z4Set((p, f) => drawB4Pirate(p, f)),
  pompadour: z4Set((p, f) => drawB4Pompadour(p, f)),
  chickenwrangler: z4Set((p, f) => drawB4ChickenWrangler(p, f)),
  zchicken: z4Set((p, f) => drawB4ZChicken(p, f), 16, 18),
  pianist: z4Set((p, f) => drawB4Pianist(p, f, true)),
  zombiebull: z4Set((p, f) => drawB4ZombieBull(p, f, false), 30, 38),
  excavator: z4Set((p, f) => drawB4Excavator(p, f)),
  impdragon: z4Set((p, f) => drawB4ImpDragon(p, f)),
  punk: z4Set((p, f) => drawB4Punk(p, f, false)),
  robocone: z4Set((p, f) => drawB4RoboCone(p, f, true)),
  discotron: z4Set((p, f) => drawB4Discotron(p, f, false), 24, 32),
  zomboni: z4Set((p, f) => drawB4Zomboni(p, f, true), 28, 36),
  jurassic: z4Set((p, f) => drawB4Jurassic(p, f)),
  rockpuncher: z4Set((p, f) => drawB4Rockpuncher(p, f, true)),
  bosszomboss: z4Set((p, f) => drawB4BossZomboss(p, f, false), 30, 38)
};
const B4_ZEXTRA = {
  pianistBody: z4Set((p, f) => drawB4Pianist(p, f, false)),
  zombiebullEnrage: z4Set((p, f) => drawB4ZombieBull(p, f, true), 30, 38),
  punkSmash: z4Set((p, f) => drawB4Punk(p, f, true)),
  roboconeBroken: z4Set((p, f) => drawB4RoboCone(p, f, false)),
  discotronStun: z4Set((p, f) => drawB4Discotron(p, f, true), 24, 32),
  zomboniDriver: z4Set((p, f) => drawB4Zomboni(p, f, false)),
  rockpuncherBare: z4Set((p, f) => drawB4Rockpuncher(p, f, false)),
  bossBroken: z4Set((p, f) => drawB4BossZomboss(p, f, true), 30, 38)
};

function pickFourthZombieSprite(z, eating) {
  if (!z || !z.def) return null;
  const t = z.type;
  if (t === 'pianist') return z.armor > 0 ? Z4_SPR.pianist : B4_ZEXTRA.pianistBody;
  if (t === 'zombiebull') return z.b4RiderDown ? B4_ZEXTRA.zombiebullEnrage : Z4_SPR.zombiebull;
  if (t === 'punk') return z.b4SmashT > 0 ? B4_ZEXTRA.punkSmash : Z4_SPR.punk;
  if (t === 'robocone') return z.armor > 0 ? Z4_SPR.robocone : B4_ZEXTRA.roboconeBroken;
  if (t === 'discotron') return z.stunTimer > 0 ? B4_ZEXTRA.discotronStun : Z4_SPR.discotron;
  if (t === 'zomboni') return z.armor > 0 ? Z4_SPR.zomboni : B4_ZEXTRA.zomboniDriver;
  if (t === 'rockpuncher') return z.armor > 0 ? Z4_SPR.rockpuncher : B4_ZEXTRA.rockpuncherBare;
  if (t === 'bosszomboss') return z.b4Phase2 ? B4_ZEXTRA.bossBroken : Z4_SPR.bosszomboss;
  return Z4_SPR[t] || null;
}

function fourthZombieScale(z, base) {
  if (z.type === 'zchicken') return 1.55;
  if (z.type === 'impdragon') return 2.25;
  if (z.type === 'zombiebull') return 4.15;
  if (z.type === 'discotron') return 2.85;
  if (z.type === 'zomboni') return z.armor > 0 ? 2.9 : 3;
  if (z.type === 'bosszomboss') return 4.1;
  if (z.type === 'pianist') return z.armor > 0 ? 2.85 : 3;
  if (z.type === 'rockpuncher') return z.armor > 0 ? 3.05 : 3;
  return base;
}

function drawFourthZombiePreview(ctx, id, cx, footY) {
  let set = null, sc = 2.05, rx = 13;
  if (Z4_SPR[id]) {
    set = Z4_SPR[id];
    if (id === 'zombiebull' || id === 'bosszomboss') { sc = 1.62; rx = 17; }
    else if (id === 'zomboni' || id === 'discotron') { sc = 1.72; rx = 16; }
    else if (id === 'pianist' || id === 'punk' || id === 'rockpuncher') { sc = 1.86; rx = 15; }
    else if (id === 'zchicken') { sc = 2.05; rx = 11; }
    else { sc = 1.98; rx = 13; }
  } else return false;
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath(); ctx.ellipse(cx, footY - 2, rx, 4, 0, 0, Math.PI * 2); ctx.fill();
  set.w1.drawAt(ctx, cx - (id === 'zombiebull' || id === 'bosszomboss' ? 1 : 0), footY, sc, {});
  ctx.restore();
  return true;
}

/* ============================== 第四批僵尸机制与钩子 ============================== */
function b4OnIce(g, z) {
  const b4 = g.b4;
  if (!b4 || !b4.ice || !b4.ice.length) return false;
  for (const ic of b4.ice) {
    if (ic.row !== z.row) continue;
    if (z.x >= cellX(ic.col) - 6 && z.x <= cellX(ic.col) + CELL_W + 6) return true;
  }
  return false;
}

function batch4ZombieSpeedMul(z) {
  let m = 1;
  if (z.b4GooT > 0) m *= 0.6;
  if (z.b4Slow30T > 0) m *= 0.7;
  if (z.b4GridSlowT > 0) m *= 0.7;
  if (z.type === 'robocone' && z.armor <= 0) m *= 0.55;
  if (z.b4OnIce && z.type !== 'zomboni') m *= 1.3;
  if (z.type === 'zombiebull') { if (z.b4Charging) m *= 3.2; if (z.b4RiderDown) m *= 2.2; }
  if (z.type === 'punk' && z.b4SmashT > 0) m = 0;
  return m;
}
function batch4ZombieBiteMul(z) { return z.b4GooT > 0 ? 0.6 : 1; }

function batch4ZombieDamageHook(g, z, dmg, o, kind) {
  const electric = kind === 'electric' || kind === 'emp' || kind === 'lightning' || kind === 'thunder' || kind === 'zap';
  const fire = kind === 'fire' || kind === 'firepea' || kind === 'pepper' || kind === 'lava';
  if (z.type === 'impdragon' && fire) {
    if (!(z.b4ImmuneFx > 0)) {
      z.b4ImmuneFx = 0.6;
      addFloater(g, z.x, rowCenterY(z.row) - 46, '火焰免疫!', '#ffd38a', 0.8, 13);
      spawnBurst(g, z.x, rowCenterY(z.row) - 24, 6, ['#ffffff', '#e8e8e0', '#c9c9c0'], { radial: true, spread: 30, up: 26, gravity: -20, sizeMin: 2, sizeMax: 4, lifeMin: 0.2, lifeMax: 0.45 });
    }
    return true;
  }
  if (electric && z.armor > 0 && (z.type === 'robocone' || z.type === 'discotron' || z.type === 'zomboni' || z.type === 'bosszomboss')) {
    // 电磁克制机械：额外破甲 + 短暂瘫痪（EMP 更强）
    const bonus = z.type === 'bosszomboss' ? dmg * (kind === 'emp' ? 1.0 : 0.4) : dmg * (kind === 'emp' ? 1.2 : 0.8);
    z.armor = Math.max(0, z.armor - bonus);
    z.stunTimer = Math.max(z.stunTimer || 0, z.type === 'bosszomboss' ? 0.5 : (kind === 'emp' ? 2.2 : 1.2));
    z.b4EmpFx = 0.5;
    if (z.armor <= 0) onArmorBroken(g, z, o);
  }
  return false;
}

function batch4OnArmorBreak(g, z, o) {
  if (!z || z.dying) return;
  z.b4EmpFx = 0.35;
  if (z.type === 'chickenwrangler') {
    if (!z.b4ChickensOut) { z.b4ChickensOut = true; releaseB4Chickens(g, z, 2); }
  } else if (z.type === 'pianist') {
    addFloater(g, z.x, rowCenterY(z.row) - 54, '钢琴被毁!', '#d7c2f2', 1.0, 13);
    z.b4PianoBroken = true;
  } else if (z.type === 'zomboni') {
    addFloater(g, z.x, rowCenterY(z.row) - 54, '冰车碎裂! 驾驶员跳车!', '#8fe8ff', 1.2, 14);
    addShake(g, 0.3);
  } else if (z.type === 'rockpuncher') {
    addFloater(g, z.x, rowCenterY(z.row) - 54, '巨石被击碎!', '#c9d0d8', 1.0, 14);
    z.smashT = 0; z.b4SmashT = -1;
  } else if (z.type === 'bosszomboss') {
    enterBossPhase2(g, z);
  } else if (z.type === 'robocone') {
    addFloater(g, z.x, rowCenterY(z.row) - 54, '路障损毁! 线路短路!', '#ffd38a', 1.0, 13);
  }
}

function releaseB4Chickens(g, z, n) {
  let spawned = 0;
  for (let i = 0; i < n; i++) {
    const ch = spawnZombie(g, 'zchicken', z.row);
    if (!ch) continue;
    ch.x = clamp(z.x + rand(-6, 22), GRID_X + 20, VIEW_W - 12);
    ch.b4Leader = z.uid;
    spawned++;
  }
  if (spawned) {
    addFloater(g, z.x, rowCenterY(z.row) - 52, '僵尸鸡出笼!', '#fff3a0', 1.0, 14);
    spawnBurst(g, z.x, rowCenterY(z.row) - 20, 12, ['#ffffff', '#f0f0e8', '#d93a3a', '#ffb52e'], { radial: true, spread: 70, up: 60, gravity: 180, sizeMin: 3, sizeMax: 6, lifeMin: 0.3, lifeMax: 0.55 });
    SFX.clank && SFX.clank();
  }
}

function batch4OnZombieDeath(g, z, o) {
  if (!z) return;
  if (z.type === 'chickenwrangler' && !z.b4ChickensOut) {
    z.b4ChickensOut = true;
    releaseB4Chickens(g, z, 2 + (Math.random() < 0.5 ? 1 : 0));
  }
  if (z.type === 'zombiebull' && !(o && o.silent)) {
    spawnBurst(g, z.x, rowCenterY(z.row) - 24, 10, ['#8a9a6a', '#4a5a3a', '#e8e0c8'], { radial: true, spread: 80, up: 70, gravity: 260, sizeMin: 4, sizeMax: 8, lifeMin: 0.4, lifeMax: 0.7 });
  }
}

/* 僵王博士第二阶段 */
function enterBossPhase2(g, z) {
  if (z.b4Phase2) return;
  z.b4Phase2 = true;
  z.armor = 0;
  z.maxHp = scaledZombieHp(1400, z);
  z.hp = Math.min(z.hp, z.maxHp);
  if (z.hp < scaledZombieHp(500, z)) z.hp = scaledZombieHp(500, z);
  z.b4CastT = 0; z.b4CastKind = ''; z.b4ClawCd = 3.6; z.b4LaserCd = 2.4; z.b4SummonCd = 7;
  z.b4RageT = 0.6;
  addFloater(g, z.x, rowCenterY(z.row) - 170, '机甲破舱! 僵王博士暴露!', '#ff8c3a', 2.2, 19);
  showToast(g, '僵王博士机甲破损，进入第二阶段：快速按键发射激光！', '#ff9d5a', 2.2);
  spawnBurst(g, z.x - 20, rowCenterY(z.row) - 90, 34, ['#ffd534', '#ff8c1e', '#e0453a', '#c9d4e0', '#5a6474'], { radial: true, spread: 200, up: 150, gravity: 300, sizeMin: 4, sizeMax: 10, lifeMin: 0.4, lifeMax: 0.9, cross: true });
  addShake(g, 0.6);
  SFX.explosion && SFX.explosion();
}

/* 僵王博士首领行为（返回 true 始终接管） */
function updateFourthBoss(g, z, dt) {
  if (z.b4Phase2 == null) z.b4Phase2 = false;
  if (z.b4ClawCd == null) z.b4ClawCd = 4.5;
  if (z.b4SummonCd == null) z.b4SummonCd = 9;
  if (z.b4LaserCd == null) z.b4LaserCd = 3;
  if (z.b4CastT == null) z.b4CastT = 0;
  if (z.b4CastKind == null) z.b4CastKind = '';
  if (z.b4TargetCol == null) z.b4TargetCol = 6;
  if (z.b4LaserRow == null) z.b4LaserRow = 2;
  if (!z.b4Phase2 && z.armor <= 0) enterBossPhase2(g, z);

  // 入场：缓慢移动到右侧机甲位
  if (z.b4CastT <= 0 && z.x > 736) {
    z.x -= 9 * zombieSpdMul(z) * dt;
    if (z.x <= 736) z.x = 736;
    return true;
  }
  // 施法中
  if (z.b4CastT > 0) {
    z.b4CastT -= dt;
    if (z.b4CastKind === 'claw') {
      if (z.b4CastT <= 0.42 && !z.b4CastHit) {
        z.b4CastHit = true;
        const col = clamp(z.b4TargetCol, 0, COLS - 1);
        const px = cellX(col) + CELL_W / 2;
        for (const pl of g.plants) {
          if (pl.remove || pl.col !== col) continue;
          b4HurtPlant(g, pl, 280, z);
        }
        spawnBurst(g, px, GRID_Y + GRID_H / 2, 30, ['#8a96a6', '#c9d4e0', '#5a6474', '#ffb347', '#8a5a36'], { radial: true, spread: 200, up: 150, gravity: 320, sizeMin: 4, sizeMax: 10, lifeMin: 0.4, lifeMax: 0.85, cross: true });
        if (g.rings) g.rings.push({ x: px, y: GRID_Y + GRID_H / 2, r: 14, maxR: 90, life: 0.35, maxLife: 0.35, color: '#ff8c3a', thick: 7 });
        addShake(g, 0.55); SFX.explosion && SFX.explosion();
      }
    } else if (z.b4CastKind === 'laser') {
      if (z.b4CastT <= 0.28 && !z.b4CastHit) {
        z.b4CastHit = true;
        const row = clamp(z.b4LaserRow, 0, ROWS - 1);
        for (const pl of g.plants) {
          if (pl.remove || pl.row !== row) continue;
          b4HurtPlant(g, pl, 95, z);
        }
        spawnBurst(g, GRID_X + GRID_W / 2, rowCenterY(row) - 10, 24, ['#ff4a4a', '#fff0a0', '#ff8c3a', '#ffffff'], { radial: true, spread: 260, up: 40, gravity: 40, sizeMin: 3, sizeMax: 8, lifeMin: 0.25, lifeMax: 0.55, cross: true });
        addShake(g, 0.3); SFX.shoot && SFX.shoot();
      }
    } else if (z.b4CastKind === 'summon') {
      if (z.b4CastT <= 0.25 && !z.b4CastHit) {
        z.b4CastHit = true;
        for (let i = 0; i < 2; i++) {
          const rr = clamp(z.row + (i === 0 ? 0 : (Math.random() < 0.5 ? -1 : 1)), 0, ROWS - 1);
          const imp = spawnZombie(g, 'imp', rr);
          if (imp) { imp.x = 760 + i * 18 + rand(-4, 4); imp.leaderUid = z.uid; }
        }
        addFloater(g, z.x - 30, rowCenterY(z.row) - 150, '召唤小鬼!', '#ffd38a', 1.1, 15);
        spawnBurst(g, z.x - 30, rowCenterY(z.row) - 80, 18, ['#c9d4e0', '#63d8e8', '#ffffff', '#ff8ad8'], { radial: true, spread: 120, up: 90, gravity: 60, sizeMin: 4, sizeMax: 8, lifeMin: 0.35, lifeMax: 0.7 });
      }
    }
    if (z.b4CastT <= 0) { z.b4CastT = 0; z.b4CastKind = ''; }
    return true;
  }
  // 冷却与选招
  z.b4ClawCd -= dt; z.b4SummonCd -= dt; z.b4LaserCd -= dt;
  // 优先选有植物的列 / 行
  const plantCols = []; const plantRows = [];
  for (const pl of g.plants) {
    if (pl.remove) continue;
    if (plantCols.indexOf(pl.col) < 0) plantCols.push(pl.col);
    if (plantRows.indexOf(pl.row) < 0) plantRows.push(pl.row);
  }
  let pick = '';
  if (z.b4SummonCd <= 0) pick = 'summon';
  else if (z.b4Phase2 && z.b4LaserCd <= 0) pick = 'laser';
  else if (z.b4ClawCd <= 0) pick = 'claw';
  if (pick === 'summon') {
    z.b4CastKind = 'summon'; z.b4CastT = 0.7; z.b4CastHit = false; z.b4SummonCd = 15;
  } else if (pick === 'laser') {
    z.b4CastKind = 'laser'; z.b4CastT = 0.95; z.b4CastHit = false; z.b4LaserCd = 4.6;
    z.b4LaserRow = plantRows.length ? plantRows[Math.floor(Math.random() * plantRows.length)] : (Math.floor(Math.random() * ROWS));
    addFloater(g, z.x - 60, rowCenterY(z.b4LaserRow) - 80, '激光蓄能!', '#ff6a6a', 0.9, 15);
    SFX.warning && SFX.warning();
  } else if (pick === 'claw') {
    z.b4CastKind = 'claw'; z.b4CastT = 1.1; z.b4CastHit = false; z.b4ClawCd = 8;
    z.b4TargetCol = plantCols.length ? plantCols[Math.floor(Math.random() * plantCols.length)] : (2 + Math.floor(Math.random() * 5));
    addFloater(g, z.x - 60, rowCenterY(z.row) - 130, '机械爪!', '#ffb347', 0.9, 15);
    SFX.warning && SFX.warning();
  }
  return true;
}

/* 第四批僵尸自定义行为：返回 true 表示本帧已接管 */
function updateFourthZombie(g, z, dt, slowMul) {
  const t = z.type;
  if (z.b4ImmuneFx > 0) z.b4ImmuneFx = Math.max(0, z.b4ImmuneFx - dt);
  if (z.b4EmpFx > 0) z.b4EmpFx = Math.max(0, z.b4EmpFx - dt);
  if (t === 'bosszomboss') { updateFourthBoss(g, z, dt); return true; }
  if (t === 'pianist') {
    if (z.armor > 0) {
      if (z.b4PlayT == null) z.b4PlayT = 4.5;
      z.b4PlayT -= dt;
      if (z.b4PlayT <= 0) {
        z.b4PlayT = 8;
        // 让附近地面僵尸横向换行一次
        const targets = [];
        for (const zo of g.zombies) {
          if (zo === z || zo.dying || zo.charmed) continue;
          if (zo.def.boss || zo.def.big || zo.def.fly || zo.def.dive || zombieIsSubmerged(zo)) continue;
          if (Math.abs(zo.x - z.x) > 210) continue;
          targets.push(zo);
        }
        targets.sort((a, b2) => Math.abs(a.x - z.x) - Math.abs(b2.x - z.x));
        let moved = 0;
        for (const zo of targets) {
          if (moved >= 4) break;
          const dir = Math.random() < 0.5 ? -1 : 1;
          let nr = zo.row + dir;
          if (nr < 0 || nr >= ROWS) nr = zo.row - dir;
          if (nr >= 0 && nr < ROWS && nr !== zo.row) {
            zo.row = nr; zo.eating = false; zo.eatTarget = null; moved++;
            spawnBurst(g, zo.x, rowCenterY(nr) - 20, 6, ['#c47aff', '#e0a8ff', '#9d5aff'], { radial: true, spread: 30, up: 30, gravity: 0, sizeMin: 2, sizeMax: 5, lifeMin: 0.3, lifeMax: 0.55, cross: true });
          }
        }
        addFloater(g, z.x, rowCenterY(z.row) - 54, '♪ 换行!', '#d7a8ff', 1.0, 14);
        if (g.rings) g.rings.push({ x: z.x - 10, y: rowCenterY(z.row) - 14, r: 10, maxR: 210, life: 0.5, maxLife: 0.5, color: '#c47aff', thick: 5 });
        SFX.mountain && SFX.mountain();
        SFX.sun && SFX.sun();
      }
    }
    return false;
  }
  if (t === 'zombiebull') {
    if (z.b4RiderDown) {
      z.b4WildT -= dt;
      z.x -= 48 * (slowMul == null ? 1 : slowMul) * zombieSpdMul(z) * dt;
      // 暴走时同样踩扁沿途植物
      for (const pl of g.plants) {
        if (pl.remove || pl.row !== z.row) continue;
        const px = cellX(pl.col) + CELL_W / 2;
        if (Math.abs(pl.x == null ? px - z.x : px - z.x) < 40) {
          b4HurtPlant(g, pl, 300, z);
        }
      }
      if (z.b4WildT <= 0) {
        addFloater(g, z.x, rowCenterY(z.row) - 70, '力竭倒下!', '#ffd38a', 1.2, 15);
        killZombie(g, z, {});
      }
      return true;
    }
    if (z.b4RestT > 0) { z.b4RestT -= dt; return true; }
    if (z.b4Charging) {
      z.b4ChargeT -= dt;
      z.x -= 96 * (slowMul == null ? 1 : slowMul) * zombieSpdMul(z) * dt;
      for (const pl of g.plants) {
        if (pl.remove || pl.row !== z.row) continue;
        const px = cellX(pl.col) + CELL_W / 2;
        if (Math.abs(px - z.x) < 40) {
          spawnBurst(g, px, rowCenterY(z.row) - 10, 14, ['#8a9a6a', '#4a5a3a', '#8a5a36', '#c9d4e0'], { radial: true, spread: 90, up: 80, gravity: 300, sizeMin: 4, sizeMax: 8, lifeMin: 0.35, lifeMax: 0.65 });
          addFloater(g, px, rowCenterY(z.row) - 44, '踩扁!', '#ffb347', 0.8, 13);
          removePlant(g, pl, { crushed: true });
          addShake(g, 0.28);
        }
      }
      if (z.b4ChargeT <= 0) {
        z.b4Charging = false; z.b4RestT = 2.2; z.b4ChargeCd = 6.5;
        addFloater(g, z.x, rowCenterY(z.row) - 62, '喘气中…', '#e8e0c8', 1.0, 13);
      }
      if (z.hp <= z.maxHp * 0.5 && !z.b4RiderDown) {
        z.b4RiderDown = true; z.b4Charging = false; z.b4WildT = 4.0;
        addFloater(g, z.x, rowCenterY(z.row) - 80, '骑手被甩落! 暴走!', '#ff6a5a', 1.4, 16);
        addShake(g, 0.35);
      }
      return true;
    }
    if (z.b4ChargeWind > 0) { z.b4ChargeWind -= dt; if (z.b4ChargeWind <= 0) { z.b4Charging = true; z.b4ChargeT = 2.2; } return true; }
    if (z.b4ChargeCd == null) z.b4ChargeCd = 1.2;
    z.b4ChargeCd -= dt;
    // 默认向左走，进入草坪范围后发起冲锋
    z.x -= (z.def.speed) * (slowMul == null ? 1 : slowMul) * zombieSpdMul(z) * dt;
    if (z.b4ChargeCd <= 0 && z.x < GRID_X + GRID_W - 10) {
      z.b4ChargeWind = 0.55;
      addFloater(g, z.x, rowCenterY(z.row) - 70, '低头猛冲!', '#ffb347', 0.9, 14);
      SFX.warning && SFX.warning();
    }
    if (z.hp <= z.maxHp * 0.5) {
      z.b4RiderDown = true; z.b4WildT = 4.0;
      addFloater(g, z.x, rowCenterY(z.row) - 80, '骑手被甩落! 暴走!', '#ff6a5a', 1.4, 16);
      addShake(g, 0.35);
    }
    return true;
  }
  if (t === 'excavator') {
    if (z.b4DigT > 0) {
      z.b4DigT -= dt;
      if (z.b4DigT <= 0) {
        // 把目标植物扔到身后 2~3 格
        const pl = g.plants.find((p) => p.uid === z.b4DigUid && !p.remove);
        if (pl) {
          const srcCx = cellX(pl.col) + CELL_W / 2;
          let destCol = -1;
          for (const dc of [pl.col + 2, pl.col + 3]) {
            if (dc >= 0 && dc < COLS && !g.grid[pl.row][dc]) { destCol = dc; break; }
          }
          spawnBurst(g, srcCx, rowCenterY(pl.row) - 12, 16, ['#8a5a36', '#5c3a22', '#b07a48', '#66c43a'], { radial: true, spread: 90, up: 90, gravity: 320, sizeMin: 3, sizeMax: 7, lifeMin: 0.35, lifeMax: 0.7 });
          if (destCol >= 0) {
            g.grid[pl.row][pl.col] = null;
            pl.col = destCol; pl.b4OffX = 0; pl.pop = 0.25; pl.b4T = 0;
            g.grid[pl.row][destCol] = pl;
            addFloater(g, cellX(destCol) + 32, rowCenterY(pl.row) - 44, '铲到身后!', '#ffd38a', 1.0, 14);
          } else {
            addFloater(g, srcCx, rowCenterY(pl.row) - 44, '铲飞!', '#ffd38a', 1.0, 14);
            removePlant(g, pl, { crushed: true });
          }
          addShake(g, 0.18);
        }
        z.x -= 26;
        z.b4DigCd = 5.5;
      }
      return true;
    }
    if (z.b4DigCd > 0) z.b4DigCd -= dt;
    if ((z.b4DigCd == null || z.b4DigCd <= 0)) {
      const target = findPlantInRowAhead(g, z, 46);
      if (target) {
        z.b4DigT = 0.7; z.b4DigUid = target.uid;
        addFloater(g, z.x - 20, rowCenterY(z.row) - 52, '铲起来!', '#ffe9a8', 0.8, 13);
        return true;
      }
    }
    return false;
  }
  if (t === 'punk') {
    if (z.b4SmashT > 0) {
      z.b4SmashT -= dt;
      if (z.b4SmashT <= 0.18 && !z.b4SmashHit) {
        z.b4SmashHit = true;
        const pl = g.plants.find((p) => p.uid === z.b4SmashUid && !p.remove);
        if (pl) {
          const px = cellX(pl.col) + CELL_W / 2;
          b4HurtPlant(g, pl, z.def.smashDamage || 150, z);
          spawnBurst(g, px + 12, rowCenterY(pl.row) - 26, 16, ['#ff3a9a', '#ff8ad8', '#ffd534', '#fff3a0', '#2a2a34'], { radial: true, spread: 90, up: 70, gravity: 80, sizeMin: 3, sizeMax: 7, lifeMin: 0.3, lifeMax: 0.6, cross: true });
          if (g.rings) g.rings.push({ x: px + 12, y: rowCenterY(pl.row) - 24, r: 8, maxR: 62, life: 0.3, maxLife: 0.3, color: '#ff5ab8', thick: 5 });
          addShake(g, 0.3); SFX.clank && SFX.clank();
        }
        z.stunTimer = Math.max(z.stunTimer || 0, 0.4);
      }
      if (z.b4SmashT <= 0) { z.b4SmashT = -1; z.b4SmashCd = 3; }
      return true;
    }
    if (z.b4SmashCd > 0) z.b4SmashCd -= dt;
    if ((z.b4SmashCd == null || z.b4SmashCd <= 0)) {
      const target = findPlantInRowAhead(g, z, 48);
      if (target) {
        z.b4SmashT = 0.6; z.b4SmashHit = false; z.b4SmashUid = target.uid;
        return true;
      }
    }
    return false;
  }
  if (t === 'discotron') {
    if (z.b4SummonT == null) z.b4SummonT = 6;
    if (z.b4CastT > 0) z.b4CastT -= dt;
    z.b4SummonT -= dt;
    if (z.b4SummonT <= 0) {
      let dancers = 0;
      for (const zo of g.zombies) if (!zo.dying && zo.type === 'dancer' && zo.b4Leader === z.uid) dancers++;
      if (dancers < 3) {
        const d = spawnZombie(g, 'dancer', z.row);
        if (d) {
          d.x = clamp(z.x - 18, GRID_X + 24, VIEW_W - 12); d.b4Leader = z.uid; d.leaderUid = z.uid;
          addFloater(g, d.x, rowCenterY(d.row) - 52, '伴舞登场!', '#ff8ad8', 1.0, 14);
          spawnBurst(g, d.x, rowCenterY(d.row) - 20, 16, ['#ff8ad8', '#c47aff', '#ffe36a', '#ffffff'], { radial: true, spread: 90, up: 80, gravity: 40, sizeMin: 4, sizeMax: 8, lifeMin: 0.35, lifeMax: 0.7, cross: true });
          addShake(g, 0.14);
        }
        z.b4SummonT = 12; z.b4CastT = 0.6;
      } else z.b4SummonT = 2.5;
    }
    return false;
  }
  if (t === 'zomboni') {
    if (z.armor > 0) {
      // 造冰车：压扁植物、留下冰道
      z.x -= 24 * (slowMul == null ? 1 : slowMul) * zombieSpdMul(z) * dt;
      for (const pl of g.plants) {
        if (pl.remove || pl.row !== z.row) continue;
        const px = cellX(pl.col) + CELL_W / 2;
        if (z.x > px - 30 && z.x < px + 58) {
          spawnBurst(g, px, rowCenterY(z.row) - 8, 12, ['#bfe8f5', '#ffffff', '#8fe0f5', '#c0302a'], { radial: true, spread: 80, up: 80, gravity: 300, sizeMin: 4, sizeMax: 8, lifeMin: 0.3, lifeMax: 0.6 });
          addFloater(g, px, rowCenterY(z.row) - 46, '碾压!', '#8fe8ff', 0.8, 13);
          removePlant(g, pl, { crushed: true });
          addShake(g, 0.2);
        }
      }
      // 记录冰道：车头所在格及后方一格
      const b4 = b4Ensure(g);
      const frontX = z.x - 20;
      for (const off of [0, CELL_W]) {
        const col = Math.floor((frontX - off - GRID_X) / CELL_W);
        if (col < 0 || col >= COLS) continue;
        if (!b4.ice.some((ic) => ic.row === z.row && ic.col === col)) {
          b4.ice.push({ row: z.row, col });
          spawnBurst(g, cellX(col) + 32, rowCenterY(z.row) + 14, 5, ['#dff8ff', '#ffffff', '#bfe8f5'], { radial: true, spread: 40, up: 26, gravity: 180, sizeMin: 2, sizeMax: 5, lifeMin: 0.25, lifeMax: 0.5 });
        }
      }
      return true;
    }
    return false;
  }
  if (t === 'rockpuncher') {
    if (z.armor > 0) {
      if (z.b4SmashT > 0) {
        z.b4SmashT -= dt;
        if (z.b4SmashT <= 0.22 && !z.b4SmashHit) {
          z.b4SmashHit = true;
          const tx = z.b4SmashX == null ? z.x - 70 : z.b4SmashX;
          let hit = 0;
          for (const pl of g.plants) {
            if (pl.remove || pl.row !== z.row) continue;
            const px = cellX(pl.col) + CELL_W / 2;
            if (Math.abs(px - tx) <= 62) {
              b4HurtPlant(g, pl, 130, z); hit++;
              if (pl.row === z.row && !pl.remove) spawnBurst(g, px, rowCenterY(pl.row) - 16, 10, ['#8a949e', '#c9d0d8', '#8a5a36', '#5c3a22'], { radial: true, spread: 70, up: 60, gravity: 300, sizeMin: 3, sizeMax: 7, lifeMin: 0.3, lifeMax: 0.55 });
            }
          }
          spawnBurst(g, tx, rowCenterY(z.row) - 12, 18, ['#8a949e', '#c9d0d8', '#8a5a36', '#5c3a22'], { radial: true, spread: 100, up: 90, gravity: 320, sizeMin: 4, sizeMax: 9, lifeMin: 0.35, lifeMax: 0.7 });
          if (g.rings) g.rings.push({ x: tx, y: rowCenterY(z.row) - 10, r: 10, maxR: 66, life: 0.3, maxLife: 0.3, color: '#c9d0d8', thick: 5 });
          addShake(g, hit ? 0.3 : 0.16);
          SFX.explosion && SFX.explosion();
        }
        if (z.b4SmashT <= 0) { z.b4SmashT = -1; z.b4SmashCd = 5; }
        return true;
      }
      if (z.b4SmashCd == null) z.b4SmashCd = 1.6;
      if (z.b4SmashCd > 0) z.b4SmashCd -= dt;
      if (z.b4SmashCd <= 0) {
        const target = findPlantInRowAhead(g, z, 150);
        if (target) {
          z.b4SmashT = 0.62; z.b4SmashHit = false; z.b4SmashX = cellX(target.col) + CELL_W / 2;
          addFloater(g, z.x, rowCenterY(z.row) - 60, '巨石砸落!', '#ffd38a', 0.8, 14);
          return true;
        }
      }
      // 抱石前进（不啃咬）
      z.x -= z.def.speed * (slowMul == null ? 1 : slowMul) * zombieSpdMul(z) * dt;
      return true;
    }
    return false;
  }
  return false;
}

/* ============================== 图鉴 / 关卡 / 波次整合 ============================== */
const B4_ZOMBIE_PREVIEW = [
  'pirate', 'pompadour', 'chickenwrangler', 'zchicken', 'pianist', 'zombiebull', 'excavator', 'impdragon',
  'punk', 'robocone', 'discotron', 'zomboni', 'jurassic', 'rockpuncher', 'bosszomboss'
];
if (typeof PREVIEW_ZOMBIE_TABS !== 'undefined' && PREVIEW_ZOMBIE_TABS) PREVIEW_ZOMBIE_TABS.push(B4_ZOMBIE_PREVIEW);
if (typeof BOSS_LEVEL_TYPES !== 'undefined' && BOSS_LEVEL_TYPES) BOSS_LEVEL_TYPES[6] = 'bosszomboss';

/* 把第四批僵尸按波次混入波次表（保留各波原有刷新时长与间隔，只追加批次条目） */
function b4MergeWave(w, list) {
  if (!w) return;
  const maxT = w.spawns.reduce((m, s) => Math.max(m, s[2]), 0);
  const base = maxT > 0 ? maxT * 0.32 : 0;
  const span = Math.max(5, maxT * 0.62);
  list.forEach((e, i) => {
    const id = e[0], row = ((e[1] % ROWS) + ROWS) % ROWS;
    const frac = e[2] == null ? (list.length <= 1 ? 0.5 : i / (list.length - 1)) : e[2];
    w.spawns.push([id, row, Math.round((base + span * frac) * 10) / 10]);
  });
}

(function patchBatch4Levels() {
  if (typeof LEVELS === 'undefined' || !LEVELS || LEVELS.length < 7) return;
  const lv6 = LEVELS[5], lv7 = LEVELS[6];
  // 第六关文本与第四批混编
  lv6.subtitle = '25 波 · 墓碑围城 · 四批混编';
  lv6.desc = '月蚀之下 25 波高密度尸潮（相邻小波已合并），开局墓碑占格，重甲首领无尽轮番；第四批僵尸自第 5 波起逐步混编登场。';
  lv6.previewNote = '25 波 · 开局 6 墓碑 · 大波 3/7/12/17/21/24 · 四批混编 · 最终波首领「亡灵巫师王」';
  if (lv6.waves && lv6.waves.length) {
    const plan6 = {
      4: [['pirate', 0, 0.15], ['pompadour', 3, 0.75]],
      5: [['pirate', 2, 0.2], ['pompadour', 4, 0.7]],
      6: [['chickenwrangler', 1, 0.2], ['pirate', 3, 0.65], ['pompadour', 0, 0.9]],
      7: [['jurassic', 2, 0.25], ['impdragon', 4, 0.6], ['pompadour', 1, 0.85]],
      8: [['excavator', 3, 0.3], ['pirate', 0, 0.7], ['chickenwrangler', 2, 0.9]],
      9: [['jurassic', 1, 0.15], ['robocone', 3, 0.5], ['punk', 4, 0.85]],
      10: [['pianist', 2, 0.2], ['pirate', 0, 0.65], ['jurassic', 4, 0.85]],
      11: [['chickenwrangler', 0, 0.15], ['excavator', 2, 0.45], ['jurassic', 4, 0.7], ['impdragon', 1, 0.88]],
      12: [['zombiebull', 2, 0.2], ['pirate', 0, 0.55], ['impdragon', 4, 0.8]],
      13: [['rockpuncher', 1, 0.2], ['punk', 3, 0.55], ['pompadour', 0, 0.82]],
      14: [['discotron', 2, 0.15], ['jurassic', 0, 0.4], ['punk', 4, 0.62], ['chickenwrangler', 1, 0.84]],
      15: [['robocone', 3, 0.2], ['impdragon', 1, 0.42], ['impdragon', 4, 0.58], ['excavator', 0, 0.82]],
      16: [['zomboni', 2, 0.2], ['pirate', 4, 0.52], ['jurassic', 0, 0.8]],
      17: [['pianist', 3, 0.15], ['rockpuncher', 1, 0.48], ['punk', 4, 0.8]],
      18: [['zombiebull', 1, 0.18], ['excavator', 3, 0.5], ['chickenwrangler', 0, 0.8]],
      19: [['discotron', 2, 0.1], ['zomboni', 4, 0.28], ['robocone', 1, 0.46], ['jurassic', 3, 0.64], ['punk', 0, 0.82]],
      20: [['pirate', 2, 0.15], ['pompadour', 4, 0.34], ['impdragon', 1, 0.52], ['excavator', 3, 0.72], ['jurassic', 0, 0.88]],
      21: [['rockpuncher', 2, 0.15], ['pianist', 4, 0.42], ['zombiebull', 0, 0.72]],
      22: [['robocone', 1, 0.15], ['punk', 3, 0.4], ['discotron', 0, 0.68], ['jurassic', 4, 0.88]],
      23: [['chickenwrangler', 2, 0.12], ['excavator', 0, 0.34], ['jurassic', 4, 0.52], ['impdragon', 1, 0.72], ['punk', 3, 0.88]],
      24: [['pirate', 0, 0.08], ['jurassic', 4, 0.2], ['punk', 2, 0.34], ['robocone', 1, 0.5], ['excavator', 3, 0.62], ['impdragon', 4, 0.74], ['rockpuncher', 0, 0.86], ['zombiebull', 2, 0.94]]
    };
    for (const k of Object.keys(plan6)) {
      const idx = Number(k);
      if (idx >= 0 && idx < lv6.waves.length) b4MergeWave(lv6.waves[idx], plan6[k]);
    }
  }
  // 第七关文本、第四批全面混编、第 24 波冰霜雪怪王为精英、终波僵王博士
  lv7.subtitle = '25 波 · 四批终局';
  lv7.desc = '时空裂变！第四批 15 种僵尸全面混编，25 波高密度终极混战；第 24 波精英「冰霜雪怪王」，终波首领「僵王博士」。';
  lv7.previewNote = '25 波 · 大波 3/6/10/15/20 · 第 24 波精英「冰霜雪怪王」 · 四批混编 · 最终波首领「僵王博士」';
  if (lv7.waves && lv7.waves.length) {
    const finalIdx = lv7.waves.findIndex((w) => w.final) >= 0 ? lv7.waves.findIndex((w) => w.final) : lv7.waves.length - 1;
    const plan7 = {
      0: [['pirate', 0, 0.25], ['pompadour', 3, 0.75]],
      1: [['pirate', 2, 0.2], ['pompadour', 4, 0.7], ['jurassic', 0, 0.9]],
      2: [['chickenwrangler', 1, 0.2], ['pirate', 3, 0.55], ['jurassic', 0, 0.85]],
      3: [['impdragon', 2, 0.2], ['impdragon', 4, 0.45], ['pompadour', 0, 0.72], ['excavator', 3, 0.9]],
      4: [['chickenwrangler', 0, 0.15], ['punk', 2, 0.4], ['jurassic', 4, 0.65], ['pirate', 1, 0.86]],
      5: [['pianist', 2, 0.18], ['pirate', 0, 0.5], ['impdragon', 4, 0.8]],
      6: [['zombiebull', 3, 0.2], ['excavator', 0, 0.52], ['pompadour', 2, 0.82]],
      7: [['rockpuncher', 1, 0.18], ['jurassic', 4, 0.44], ['punk', 2, 0.68], ['chickenwrangler', 0, 0.88]],
      8: [['zomboni', 2, 0.15], ['robocone', 4, 0.46], ['pirate', 1, 0.75], ['impdragon', 0, 0.9]],
      9: [['discotron', 2, 0.12], ['zombiebull', 0, 0.34], ['punk', 4, 0.52], ['jurassic', 1, 0.68], ['excavator', 3, 0.86]],
      10: [['pianist', 1, 0.16], ['impdragon', 3, 0.42], ['impdragon', 0, 0.62], ['rockpuncher', 4, 0.86]],
      11: [['pirate', 2, 0.15], ['pompadour', 0, 0.36], ['excavator', 4, 0.58], ['robocone', 1, 0.84]],
      12: [['zomboni', 3, 0.16], ['chickenwrangler', 0, 0.4], ['jurassic', 2, 0.65], ['punk', 4, 0.86]],
      13: [['zombiebull', 1, 0.16], ['discotron', 3, 0.46], ['excavator', 0, 0.78]],
      14: [['pianist', 2, 0.1], ['rockpuncher', 0, 0.3], ['robocone', 4, 0.5], ['jurassic', 1, 0.68], ['impdragon', 3, 0.86]],
      15: [['punk', 0, 0.16], ['excavator', 3, 0.44], ['zombiebull', 1, 0.8]],
      16: [['zomboni', 4, 0.14], ['rockpuncher', 2, 0.42], ['discotron', 0, 0.74]],
      17: [['pirate', 1, 0.12], ['pompadour', 3, 0.32], ['jurassic', 0, 0.5], ['impdragon', 4, 0.66], ['robocone', 2, 0.86]],
      18: [['chickenwrangler', 0, 0.14], ['pianist', 3, 0.4], ['punk', 1, 0.68], ['jurassic', 4, 0.88]],
      19: [['zombiebull', 2, 0.1], ['zomboni', 0, 0.26], ['discotron', 4, 0.42], ['excavator', 1, 0.58], ['rockpuncher', 3, 0.74], ['robocone', 0, 0.9]],
      20: [['punk', 3, 0.14], ['impdragon', 1, 0.32], ['impdragon', 4, 0.5], ['pirate', 0, 0.7], ['excavator', 2, 0.88]],
      21: [['rockpuncher', 4, 0.14], ['zomboni', 1, 0.4], ['excavator', 0, 0.66], ['robocone', 3, 0.88]],
      22: [['pianist', 2, 0.14], ['zombiebull', 4, 0.4], ['discotron', 0, 0.68], ['jurassic', 3, 0.88]]
    };
    for (const k of Object.keys(plan7)) {
      const idx = Number(k);
      if (idx >= 0 && idx < lv7.waves.length && idx !== finalIdx) b4MergeWave(lv7.waves[idx], plan7[k]);
    }
    // 第 24 波（终波前一波）：冰霜雪怪王作为前中段精英 + 第四批混编
    const eliteIdx = finalIdx - 1;
    if (eliteIdx >= 0) {
      const w = lv7.waves[eliteIdx];
      w.big = true; w.banner = '精英首领来袭！'; w.sub = '冰霜雪怪王提前拦路：极寒冰甲与冰息封锁草坪！';
      w.spawns.push(['bossfrost', 2, 3.2]);
      b4MergeWave(w, [['chickenwrangler', 0, 0.12], ['punk', 4, 0.34], ['impdragon', 1, 0.52], ['rockpuncher', 3, 0.7], ['javelineer', 0, 0.86]].filter((e) => e[0] !== 'javelineer'));
    }
    // 最终波：冰霜雪怪王替换为僵王博士，并追加第四批终局混编
    const fw = lv7.waves[finalIdx];
    let replaced = false;
    for (const s of fw.spawns) { if (s[0] === 'bossfrost') { s[0] = 'bosszomboss'; s[1] = 2; replaced = true; } }
    if (!replaced) fw.spawns.push(['bosszomboss', 2, 6.5]);
    fw.banner = '最终波来袭！'; fw.sub = '僵王博士驾驶巨型机甲压境：机械爪、激光与第四批尸潮倾巢而出！';
    b4MergeWave(fw, [
      ['pirate', 0, 0.06], ['jurassic', 4, 0.16], ['punk', 2, 0.27], ['excavator', 1, 0.38],
      ['robocone', 3, 0.48], ['impdragon', 0, 0.58], ['impdragon', 4, 0.66], ['chickenwrangler', 2, 0.74],
      ['rockpuncher', 1, 0.82], ['zombiebull', 3, 0.9], ['discotron', 0, 0.95], ['zomboni', 4, 0.98]
    ]);
  }
})();

/* 第四批主题提示（启动时弹出一次短讯，仅新玩家/测试可见，不影响旧流程） */
/* ==== BATCH4_PART4 ==== */
