/**
 * game.js
 * 功能：
 *  1. 頁面載入時，隨機放置 5 個非蜜蜂精靈（防重疊）
 *  2. 方向鍵（鍵盤 / 畫面按鈕）控制蜜蜂移動，每次 5px
 *  3. 蜜蜂左右移動時水平翻轉；上下移動不翻轉
 *  4. 蜜蜂不可超出場景範圍（下方不進入方向鍵區域）
 */

window.addEventListener('DOMContentLoaded', () => {

  /* ═══════════════════════════════════════════
     場景尺寸
  ═══════════════════════════════════════════ */
  const scene    = document.getElementById('game-scene');
  const sceneW   = scene.offsetWidth;
  const sceneH   = scene.offsetHeight;

  /* ═══════════════════════════════════════════
     蜜蜂初始化
  ═══════════════════════════════════════════ */
  const bee  = document.getElementById('bee');
  const BEE_W = 90;   // 配合 CSS width: 90px
  const BEE_H = 80;   // 蜜蜂圖片約正方形，取略小值避免與底部貼太近
  let beeSpeed = 10;  // 每次移動速度（可能變化）
  let hasTouchedBerry = false; // 是否碰過草莓
  let hasTouchedScallion = false; // 是否碰過蔥
  let hasTouchedPinkFlower = false; // 是否碰過粉紅花
  let hasTouchedRedFlower = false;  // 是否碰過紅花
  let pollinationSuccess = false;   // 授粉是否成功

  // 音效初始化
  const sounds = {
    move: new Audio('click.mp3'),
    error: new Audio('errorse.mp3'),
    right: new Audio('rightse.mp3'),
    win: new Audio('winse.mp3')
  };

  function playSound(name) {
    if (sounds[name]) {
      sounds[name].currentTime = 0;
      sounds[name].play().catch(e => console.warn('Audio play prevented:', e));
    }
  }

  // 初始位置：最左邊（3%），垂直置中
  let beeX = Math.round(sceneW * 0.03);
  let beeY = Math.round(sceneH * 0.5 - BEE_H / 2);
  let facingRight = true; // 初始面向右

  // 套用初始位置與方向
  applyBeeTransform();

  /* ─ 移動邊界 ─
     上：0  下：sceneH - BEE_H（場景底部，不進入方向鍵）
     左：0  右：sceneW - BEE_W                              */
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  /** 套用 beeX / beeY / facingRight 到 DOM */
  function applyBeeTransform() {
    bee.style.left      = beeX + 'px';
    bee.style.top       = beeY + 'px';
    bee.style.transform = facingRight ? 'scaleX(1)' : 'scaleX(-1)';
  }

  /**
   * 移動蜜蜂
   * @param {number} dirX  水平方向（1 = 右，-1 = 左，0 = 無）
   * @param {number} dirY  垂直方向（1 = 下，-1 = 上，0 = 無）
   */
  function moveBee(dirX, dirY) {
    playSound('move');
    const dx = dirX * beeSpeed;
    const dy = dirY * beeSpeed;
    
    beeX = clamp(beeX + dx, 0, sceneW - BEE_W);
    beeY = clamp(beeY + dy, 0, sceneH - BEE_H);

    // 左右移動才更新面向
    if (dx > 0) facingRight = true;
    if (dx < 0) facingRight = false;

    applyBeeTransform();
    checkCollisions();
  }

  function markFlower(flowerEl) {
    const okImg = document.createElement('img');
    okImg.src = 'ok.png';
    okImg.style.position = 'absolute';
    // 取元素寬高或預設值
    const fw = parseFloat(flowerEl.style.width) || flowerEl.offsetWidth || 100;
    const fh = parseFloat(flowerEl.style.height) || flowerEl.offsetHeight || 100;
    okImg.style.width = '40px';
    // 計算置中位置 (扣除 okImg 寬度的一半 20px)
    okImg.style.left = (parseFloat(flowerEl.style.left) + fw / 2 - 20) + 'px';
    okImg.style.top = (parseFloat(flowerEl.style.top) + fh / 2 - 20) + 'px';
    okImg.style.zIndex = '50';
    document.getElementById('game-scene').appendChild(okImg);
  }

  function checkPollination() {
    if (hasTouchedPinkFlower && hasTouchedRedFlower && !pollinationSuccess) {
      pollinationSuccess = true;
      playSound('win');
      const msg = document.createElement('div');
      msg.textContent = '授粉成功';
      msg.style.position = 'absolute';
      msg.style.left = '50%';
      msg.style.top = '50%';
      msg.style.transform = 'translate(-50%, -50%)';
      msg.style.fontSize = '48px';
      msg.style.fontWeight = 'bold';
      msg.style.color = '#ffeb3b';
      msg.style.textShadow = '2px 2px 8px rgba(0,0,0,0.8), 0 0 20px rgba(255, 235, 59, 0.5)';
      msg.style.zIndex = '200';
      msg.style.pointerEvents = 'none'; // 不要阻擋點擊
      document.getElementById('game-scene').appendChild(msg);
    }
  }

  function checkCollisions() {
    // 檢查草莓碰撞
    if (!hasTouchedBerry) {
      const berry = document.getElementById('berry');
      if (berry) {
        const berryX = parseFloat(berry.style.left);
        const berryY = parseFloat(berry.style.top);
        const BERRY_W = 75; // 依 SPRITES 設定
        const BERRY_H = 75;
        const padding = 15;
        
        if (
          beeX < berryX + BERRY_W - padding &&
          beeX + BEE_W > berryX + padding &&
          beeY < berryY + BERRY_H - padding &&
          beeY + BEE_H > berryY + padding
        ) {
          hasTouchedBerry = true;
          beeSpeed += 10;
          console.log('碰到草莓，速度增加！目前速度:', beeSpeed);
          // 視覺回饋
          berry.style.transition = 'transform 0.3s, filter 0.3s';
          berry.style.transform = 'scale(1.2)';
          berry.style.filter = 'brightness(1.5)';
          setTimeout(() => {
            berry.style.transform = 'scale(1)';
            berry.style.filter = 'brightness(1)';
          }, 300);
        }
      }
    }

    // 檢查蔥碰撞
    if (!hasTouchedScallion) {
      const scallion = document.getElementById('scallion');
      if (scallion) {
        const scallionX = parseFloat(scallion.style.left);
        const scallionY = parseFloat(scallion.style.top);
        const SCALLION_W = 70; // 依 SPRITES 設定
        const SCALLION_H = 90;
        const padding = 15;
        
        if (
          beeX < scallionX + SCALLION_W - padding &&
          beeX + BEE_W > scallionX + padding &&
          beeY < scallionY + SCALLION_H - padding &&
          beeY + BEE_H > scallionY + padding
        ) {
          hasTouchedScallion = true;
          beeSpeed -= 5;
          console.log('碰到蔥，速度減少！目前速度:', beeSpeed);
          // 視覺回饋
          scallion.style.transition = 'transform 0.3s, filter 0.3s';
          scallion.style.transform = 'scale(0.8)';
          scallion.style.filter = 'grayscale(0.5)';
          setTimeout(() => {
            scallion.style.transform = 'scale(1)';
            scallion.style.filter = 'grayscale(0)';
          }, 300);
        }
      }
    }

    // 檢查蜻蜓碰撞
    const dragonfly = document.getElementById('dragonfly');
    if (dragonfly) {
      const dragonflyX = parseFloat(dragonfly.style.left);
      const dragonflyY = parseFloat(dragonfly.style.top);
      const DRAGONFLY_W = 80; // 依 SPRITES 設定
      const DRAGONFLY_H = 80;
      const padding = 15;
      
      if (
        beeX < dragonflyX + DRAGONFLY_W - padding &&
        beeX + BEE_W > dragonflyX + padding &&
        beeY < dragonflyY + DRAGONFLY_H - padding &&
        beeY + BEE_H > dragonflyY + padding
      ) {
        playSound('error');
        console.log('碰到蜻蜓，回到原點！');
        beeX = Math.round(sceneW * 0.03);
        beeY = Math.round(sceneH * 0.5 - BEE_H / 2);
        facingRight = true;
        applyBeeTransform();
        
        // 視覺回饋
        dragonfly.style.transition = 'transform 0.3s';
        dragonfly.style.transform = 'scale(1.3)';
        setTimeout(() => {
          dragonfly.style.transform = 'scale(1)';
        }, 300);
      }
    }

    // 檢查粉紅花碰撞
    if (!hasTouchedPinkFlower) {
      const pinkFlower = document.getElementById('flower-pink');
      if (pinkFlower) {
        const pinkX = parseFloat(pinkFlower.style.left);
        const pinkY = parseFloat(pinkFlower.style.top);
        const PINK_W = 95; 
        const PINK_H = 95;
        const padding = 15;
        
        if (
          beeX < pinkX + PINK_W - padding &&
          beeX + BEE_W > pinkX + padding &&
          beeY < pinkY + PINK_H - padding &&
          beeY + BEE_H > pinkY + padding
        ) {
          playSound('right');
          hasTouchedPinkFlower = true;
          markFlower(pinkFlower);
          checkPollination();
        }
      }
    }

    // 檢查紅花碰撞
    if (!hasTouchedRedFlower) {
      const redFlower = document.getElementById('flower-red');
      if (redFlower) {
        const redX = parseFloat(redFlower.style.left);
        const redY = parseFloat(redFlower.style.top);
        const RED_W = 100; 
        const RED_H = 100;
        const padding = 15;
        
        if (
          beeX < redX + RED_W - padding &&
          beeX + BEE_W > redX + padding &&
          beeY < redY + RED_H - padding &&
          beeY + BEE_H > redY + padding
        ) {
          playSound('right');
          hasTouchedRedFlower = true;
          markFlower(redFlower);
          checkPollination();
        }
      }
    }
  }

  /* ═══════════════════════════════════════════
     鍵盤控制（支援長按連續移動）
  ═══════════════════════════════════════════ */
  document.addEventListener('keydown', (e) => {
    switch (e.key) {
      case 'ArrowUp':    moveBee( 0, -1); e.preventDefault(); break;
      case 'ArrowDown':  moveBee( 0,  1); e.preventDefault(); break;
      case 'ArrowLeft':  moveBee(-1,  0); e.preventDefault(); break;
      case 'ArrowRight': moveBee( 1,  0); e.preventDefault(); break;
    }
  });

  /* ═══════════════════════════════════════════
     畫面按鈕控制（點擊 + 長按）
  ═══════════════════════════════════════════ */
  const btnMap = [
    { id: 'btn-up',    dirX:  0, dirY: -1 },
    { id: 'btn-down',  dirX:  0, dirY:  1 },
    { id: 'btn-left',  dirX: -1, dirY:  0 },
    { id: 'btn-right', dirX:  1, dirY:  0 },
  ];

  btnMap.forEach(({ id, dirX, dirY }) => {
    const btn = document.getElementById(id);
    if (!btn) return;

    let pressTimer = null;

    // 點擊：移動一格
    btn.addEventListener('click', () => moveBee(dirX, dirY));

    // 長按：持續移動（100ms 間隔）
    btn.addEventListener('pointerdown', () => {
      pressTimer = setInterval(() => moveBee(dirX, dirY), 100);
    });
    const stopPress = () => { clearInterval(pressTimer); pressTimer = null; };
    btn.addEventListener('pointerup',     stopPress);
    btn.addEventListener('pointercancel', stopPress);
    btn.addEventListener('pointerleave',  stopPress);
  });

  /* ═══════════════════════════════════════════
     隨機放置其他精靈（防重疊）
  ═══════════════════════════════════════════ */
  const SPRITES = [
    { id: 'flower-pink', w: 95,  h: 95  },
    { id: 'flower-red',  w: 100, h: 100 },
    { id: 'dragonfly',   w: 80,  h: 80  },
    { id: 'berry',       w: 75,  h: 75  },
    { id: 'scallion',    w: 70,  h: 90  },
  ];

  const BEE_SAFE_LEFT  = Math.round(sceneW * 0.15); // 左側保留給蜜蜂
  const SPRITE_PADDING = 25;                          // 精靈間安全間距
  const MIN_FLOWER_DIST = Math.round(sceneW * 0.30); // 兩花最小中心距離
  const MAX_ATTEMPTS   = 1000;

  function randomPos(spriteW, spriteH) {
    const x = BEE_SAFE_LEFT + Math.random() * (sceneW - 20 - BEE_SAFE_LEFT - spriteW);
    const y = 10 + Math.random() * (sceneH - 20 - 10 - spriteH);
    return { x, y };
  }

  function overlaps(pos1, s1, pos2, s2) {
    const p = SPRITE_PADDING;
    return !(
      pos1.x + s1.w + p <= pos2.x ||
      pos2.x + s2.w + p <= pos1.x ||
      pos1.y + s1.h + p <= pos2.y ||
      pos2.y + s2.h + p <= pos1.y
    );
  }

  function centerDist(pos1, s1, pos2, s2) {
    return Math.hypot(
      (pos1.x + s1.w / 2) - (pos2.x + s2.w / 2),
      (pos1.y + s1.h / 2) - (pos2.y + s2.h / 2)
    );
  }

  const placed = [];

  for (const sprite of SPRITES) {
    let pos = null;

    for (let i = 0; i < MAX_ATTEMPTS; i++) {
      const candidate = randomPos(sprite.w, sprite.h);

      if (placed.some(p => overlaps(candidate, sprite, p.pos, p.size))) continue;

      if (sprite.id === 'flower-red') {
        const pink = placed.find(p => p.id === 'flower-pink');
        if (pink && centerDist(candidate, sprite, pink.pos, pink.size) < MIN_FLOWER_DIST) continue;
      }

      pos = candidate;
      break;
    }

    if (!pos) {
      console.warn(`[BeeGame] 無法為 ${sprite.id} 找到無重疊位置`);
      pos = { x: sceneW / 2, y: sceneH / 2 };
    }

    const el = document.getElementById(sprite.id);
    if (el) {
      el.style.left = Math.round(pos.x) + 'px';
      el.style.top  = Math.round(pos.y) + 'px';
    }
    placed.push({ id: sprite.id, pos, size: { w: sprite.w, h: sprite.h } });
  }

  console.log(`[BeeGame] 場景 ${sceneW}×${sceneH}px，精靈隨機放置完成`);
});
