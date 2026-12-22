// ===== ARENA BATTLE =====
const ARENA_TURN_SECONDS = 0.72;
const ARENA_WIN_TOAST = "CHIẾN THẮNG! +12 Điểm Chiến Binh, +6.000 Vàng và +1 Viên Ngọc Cam!";
const ARENA_LOSE_TOAST = "Đội bạn đã cố gắng hết sức! Hãy thử khiêu chiến lại.";

function arenaAttemptsLeft(){syncDaily();return Math.max(0,3-(STATE.daily.arenaAttempts||0));}

function findArenaUnit(units, id, name) {
  return units.find(unit => unit.id === id) || units.find(unit => unit.name === name) || null;
}

function applyArenaWinReward() {
  STATE.arenaScore += 12;
  STATE.gold += 6000;
  STATE.clover += 10;
  STATE.stats.arenaWins++;
  STATE.inventory.item_vial_orange = (STATE.inventory.item_vial_orange || 0) + 1;
  gainExp(650);
}

function resetArenaButton() {
  const btn = document.getElementById("btn-start-battle");
  if (btn) { btn.disabled = false; btn.textContent = "Khiêu Chiến Ngay"; }
}

function startArenaBattle() {
  if (STATE.map!=="arena"||STATE.battle.active||STATE.forestBoss.active||STATE.visitingFriend||!canEnterMap("arena")) return false;
  syncDaily();
  if(STATE.daily.arenaAttempts>=3){showToast("Đã hết 3 lượt đấu hôm nay.");updateHUD();return false;}
  STATE.daily.arenaAttempts++;
  SFX.click();

  const b = STATE.battle;
  b.allies.forEach(a => { const stats = warriorCombatStats(a); a.maxHp = stats.hp; a.hp = a.maxHp; a.lunge = 0; });
  b.enemies.forEach(e => { e.hp = e.maxHp; e.lunge = 0; });
  const allies = b.allies.map(a => ({ id: a.id, name: a.name, hp: a.maxHp, atk: warriorCombatStats(a).atk }));
  const enemies = b.enemies.map(e => ({ id: e.id, name: e.name, hp: e.maxHp, atk: e.atk }));
  const result = resolveBattle({ allies, enemies, rng: Math.random });

  b.active = true;
  b.timer = 0;
  b.turn = 0;
  b.result = result;
  b.rewardApplied = true;
  if (result.won) applyArenaWinReward();

  const btn = document.getElementById("btn-start-battle");
  if(btn){btn.disabled = true; btn.textContent = "Đang giao chiến...";}
  // One write stores the consumed attempt and the already-applied reward together.
  writeProgress();
  updateHUD();
  showToast("Đội Chiến Binh Rau Củ xuất trận!");
  return true;
}

function finishArenaPlayback() {
  const b = STATE.battle;
  const result = b.result;
  b.active = false;
  b.timer = 0;
  resetArenaButton();
  if (result && result.won) {
    SFX.levelUp();
    showToast(ARENA_WIN_TOAST);
  } else {
    showToast(ARENA_LOSE_TOAST);
  }
  updateHUD();
  writeProgress();
}

function endArenaWithoutResult() {
  const b = STATE.battle;
  b.allies.forEach(a => { a.hp = a.maxHp; a.lunge = 0; });
  b.enemies.forEach(e => { e.hp = e.maxHp; e.lunge = 0; });
  b.active = false;
  b.timer = 0;
  b.turn = 0;
  resetArenaButton();
  updateHUD();
  writeProgress();
}

function updateBattle(dt) {
  const b = STATE.battle;
  if (!b.active) return;
  b.timer += dt;
  b.allies.forEach(a => { if (a.lunge > 0) a.lunge = Math.max(0, a.lunge - dt * 4); });
  b.enemies.forEach(e => { if (e.lunge > 0) e.lunge = Math.max(0, e.lunge - dt * 4); });
  if (b.timer < ARENA_TURN_SECONDS) return;
  b.timer = 0;

  // Saves from the old real-time arena have no recorded result: end safely.
  if (!b.result || !Array.isArray(b.result.turns)) { endArenaWithoutResult(); return; }
  const move = b.result.turns[b.turn];
  if (!move) { finishArenaPlayback(); return; }

  const allyTurn = move.side === "ally";
  const attackers = allyTurn ? b.allies : b.enemies;
  const targets = allyTurn ? b.enemies : b.allies;
  const attacker = findArenaUnit(attackers, move.attacker, move.attackerName);
  const target = findArenaUnit(targets, move.target, move.targetName);
  const hpLeft = Number.isFinite(move.targetHp) ? move.targetHp : move.hp;
  if (target && Number.isFinite(hpLeft)) target.hp = Math.max(0, hpLeft);
  if (attacker) attacker.lunge = 1;
  if (target) {
    SFX.hit();
    addBurst(target.x, target.y - 16);
    addFloatText(target.x, target.y - 44, `-${move.damage}`, allyTurn ? "#ff5959" : "#ff944d");
  }
  b.turn++;
  // Persist playback position so a reload resumes this battle without re-rolling.
  writeProgress();
  if (b.turn >= b.result.turns.length) finishArenaPlayback();
}