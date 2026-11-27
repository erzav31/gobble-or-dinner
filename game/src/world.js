// Gobble or Dinner — the world: the turkey, the farmer's hunt, the dog, the oven,
// the falling carving knives, the corn, the six missions, the shop economy and the bosses.
// One World holds the whole run; render.js only draws what this file computes.
import { FIELD, MISSIONS, PLAYER, FARMER, PRICES, STAGES, START_LIVES, UPGRADES } from './config.js';
import { mulberry32 } from './random.js';

export const EVENT_OVER = 1;
export const EVENT_STAGE_CLEAR = 2;
export const EVENT_MISSION = 4;
export const KIND_CORN = 'corn';
export const KIND_KNIFE = 'knife';
export const KIND_HEN = 'hen';
export const KIND_GRAVY = 'gravy';
export const KIND_HEART = 'heart';
export const KIND_COIN = 'coin';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_SHOP = 'shop';
export const SCREEN_OVER = 'over';
export const SCREEN_WIN = 'win';

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export class World {
  constructor(seed = 7) {
    this.seed = seed;
    this.random = mulberry32(seed);
    this.sounds = null;
    this.reset();
  }

  reset() {
    this.random = mulberry32(this.seed);
    this.stageIndex = 0;
    this.stage = STAGES[0];
    this.screen = SCREEN_TITLE;
    this.time = 0;
    this.score = 0;
    this.coins = 0;
    this.distanceRun = 0;
    this.lives = START_LIVES;
    this.combo = 0;
    this.comboTimer = 0;
    this.knivesDodged = 0;
    this.outrunSeconds = 0;
    this.bestScore = 0;
    this.missionsDone = new Set();
    this.missionProgress = { corn: 0, hens: 0, gravy: 0, knives: 0, outrun: 0, smokehouse: 0 };
    this.upgradesOwned = new Set();
    this.shopIndex = 0;
    this.message = '';
    this.messageTimer = 0;
    this.bossPhase = 1;
    this.bossHp = 3;
    this.knifeTimer = 0;
    this.ovenTimer = 0;
    this.spawnTimer = 0;
    this.shake = 0;
    this.flashRed = 0;
    this.player = this.freshPlayer();
    this.farmer = this.freshFarmer();
    this.dog = null;
    this.items = [];
    this.haystacks = [];
    this.ovenZones = [];
    this.decoy = null;
    this.buildStage();
  }

  freshPlayer() {
    return {
      x: 90, y: FIELD.height - 110, radius: PLAYER.radius, speed: PLAYER.speed,
      stamina: PLAYER.staminaMax, dashTimer: 0, dashCooldown: 0, dashes: 1,
      hidden: false, hideTimer: 0, invulnerable: 0, facing: 1, moving: false,
      freeHitUsed: false, knifePeckUsed: false,
    };
  }

  freshFarmer() {
    return {
      x: FIELD.width - 160, y: 140, radius: FARMER.radius,
      state: 'patrol', stateTimer: 0, patrolTarget: { x: 640, y: 200 },
      lastSeen: null, memory: 0, speed: FARMER.patrolSpeed, cornering: false,
      taunt: '', tauntTimer: 0,
    };
  }

  speedMultiplier() {
    let m = 1;
    if (this.upgradesOwned.has('swift-feet')) m *= 1.12;
    if (this.upgradesOwned.has('long-legs')) m *= 1.12;
    if (this.upgradesOwned.has('turkey-turbo')) m *= 1.15;
    return m;
  }

  buildStage() {
    const r = this.random;
    this.items = [];
    this.haystacks = [];
    this.ovenZones = [];
    this.knifeTimer = 1.2;
    this.ovenTimer = 2;
    this.spawnTimer = 0;
    // Haystacks to hide in: 5 per stage, spread over the field.
    for (let i = 0; i < 5; i += 1) {
      this.haystacks.push({
        x: 180 + r() * (FIELD.width - 360), y: 150 + r() * (FIELD.height - 300),
        radius: 46, rustle: 0,
      });
    }
    // Corn: 14 cobs scattered, plus a golden one.
    for (let i = 0; i < 14; i += 1) {
      this.items.push(this.makeItem(KIND_CORN, 120 + r() * (FIELD.width - 240), 120 + r() * (FIELD.height - 240)));
    }
    // Hens to free: 3 coops.
    for (let i = 0; i < 3; i += 1) {
      this.items.push(this.makeItem(KIND_HEN, 200 + r() * (FIELD.width - 400), 140 + r() * (FIELD.height - 280)));
    }
    this.items.push(this.makeItem(KIND_GRAVY, FIELD.width - 220, 130));
    this.items.push(this.makeItem(KIND_HEART, 640, FIELD.height - 160));
    // The exit gate: the smokehouse, clear of the minimap in the bottom-right corner.
    this.gate = { x: FIELD.width - 130, y: FIELD.height - 240, radius: 54, open: false };
    if (this.stageIndex === 2) {
      // Kitchen: the oven glows along the top wall and cooks the floor in waves.
      this.ovenZones = [
        { x: 240, y: 70, width: 260, height: 90, hot: false, timer: 1.5 },
        { x: 640, y: 70, width: 260, height: 90, hot: false, timer: 2.6 },
        { x: 1040, y: 70, width: 200, height: 90, hot: false, timer: 3.7 },
      ];
    }
    if (this.stageIndex === 1) {
      this.dog = {
        x: FIELD.width / 2, y: FIELD.height / 2, radius: 24, state: 'patrol',
        patrolTarget: { x: 300, y: 300 }, speed: 100, memory: 0, lastSeen: null,
      };
    } else {
      this.dog = null;
    }
    this.player.x = 90;
    this.player.y = FIELD.height - 110;
    this.farmer = this.freshFarmer();
    this.farmer.speed = this.stage.farmerSpeed * 0.62;
    this.bossPhase = 1;
    this.bossHp = 3;
  }

  makeItem(kind, x, y) {
    return {
      kind, x, y, active: true, bob: this.random() * Math.PI * 2,
      width: kind === KIND_KNIFE ? 14 : 30, height: kind === KIND_KNIFE ? 44 : 30,
      speed: 0, vx: 0, vy: 0, value: kind === KIND_CORN ? PRICES.cornCoin : 0,
    };
  }

  announce(text, seconds = 2.4) {
    this.message = text;
    this.messageTimer = seconds;
  }

  addScore(points, reason) {
    this.score += points;
    if (reason) this.announce(reason, 1.6);
  }

  completeMission(id) {
    if (this.missionsDone.has(id)) return;
    this.missionsDone.add(id);
    this.addScore(PRICES.missionScore, `MISSION DONE: ${MISSIONS.find((m) => m.id === id).label}  +${PRICES.missionScore}`);
    if (this.sounds) this.sounds.missionDone();
    this.checkGateOpen();
  }

  checkGateOpen() {
    const done = this.missionsDone.size;
    if (done >= 3 && !this.gate.open) {
      this.gate.open = true;
      this.announce('THE SMOKEHOUSE GATE IS OPEN — RUN!', 3);
      if (this.sounds) this.sounds.gobble();
    }
  }

  /** The farmer's hunt: patrol, search, chase and corner, with memory and taunts. */
  updateFarmer(dt) {
    const f = this.farmer;
    const p = this.player;
    const seen = !p.hidden && distance(f, p) < FARMER.sightRange;
    if (seen) {
      f.lastSeen = { x: p.x, y: p.y };
      f.memory = FARMER.memorySeconds;
      if (f.state !== 'chase') {
        f.state = 'chase';
        f.taunt = this.stageIndex === 2 ? '“There you are, dinner!”' : '“Gobble gobble — got you!”';
        f.tauntTimer = 2;
        if (this.sounds) this.sounds.alarm();
      }
    } else if (f.memory > 0) {
      f.memory -= dt;
      if (f.memory <= 0 && f.state === 'chase') {
        f.state = 'search';
        f.stateTimer = 3;
        f.taunt = '“Where did that bird go…?”';
        f.tauntTimer = 2;
      }
    }
    f.stateTimer -= dt;
    f.tauntTimer -= dt;
    let target = f.patrolTarget;
    let speed = FARMER.patrolSpeed;
    if (f.state === 'chase' && f.lastSeen) {
      target = f.lastSeen;
      speed = this.stage.farmerSpeed;
      if (distance(f, p) < 150) speed += FARMER.cornerBonus;
      this.outrunSeconds += dt;
      this.missionProgress.outrun = Math.floor(this.outrunSeconds);
      if (this.missionProgress.outrun >= 30) this.completeMission('outrun');
    } else if (f.state === 'search' && f.lastSeen) {
      target = f.lastSeen;
      speed = FARMER.searchSpeed;
      if (f.stateTimer <= 0) { f.state = 'patrol'; f.lastSeen = null; }
    } else if (f.state === 'patrol') {
      if (distance(f, target) < 24 || f.stateTimer <= 0) {
        f.patrolTarget = {
          x: 140 + this.random() * (FIELD.width - 280),
          y: 120 + this.random() * (FIELD.height - 240),
        };
        f.stateTimer = 6;
      }
    }
    // The decoy dummy pulls the farmer away from the real turkey.
    if (this.decoy && distance(f, this.decoy) < 320) target = this.decoy;
    const dx = target.x - f.x;
    const dy = target.y - f.y;
    const d = Math.hypot(dx, dy);
    if (d > 4) {
      f.x += (dx / d) * speed * dt;
      f.y += (dy / d) * speed * dt;
    }
    f.x = clamp(f.x, 30, FIELD.width - 30);
    f.y = clamp(f.y, 30, FIELD.height - 30);
    // Caught!
    if (!p.hidden && p.invulnerable <= 0 && distance(f, p) < FARMER.catchRange) {
      this.hurtPlayer('The farmer grabbed you by the drumstick!');
    }
  }

  /** Rex the barn dog: faster than the farmer, but barks first and loses scent in hay. */
  updateDog(dt) {
    const dog = this.dog;
    if (!dog) return;
    const p = this.player;
    const seen = !p.hidden && distance(dog, p) < 260;
    if (seen) {
      dog.lastSeen = { x: p.x, y: p.y };
      dog.memory = 3;
      dog.state = 'chase';
    } else if (dog.memory > 0) {
      dog.memory -= dt;
      if (dog.memory <= 0) dog.state = 'patrol';
    }
    let target = dog.patrolTarget;
    let speed = 100;
    if (dog.state === 'chase' && dog.lastSeen) {
      target = dog.lastSeen;
      speed = this.stage.dogSpeed;
    } else if (distance(dog, target) < 24) {
      dog.patrolTarget = {
        x: 140 + this.random() * (FIELD.width - 280),
        y: 120 + this.random() * (FIELD.height - 240),
      };
    }
    const dx = target.x - dog.x;
    const dy = target.y - dog.y;
    const d = Math.hypot(dx, dy);
    if (d > 4) {
      dog.x += (dx / d) * speed * dt;
      dog.y += (dy / d) * speed * dt;
    }
    if (!p.hidden && p.invulnerable <= 0 && distance(dog, p) < 30) {
      this.hurtPlayer('Rex the dog bowled you over!');
    }
  }

  hurtPlayer(reason) {
    const p = this.player;
    if (this.upgradesOwned.has('lucky-foot') && !p.freeHitUsed) {
      p.freeHitUsed = true;
      p.invulnerable = 2;
      this.announce('LUCKY FOOT saved you — that hit was free!', 2);
      return;
    }
    this.lives -= 1;
    this.combo = 0;
    this.flashRed = 0.5;
    this.shake = 0.35;
    p.invulnerable = 2;
    p.x = 90;
    p.y = FIELD.height - 110;
    this.announce(`${reason}  — ${this.lives} ${this.lives === 1 ? 'life' : 'lives'} left`, 2.4);
    if (this.sounds) this.sounds.hurt();
    if (this.lives <= 0) {
      this.screen = SCREEN_OVER;
      this.bestScore = Math.max(this.bestScore, this.score);
      if (this.sounds) this.sounds.loseJingle();
    }
  }

  dropKnife() {
    const x = 80 + this.random() * (FIELD.width - 160);
    const knife = this.makeItem(KIND_KNIFE, x, -30);
    knife.speed = 260 + this.random() * 140 + this.stageIndex * 60;
    knife.vx = (this.random() - 0.5) * 40;
    this.items.push(knife);
    if (this.sounds) this.sounds.knifeWhizz();
  }

  updateOven(dt) {
    this.ovenTimer -= dt;
    for (const zone of this.ovenZones) {
      zone.timer -= dt;
      if (zone.timer <= 0) {
        zone.hot = !zone.hot;
        zone.timer = zone.hot ? 2.2 : 2.8;
        if (zone.hot && this.sounds) this.sounds.sizzle();
      }
      const p = this.player;
      const inZone = p.x > zone.x && p.x < zone.x + zone.width && p.y > zone.y && p.y < zone.y + zone.height;
      if (zone.hot && inZone && p.invulnerable <= 0) {
        const mitts = this.upgradesOwned.has('oven-mitts');
        if (mitts) {
          p.invulnerable = 1;
          this.announce('Oven mitts! The heat only singed a feather.', 1.6);
        } else {
          this.hurtPlayer('The oven floor scorched your feet!');
        }
      }
    }
  }

  updateItems(dt) {
    const p = this.player;
    const magnet = this.upgradesOwned.has('corn-magnet') ? 130 : 0;
    for (const item of this.items) {
      if (!item.active) continue;
      item.bob += dt * 3;
      if (item.kind === KIND_KNIFE) {
        item.y += item.speed * dt;
        item.x += item.vx * dt;
        if (item.y > FIELD.height + 60) {
          item.active = false;
          this.knivesDodged += 1;
          this.missionProgress.knives = this.knivesDodged;
          this.addScore(PRICES.knifeDodgeScore);
          if (this.knivesDodged >= 20) this.completeMission('knives');
        }
        if (item.y > p.y - 30 && item.y < p.y + 30 && Math.abs(item.x - p.x) < p.radius + 8) {
          if (p.invulnerable <= 0) {
            if (this.upgradesOwned.has('iron-beak') && !p.knifePeckUsed) {
              p.knifePeckUsed = true;
              item.active = false;
              this.announce('IRON BEAK pecked the knife away!', 1.8);
            } else {
              item.active = false;
              this.hurtPlayer('A carving knife clipped your wing!');
            }
          }
        }
        continue;
      }
      if (magnet && item.kind === KIND_CORN && distance(item, p) < magnet) {
        const d = distance(item, p) || 1;
        item.x += ((p.x - item.x) / d) * 240 * dt;
        item.y += ((p.y - item.y) / d) * 240 * dt;
      }
      if (distance(item, p) < p.radius + 20) {
        item.active = false;
        if (item.kind === KIND_CORN) {
          this.missionProgress.corn += 1;
          const value = this.upgradesOwned.has('golden-corn') ? PRICES.cornCoin * 2 : PRICES.cornCoin;
          this.coins += value;
          this.combo += 1;
          this.comboTimer = 3;
          this.addScore(10 + this.combo * 2);
          if (this.missionProgress.corn >= 10) this.completeMission('corn');
          if (this.sounds) this.sounds.pickup();
        } else if (item.kind === KIND_HEN) {
          this.missionProgress.hens += 1;
          this.coins += PRICES.henCoin;
          this.addScore(50, 'Hen freed! She honks her thanks.');
          if (this.missionProgress.hens >= 3) this.completeMission('hens');
          if (this.sounds) this.sounds.gobble();
        } else if (item.kind === KIND_GRAVY) {
          this.missionProgress.gravy = 1;
          this.coins += PRICES.gravygCoin;
          this.addScore(100, 'GRAVY BOAT STOLEN! The chef will notice…');
          this.completeMission('gravy');
          if (this.sounds) this.sounds.coin();
        } else if (item.kind === KIND_HEART) {
          this.lives = Math.min(START_LIVES + 1, this.lives + 1);
          this.addScore(25, 'Extra heart! +1 life.');
          if (this.sounds) this.sounds.coin();
        }
      }
    }
    this.items = this.items.filter((item) => item.active || item.kind === KIND_KNIFE);
  }

  updatePlayer(dt, input) {
    const p = this.player;
    p.invulnerable = Math.max(0, p.invulnerable - dt);
    p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    if (p.dashTimer > 0) p.dashTimer -= dt;
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }
    // Hiding in a haystack: the farmer and the dog lose the scent.
    let inHay = false;
    for (const hay of this.haystacks) {
      if (distance(hay, p) < hay.radius) { inHay = true; hay.rustle = 0.3; }
      hay.rustle = Math.max(0, hay.rustle - dt);
    }
    if (input.hidePressed() && inHay) {
      p.hidden = !p.hidden;
      p.hideTimer = p.hidden ? (this.upgradesOwned.has('ghost-gobble') ? 12 : 6) : 0;
      this.announce(p.hidden ? 'Hidden in the hay — hold still…' : 'You burst out of the hay!', 1.6);
    }
    if (p.hidden) {
      p.hideTimer -= dt;
      if (p.hideTimer <= 0) { p.hidden = false; this.announce('The hay rustled — you were spotted!', 1.6); }
      return;
    }
    const move = input.moveVector(p);
    const sprinting = input.sprinting() && p.stamina > 1 && (move.x !== 0 || move.y !== 0);
    if (input.dashPressed() && p.dashCooldown <= 0) {
      p.dashTimer = PLAYER.dashTime;
      p.dashCooldown = PLAYER.dashCooldown * (this.upgradesOwned.has('feather-dash') ? 0.6 : 1);
      p.invulnerable = Math.max(p.invulnerable, PLAYER.dashTime + 0.1);
      if (this.sounds) this.sounds.dash();
    }
    let speed = p.speed * this.speedMultiplier();
    if (sprinting) {
      speed *= PLAYER.sprintMultiplier;
      p.stamina = Math.max(0, p.stamina - PLAYER.staminaDrain * (this.upgradesOwned.has('deep-breath') ? 0.7 : 1) * dt);
    } else {
      p.stamina = Math.min(this.staminaMax(), p.stamina + PLAYER.staminaRegen * (this.upgradesOwned.has('second-wind') ? 1.5 : 1) * dt);
    }
    if (p.dashTimer > 0) speed = PLAYER.dashSpeed;
    const oldX = p.x;
    const oldY = p.y;
    p.x = clamp(p.x + move.x * speed * dt, 24, FIELD.width - 24);
    p.y = clamp(p.y + move.y * speed * dt, 24, FIELD.height - 24);
    p.moving = move.x !== 0 || move.y !== 0;
    if (move.x !== 0) p.facing = move.x > 0 ? 1 : -1;
    this.distanceRun += Math.hypot(p.x - oldX, p.y - oldY);
    // Reaching the open gate ends the stage — or the whole escape.
    if (this.gate.open && distance(p, this.gate) < this.gate.radius) {
      this.missionProgress.smokehouse = 1;
      this.completeMission('smokehouse');
      this.stageClear();
    }
  }

  staminaMax() {
    return PLAYER.staminaMax + (this.upgradesOwned.has('big-lungs') ? 25 : 0);
  }

  stageClear() {
    const bonus = 500 + this.stageIndex * 250 + (this.upgradesOwned.has('thanksgiving-luck') ? 500 : 0);
    this.addScore(bonus, `STAGE ${this.stageIndex + 1} CLEAR! +${bonus} escape bonus`);
    if (this.stageIndex >= 2) {
      this.screen = SCREEN_WIN;
      this.bestScore = Math.max(this.bestScore, this.score);
      if (this.sounds) this.sounds.winJingle();
      return;
    }
    this.stageIndex += 1;
    this.stage = STAGES[this.stageIndex];
    this.screen = SCREEN_SHOP;
    this.shopIndex = 0;
    if (this.sounds) this.sounds.winJingle();
  }

  buyUpgrade(index) {
    const upgrade = UPGRADES[index];
    if (!upgrade || this.upgradesOwned.has(upgrade.id) || this.coins < upgrade.cost) return false;
    this.coins -= upgrade.cost;
    this.upgradesOwned.add(upgrade.id);
    if (upgrade.id === 'fluffy-feathers') this.lives += 1;
    if (upgrade.id === 'decoy-dummy') this.decoy = { x: FIELD.width / 2, y: 200 };
    if (this.sounds) this.sounds.coin();
    return true;
  }

  updateShop(input) {
    if (input.consume('arrowup') || input.consume('w')) this.shopIndex = (this.shopIndex + UPGRADES.length - 1) % UPGRADES.length;
    if (input.consume('arrowdown') || input.consume('s')) this.shopIndex = (this.shopIndex + 1) % UPGRADES.length;
    if (input.consume('enter') || input.consume(' ')) this.buyUpgrade(this.shopIndex);
    if (input.consume('n') || input.anyPressed()) {
      this.buildStage();
      this.screen = SCREEN_PLAY;
      this.announce(`STAGE ${this.stageIndex + 1}: ${this.stage.name} — ${this.stage.subtitle}`, 3);
    }
  }

  /** One fixed step of the run: player, farmer, dog, knives, oven, pickups. */
  step(dt, input) {
    if (this.screen === SCREEN_SHOP) {
      this.updateShop(input);
      return 0;
    }
    if (this.screen !== SCREEN_PLAY) return 0;
    this.time += dt;
    this.messageTimer = Math.max(0, this.messageTimer - dt);
    this.flashRed = Math.max(0, this.flashRed - dt);
    this.shake = Math.max(0, this.shake - dt);
    this.updatePlayer(dt, input);
    if (this.screen !== SCREEN_PLAY) return this.screen === SCREEN_WIN ? EVENT_OVER : EVENT_STAGE_CLEAR;
    this.updateFarmer(dt);
    this.updateDog(dt);
    // Boss phases: the chase gets hotter as the boss loses patience.
    const bossPressure = 1 + this.time / 90;
    this.knifeTimer -= dt * bossPressure;
    if (this.knifeTimer <= 0) {
      this.dropKnife();
      this.knifeTimer = 60 / (this.stage.knivesPerMinute * (this.stageIndex === 2 ? 1.4 : 1));
      if (this.stageIndex === 2 && this.random() < 0.4) this.dropKnife();
    }
    if (this.stageIndex === 2) this.updateOven(dt);
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = 9;
      this.items.push(this.makeItem(KIND_CORN, 120 + this.random() * (FIELD.width - 240), 120 + this.random() * (FIELD.height - 240)));
    }
    this.updateItems(dt);
    this.score += dt * 2;
    if (this.screen === SCREEN_OVER) return EVENT_OVER;
    if (this.screen === SCREEN_WIN) return EVENT_OVER;
    if (this.screen === SCREEN_SHOP) return EVENT_STAGE_CLEAR;
    return 0;
  }
}
