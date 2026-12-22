// ===== SHARED COMBAT RESOLVER (R17b) =====
// Pure simulation: callers supply rng, no STATE/DOM/time/Math.random in here.
const COMBAT_MAX_ROUNDS = 60;
// remake-design: expedition boss attack = factor * stage.hp + 80 * match.
const EXPEDITION_BOSS_ATK_HP_FACTOR = 0.0225;

function combatDamage(atk, rng) {
  const roll = typeof rng === "function" ? rng() : Math.random();
  const r = Math.min(1, Math.max(0, Number.isFinite(roll) ? roll : 0));
  return Math.max(1, Math.round(atk * (0.9 + 0.2 * r)));
}

function combatUnitId(unit) {
  return unit && unit.id !== undefined && unit.id !== null ? unit.id : unit?.name;
}

function livingCombatUnits(units) {
  return units.filter(unit => unit.hp > 0);
}

function pickCombatTarget(units, rng) {
  const living = livingCombatUnits(units);
  if (!living.length) return null;
  const raw = rng();
  const roll = Math.min(1, Math.max(0, Number.isFinite(raw) ? raw : 0));
  return living[Math.min(living.length - 1, Math.floor(roll * living.length))];
}

function resolveBattle({ allies, enemies, rng, maxRounds = COMBAT_MAX_ROUNDS } = {}) {
  const random = typeof rng === "function" ? rng : () => 0.5;
  const allyUnits = (allies || []).map(unit => ({ ref: unit, id: combatUnitId(unit), name: unit?.name, hp: Math.max(0, Number(unit?.hp) || 0), atk: Math.max(0, Number(unit?.atk) || 0) }));
  const enemyUnits = (enemies || []).map(unit => ({ ref: unit, id: combatUnitId(unit), name: unit?.name, hp: Math.max(0, Number(unit?.hp) || 0), atk: Math.max(0, Number(unit?.atk) || 0) }));
  const turns = [];
  let round = 0;
  let won = livingCombatUnits(enemyUnits).length === 0;

  const attack = (attacker, targets, side) => {
    const target = pickCombatTarget(targets, random);
    if (!target) return false;
    const damage = combatDamage(attacker.atk, random);
    target.hp = Math.max(0, target.hp - damage);
    turns.push({
      round, side, attacker: attacker.id, target: target.id,
      attackerName: attacker.name, targetName: target.name,
      damage, hp: target.hp, targetHp: target.hp
    });
    return true;
  };

  if (!won && livingCombatUnits(allyUnits).length) {
    for (round = 1; round <= maxRounds; round++) {
      for (const ally of allyUnits) {
        if (ally.hp > 0 && livingCombatUnits(enemyUnits).length) attack(ally, enemyUnits, "ally");
      }
      if (!livingCombatUnits(enemyUnits).length) { won = true; break; }
      for (const enemy of enemyUnits) {
        if (enemy.hp > 0 && livingCombatUnits(allyUnits).length) attack(enemy, allyUnits, "enemy");
      }
      if (!livingCombatUnits(allyUnits).length) { won = false; break; }
    }
    if (round > maxRounds) round = maxRounds;
  }

  return { won: !!won, rounds: round, turns };
}

function simulateExpeditionBattle(teamSnapshot, stage, match, rng) {
  const team = (teamSnapshot || []).map(unit => ({
    id: unit.id,
    name: unit.name,
    hp: Math.max(0, Number(unit.hp) || 0),
    atk: Math.max(0, Number(unit.atk) || 0)
  }));
  const maxHp = team.reduce((sum, unit) => sum + unit.hp, 0);
  const bossMax = Math.round(stage.hp * (0.85 + match * 0.12));
  const boss = {
    id: "expedition_boss",
    name: stage.boss || "Boss",
    hp: bossMax,
    atk: EXPEDITION_BOSS_ATK_HP_FACTOR * stage.hp + 80 * match
  };
  const result = resolveBattle({ allies: team, enemies: [boss], rng, maxRounds: COMBAT_MAX_ROUNDS });
  return { won: result.won, rounds: result.rounds, turns: result.turns, bossMax, maxHp };
}