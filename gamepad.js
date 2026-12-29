/* ============================================================================
 * 手柄支持（gamepad.js）—— 标准 Gamepad API 映射
 * 在 game.js / game4.js 之后加载，不改动既有输入逻辑：
 *   - 虚拟光标（左摇杆 / 十字键移动）直接复用鼠标点击处理 handleClick(x, y)
 *   - A 确认 / 点击 / 种植；B 或 Back 取消 / 返回（Esc 语义）
 *   - X 铲子；Y 循环战术技能槽（等同 Q / W / E / R）
 *   - LB / RB：选卡切换分类，战斗中切换植物卡槽
 *   - LT / RT：选卡界面快速上下滚动列表；战斗中切换植物卡槽
 *   - 右摇杆：选卡界面上下滚动列表
 *   - Start：菜单确认 / 选卡开战 / 战斗中暂停与继续
 * ========================================================================== */
(function () {
  'use strict';
  if (typeof window === 'undefined' || typeof navigator === 'undefined' || !navigator.getGamepads) return;

  // ---------- 注入光标与提示样式 ----------
  const style = document.createElement('style');
  style.id = 'padSupportStyle';
  style.textContent = `
    #padCursor { position: absolute; left: 0; top: 0; width: 34px; height: 34px; margin: -3px 0 0 -3px; pointer-events: none; z-index: 40; display: none; transform-origin: 50% 50%; filter: drop-shadow(0 2px 0 rgba(0,0,0,.45)); }
    #padCursor svg { display: block; width: 100%; height: 100%; }
    #padBadge { position: absolute; left: 50%; bottom: 10px; transform: translateX(-50%); padding: 6px 14px; border-radius: 999px; background: rgba(12, 29, 22, .92); color: #f8f1dd; border: 1.5px solid #f2b134; font: 600 12px/1.35 "Microsoft YaHei","PingFang SC","Noto Sans SC","SimHei",sans-serif; letter-spacing: .3px; white-space: nowrap; pointer-events: none; z-index: 45; opacity: 0; transition: opacity .25s ease; box-shadow: 0 4px 14px rgba(0,0,0,.35); max-width: 92%; overflow: hidden; text-overflow: ellipsis; }
    #padBadge.show { opacity: 1; }
  `;
  document.head.appendChild(style);

  const stageEl = document.getElementById('stage') || document.body;
  if (getComputedStyle(stageEl).position === 'static') stageEl.style.position = 'relative';

  const cursorEl = document.createElement('div');
  cursorEl.id = 'padCursor';
  cursorEl.innerHTML = '<svg viewBox="0 0 24 24" shape-rendering="crispEdges"><path d="M3 2h2v1h2v1h2v1h2v1h2v1h2v1h2v2h-1v2h-2v-3h-4v9h1v2H8v-2H6v-3h2v-6H6V6H4V4H3z" fill="#ffd97a" stroke="#1c2b22" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  stageEl.appendChild(cursorEl);

  const badgeEl = document.createElement('div');
  badgeEl.id = 'padBadge';
  badgeEl.textContent = '🎮 手柄已连接：左摇杆移动 · A 确认 · B 返回 · LB/RB 切卡/分类 · X 铲子 · Y 技能 · Start 暂停/确认';
  stageEl.appendChild(badgeEl);
  let badgeTimer = 0;
  function showBadge(text, ms) {
    if (text) badgeEl.textContent = text;
    badgeEl.classList.add('show');
    if (badgeTimer) clearTimeout(badgeTimer);
    badgeTimer = setTimeout(() => badgeEl.classList.remove('show'), ms || 2600);
  }

  // ---------- 状态与工具 ----------
  const pad = {
    active: false, connected: false, seen: false,
    cursor: { x: 400, y: 300 },
    visible: false,
    prev: [],
    lastMode: 'mouse',
    skillIdx: 0,
    t: 0,
    lastInputAt: 0
  };
  window.__padState = pad;
  function isPadMode() { return pad.visible; }
  function setVisible(v) {
    pad.visible = !!v;
    cursorEl.style.display = pad.visible ? 'block' : 'none';
    if (pad.visible) syncCursorDom();
  }
  function syncCursorDom() {
    const cr = (typeof canvas !== 'undefined' && canvas && canvas.getBoundingClientRect) ? canvas.getBoundingClientRect() : null;
    if (!cr) return;
    const sr = stageEl.getBoundingClientRect();
    const scale = cr.width / 800;
    const size = Math.max(20, Math.min(52, 36 * scale));
    cursorEl.style.width = size + 'px';
    cursorEl.style.height = size + 'px';
    cursorEl.style.left = (cr.left - sr.left + pad.cursor.x * scale - size * 0.14) + 'px';
    cursorEl.style.top = (cr.top - sr.top + pad.cursor.y * scale - size * 0.08) + 'px';
  }
  function setCursor(x, y) {
    pad.cursor.x = Math.max(4, Math.min(796, x));
    pad.cursor.y = Math.max(4, Math.min(596, y));
    if (typeof state !== 'undefined' && state && state.mouse) {
      state.mouse.x = pad.cursor.x; state.mouse.y = pad.cursor.y; state.mouse.inside = true;
    }
    syncCursorDom();
  }
  window.__padSetCursor = setCursor;
  function wake() {
    pad.lastInputAt = performance.now();
    if (pad.lastMode !== 'pad') { pad.lastMode = 'pad'; setVisible(true); }
    else if (!pad.visible) setVisible(true);
  }
  function rumble(p, ms) {
    try {
      if (p && p.vibrationActuator && typeof p.vibrationActuator.playEffect === 'function') {
        const r = p.vibrationActuator.playEffect('dual-rumble', { duration: ms || 45, strongMagnitude: 0.22, weakMagnitude: 0.12 });
        if (r && r.catch) r.catch(() => {});
      }
    } catch (e) { /* 忽略不支持震动的手柄 */ }
  }
  function sendKey(key, code) {
    try {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: key, code: code || key, bubbles: true, cancelable: true }));
    } catch (e) { /* 忽略旧浏览器 */ }
    wake();
  }
  function clickAt(x, y, p) {
    if (typeof state === 'undefined' || !state) return;
    if (state.mouse) { state.mouse.x = x; state.mouse.y = y; state.mouse.inside = true; }
    try { if (typeof AudioSys !== 'undefined' && AudioSys && AudioSys.init) AudioSys.init(); } catch (e) {}
    if (typeof handleClick === 'function') handleClick(x, y);
    wake();
    rumble(p, 35);
  }
  function clickRectCenter(r, p) {
    if (!r) return;
    setCursor(r.x + r.w / 2, r.y + r.h / 2);
    clickAt(pad.cursor.x, pad.cursor.y, p);
  }
  function cycleCard(g, dir) {
    if (!g || !g.cards || !g.cards.length) return;
    const n = g.cards.length;
    let cur = typeof g.selSlot === 'number' ? g.selSlot : -1;
    let next;
    if (cur < 0) next = dir > 0 ? 0 : n - 1;
    else next = (cur + dir + n) % n;
    if (typeof selectSlotByKey === 'function') selectSlotByKey(g, next);
    if (typeof SFX !== 'undefined' && SFX && SFX.select) SFX.select();
    wake();
  }
  function switchTab(dir) {
    if (typeof state === 'undefined' || !state || !Array.isArray(PLANT_TABS)) return;
    const n = PLANT_TABS.length;
    if (!n) return;
    const cur = state.selectTab || 0;
    const target = selectTabRect((cur + dir + n) % n);
    if (target) clickRectCenter(target, null);
  }

  // ---------- 按键处理 ----------
  function pressButton(p, idx, dt) {
    const scr = state.screen;
    const g = state.game;
    if (idx === 0) { // A 确认 / 点击
      if (!pad.visible) { setCursor(state.mouse && state.mouse.inside ? state.mouse.x : 400, state.mouse && state.mouse.inside ? state.mouse.y : 300); wake(); }
      wake();
      clickAt(pad.cursor.x, pad.cursor.y, p);
    } else if (idx === 1 || idx === 8) { // B / Back：取消 / 返回
      wake();
      sendKey('Escape', 'Escape');
      rumble(p, 30);
    } else if (idx === 9) { // Start：确认 / 暂停
      wake();
      if (scr === 'playing' && g) { if (typeof togglePause === 'function') togglePause(); }
      else if (scr === 'menu' && typeof menuPrimaryAction === 'function') { menuPrimaryAction(); }
      else if (scr === 'select' && typeof tryStartFromSelect === 'function') { tryStartFromSelect(); }
      else if (scr === 'levels' || scr === 'howto' || scr === 'settings') sendKey('Enter', 'Enter');
      rumble(p, 30);
    } else if (idx === 2) { // X：铲子
      if (scr === 'playing' && g && !g.paused) { sendKey('s', 'KeyS'); rumble(p, 30); }
    } else if (idx === 3) { // Y：循环并发动战术技能
      if (scr === 'playing' && g && !g.paused && Array.isArray(g.skills)) {
        const usable = [];
        for (let i = 0; i < g.skills.length; i++) if (g.skills[i] && g.skills[i].id) usable.push(i);
        if (usable.length) {
          let pick = usable.find((i) => i >= pad.skillIdx);
          if (pick === undefined) pick = usable[0];
          if (typeof activateSkillSlot === 'function') activateSkillSlot(g, pick);
          pad.skillIdx = (pick + 1) % 4;
          wake(); rumble(p, 35);
        }
      }
    } else if (idx === 4 || idx === 5) { // LB / RB：切换分类或卡槽
      const dir = idx === 5 ? 1 : -1;
      if (scr === 'select') switchTab(dir);
      else if (scr === 'playing' && g && !g.paused) cycleCard(g, dir);
    } else if (idx === 6 || idx === 7) { // LT / RT：选卡滚动；战斗切卡
      if (scr === 'select' && typeof selectScrollBy === 'function') selectScrollBy((idx === 7 ? 1 : -1) * 148, false);
      else if (scr === 'playing' && g && !g.paused) cycleCard(g, idx === 7 ? 1 : -1);
    }
  }

  // ---------- 每帧轮询 ----------
  function readPads() {
    try {
      const list = navigator.getGamepads ? navigator.getGamepads() : [];
      if (!list) return null;
      for (let i = 0; i < list.length; i++) if (list[i] && list[i].connected !== false) return list[i];
    } catch (e) { /* 忽略读取异常 */ }
    return null;
  }

  function poll(now) {
    requestAnimationFrame(poll);
    const pads = readPads();
    if (!pads) {
      if (pad.connected) { pad.connected = false; if (isPadMode()) setVisible(false); }
      pad.prev = [];
      return;
    }
    if (!pad.seen) { pad.seen = true; pad.connected = true; showBadge(); }
    pad.connected = true;
    const dt = pad.t ? Math.min(0.05, Math.max(0.001, (now - pad.t) / 1000)) : 0.016;
    pad.t = now;
    const btns = pads.buttons || [];
    const axes = pads.axes || [];
    const val = (i) => (btns[i] ? (typeof btns[i] === 'object' ? (btns[i].value || 0) : (btns[i] ? 1 : 0)) : 0);

    // 移动虚拟光标：左摇杆 + 十字键
    let mx = 0, my = 0;
    const ax = Math.abs(axes[0] || 0) > 0.22 ? axes[0] : 0;
    const ay = Math.abs(axes[1] || 0) > 0.22 ? axes[1] : 0;
    if (ax || ay) { mx += ax; my += ay; }
    if (val(14) > 0.5) mx -= 1;
    if (val(15) > 0.5) mx += 1;
    if (val(12) > 0.5) my -= 1;
    if (val(13) > 0.5) my += 1;
    const len = Math.hypot(mx, my);
    if (len > 0.01) {
      if (!pad.visible) { wake(); }
      if (len > 1) { mx /= len; my /= len; }
      const speed = 520;
      setCursor(pad.cursor.x + mx * speed * dt, pad.cursor.y + my * speed * dt);
      wake();
    }

    // 右摇杆：选卡列表上下滚动 / 战斗中不占用
    const rsx = axes[2] || 0, rsy = axes[3] || 0;
    if (state && state.screen === 'select' && Math.abs(rsy) > 0.22 && typeof selectScrollBy === 'function') {
      selectScrollBy(rsy * 520 * dt, false);
      wake();
    }
    // LT / RT 长按在选卡界面连续滚动
    if (state && state.screen === 'select' && typeof selectScrollBy === 'function') {
      const lt = val(6) > 0.5 ? -1 : 0, rt = val(7) > 0.5 ? 1 : 0;
      if (lt || rt) { selectScrollBy((lt + rt) * 620 * dt, false); wake(); }
    }

    // 按键边缘触发
    const count = Math.max(btns.length || 0, pad.prev.length || 0, 18);
    for (let i = 0; i < count; i++) {
      const down = val(i) > 0.5;
      const was = !!pad.prev[i];
      if (down && !was) {
        // LT / RT 的连续滚动已在上方处理，按下瞬间不重复触发战斗切卡以外的动作
        if (!(state && state.screen === 'select' && (i === 6 || i === 7))) pressButton(pads, i, dt);
      }
      pad.prev[i] = down;
    }
    if (pad.visible) syncCursorDom();
  }

  window.addEventListener('gamepadconnected', (e) => {
    if (!pad.seen) { pad.seen = true; showBadge(); }
    pad.connected = true;
    try { if (e.gamepad && e.gamepad.id) showBadge('🎮 手柄已连接：' + String(e.gamepad.id).slice(0, 42) + ' · A 确认 / B 返回 / Start 暂停'); } catch (err) {}
  });
  window.addEventListener('gamepaddisconnected', () => {
    const p = readPads();
    if (!p) { pad.connected = false; pad.prev = []; if (isPadMode()) setVisible(false); }
  });
  // 一旦使用鼠标 / 触摸，隐藏手柄光标，避免遮挡
  window.addEventListener('pointerdown', () => {
    pad.lastMode = 'mouse';
    pad.prev = [];
    if (pad.visible) setVisible(false);
  }, true);
  window.addEventListener('pointermove', (e) => {
    if (pad.visible && (e.movementX || e.movementY) && e.pointerType === 'mouse') {
      pad.lastMode = 'mouse';
      setVisible(false);
    }
  }, true);

  requestAnimationFrame(poll);
})();
