// ===== ARENA BATTLE =====
function arenaAttemptsLeft(){syncDaily();return Math.max(0,3-(STATE.daily.arenaAttempts||0));}
function startArenaBattle() {
  if (STATE.map!=="arena"||STATE.battle.active||STATE.forestBoss.active||STATE.visitingFriend||!canEnterMap("arena")) return false;
  syncDaily();
  if(STATE.daily.arenaAttempts>=3){showToast("Đã hết 3 lượt đấu hôm nay.");updateHUD();return false;}
  STATE.daily.arenaAttempts++;
  SFX.click(); STATE.battle.active = true; STATE.battle.timer = 0; STATE.battle.turn = 0;
  STATE.battle.allies.forEach(a => { a.maxHp = warriorCombatStats(a).hp; a.hp=a.maxHp; a.lunge = 0; });
  STATE.battle.enemies.forEach(e => { e.hp = e.maxHp; e.lunge = 0; });
  const btn = document.getElementById("btn-start-battle");
  if(btn){btn.disabled = true; btn.textContent = "Đang giao chiến...";}
  writeProgress();updateHUD();showToast("Đội Chiến Binh Rau Củ xuất trận!");
  return true;
}

function updateBattle(dt) {
  const b = STATE.battle; if (!b.active) return;
  b.timer += dt;
  b.allies.forEach(a => { if (a.lunge > 0) a.lunge = Math.max(0, a.lunge - dt * 4); });
  b.enemies.forEach(e => { if (e.lunge > 0) e.lunge = Math.max(0, e.lunge - dt * 4); });
  if (b.timer >= 0.72) {
    b.timer = 0;
    const aliveA = b.allies.filter(a => a.hp > 0), aliveE = b.enemies.filter(e => e.hp > 0);
    if (!aliveA.length || !aliveE.length) {
      b.active = false;
      const btn = document.getElementById("btn-start-battle");
      if (btn) { btn.disabled = false; btn.textContent = "Khiêu Chiến Ngay"; }
      if (!aliveE.length) {
        STATE.arenaScore += 12; STATE.gold += 6000; STATE.clover += 10; STATE.stats.arenaWins++;
        STATE.inventory.item_vial_orange = (STATE.inventory.item_vial_orange || 0) + 1;
        SFX.levelUp(); showToast("CHIẾN THẮNG! +12 Điểm Chiến Binh, +6.000 Vàng và +1 Viên Ngọc Cam!"); gainExp(650);
      } else showToast("Đội bạn đã cố gắng hết sức! Hãy thử khiêu chiến lại.");
      updateHUD();writeProgress(); return;
    }
    const atkL = b.turn % 2 === 0 ? aliveA : aliveE, defL = b.turn % 2 === 0 ? aliveE : aliveA;
    const attacker = atkL[Math.floor(Math.random() * atkL.length)], target = defL[Math.floor(Math.random() * defL.length)];
    const dmg = Math.max(10, (b.turn%2===0?warriorCombatStats(attacker).atk:attacker.atk) + (b.turn % 2 === 0 ? 0 : -6) + Math.floor(Math.random() * 12));
    target.hp = Math.max(0, target.hp - dmg); attacker.lunge = 1;
    SFX.hit(); addBurst(target.x, target.y - 16);
    addFloatText(target.x, target.y - 44, `-${dmg}`, b.turn % 2 === 0 ? "#ff5959" : "#ff944d");
    b.turn++;
  }
}

