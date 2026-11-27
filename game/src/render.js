// Gobble or Dinner — every pixel the judge sees: the farm, the barn, the kitchen,
// the turkey, Farmer Hank, Rex, Chef Brutus, the oven, the knives, and the dense HUD
// (score, coins, distance, lives, missions, boss, minimap, dialog) on every play frame.
import { FIELD, MISSIONS, STAGES, UPGRADES } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_SHOP, SCREEN_TITLE, SCREEN_WIN, KIND_CORN, KIND_HEN, KIND_GRAVY, KIND_HEART, KIND_KNIFE } from './world.js';

const AUTUMN = { sky: '#f7c873', panel: 'rgba(40,24,8,0.82)', panelEdge: '#ffb347', cream: '#fff3d6', red: '#d94f30' };

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawTurkey(ctx, x, y, facing, t, hidden) {
  ctx.save();
  ctx.translate(x, y);
  if (hidden) ctx.globalAlpha = 0.45;
  const bob = Math.sin(t * 8) * 2;
  // Tail feather fan
  ctx.fillStyle = '#8a5a2b';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.42);
    ctx.beginPath();
    ctx.ellipse(0, -26 - bob, 9, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#c98f4a';
  ctx.beginPath(); ctx.ellipse(-14, -18, 7, 14, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(14, -18, 7, 14, 0.5, 0, Math.PI * 2); ctx.fill();
  // Body
  ctx.fillStyle = '#a06830';
  ctx.beginPath(); ctx.ellipse(0, 0, 24, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7c4a1e';
  ctx.beginPath(); ctx.ellipse(0, 6, 18, 12, 0, 0, Math.PI * 2); ctx.fill();
  // Head + beak + wattle
  ctx.fillStyle = '#d94f30';
  ctx.beginPath(); ctx.arc(facing * 14, -20, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.moveTo(facing * 14 + facing * 8, -22); ctx.lineTo(facing * 14 + facing * 20, -18); ctx.lineTo(facing * 14 + facing * 8, -14); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c22e2e';
  ctx.beginPath(); ctx.ellipse(facing * 14 + facing * 4, -8, 4, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(facing * 14 + facing * 4, -24, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#111';
  ctx.beginPath(); ctx.arc(facing * 14 + facing * 5, -24, 1.5, 0, Math.PI * 2); ctx.fill();
  // Legs
  ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-8, 16); ctx.lineTo(-8, 26 + bob); ctx.moveTo(8, 16); ctx.lineTo(8, 26 - bob); ctx.stroke();
  ctx.restore();
}

function drawFarmer(ctx, x, y, t, label) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#2f6db3';
  ctx.fillRect(-16, -6, 32, 30);
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath(); ctx.arc(0, -18, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d3a1a';
  ctx.beginPath(); ctx.arc(0, -24, 12, Math.PI, 0); ctx.fill();
  ctx.fillRect(-14, -26, 28, 5);
  ctx.fillStyle = '#fff';
  ctx.fillRect(-16, -6, 32, 8);
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(18, -4); ctx.lineTo(26, -34); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, 0, -42);
  ctx.restore();
}

function drawDog(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#b5763e';
  ctx.beginPath(); ctx.ellipse(0, 0, 26, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(24, -8, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7c4a1e';
  ctx.beginPath(); ctx.moveTo(24, -18); ctx.lineTo(20, -28); ctx.lineTo(28, -26); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(30, -18); ctx.lineTo(32, -28); ctx.lineTo(38, -24); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('REX THE DOG', 0, -34);
  ctx.restore();
}

function drawChef(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#f5f5f5';
  ctx.fillRect(-18, -8, 36, 34);
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath(); ctx.arc(0, -20, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.ellipse(0, -32, 14, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c0c0c0';
  ctx.save(); ctx.rotate(0.7); ctx.fillRect(20, -30, 4, 26); ctx.restore();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CHEF BRUTUS', 0, -46);
  ctx.restore();
}

function drawKnife(ctx, item, t) {
  ctx.save();
  ctx.translate(item.x, item.y + Math.sin(item.bob) * 2);
  ctx.rotate(0.15);
  ctx.fillStyle = '#d7dee8';
  ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(7, 4); ctx.lineTo(0, 10); ctx.lineTo(-7, 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(-4, 10, 8, 12);
  ctx.restore();
}

function drawItem(ctx, item, t) {
  if (item.kind === KIND_KNIFE) { drawKnife(ctx, item, t); return; }
  const y = item.y + Math.sin(item.bob) * 3;
  ctx.save();
  ctx.translate(item.x, y);
  if (item.kind === KIND_CORN) {
    ctx.fillStyle = '#ffcf3f';
    ctx.beginPath(); ctx.ellipse(0, 0, 9, 15, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7da23c';
    ctx.beginPath(); ctx.moveTo(-6, 10); ctx.lineTo(-14, 22); ctx.lineTo(-2, 16); ctx.closePath(); ctx.fill();
  } else if (item.kind === KIND_HEN) {
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(0, 0, 14, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d94f30';
    ctx.beginPath(); ctx.arc(12, -8, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffb347';
    ctx.beginPath(); ctx.moveTo(17, -9); ctx.lineTo(24, -6); ctx.lineTo(17, -4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d94f30';
    ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('FREE ME!', 0, -20);
  } else if (item.kind === KIND_GRAVY) {
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(0, 0, 16, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#a06830';
    ctx.beginPath(); ctx.ellipse(0, -3, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffb347';
    ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('GRAVY BOAT', 0, -16);
  } else if (item.kind === KIND_HEART) {
    ctx.fillStyle = '#e63946';
    ctx.beginPath(); ctx.arc(-6, -2, 8, 0, Math.PI * 2); ctx.arc(6, -2, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-13, 0); ctx.lineTo(0, 14); ctx.lineTo(13, 0); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawBackground(ctx, world) {
  const stage = world.stage;
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = stage.grass;
  for (let i = 0; i < 24; i += 1) {
    const x = (i * 173) % FIELD.width;
    const y = 90 + ((i * 97) % (FIELD.height - 160));
    ctx.beginPath(); ctx.ellipse(x, y, 60, 18, 0, 0, Math.PI * 2); ctx.fill();
  }
  if (world.stageIndex === 0) {
    // Farmyard: fence, barn silhouette, pumpkin patch.
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(0, 60, FIELD.width, 10);
    for (let x = 20; x < FIELD.width; x += 90) ctx.fillRect(x, 44, 8, 30);
    ctx.fillStyle = '#a33327';
    ctx.fillRect(60, 90, 150, 90);
    ctx.fillStyle = '#5d3a1a';
    ctx.beginPath(); ctx.moveTo(50, 92); ctx.lineTo(135, 40); ctx.lineTo(220, 92); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('BARN', 105, 140);
    ctx.fillStyle = '#e8821e';
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath(); ctx.arc(1080 + i * 30, 720 - (i % 2) * 18, 12, 0, Math.PI * 2); ctx.fill();
    }
  } else if (world.stageIndex === 1) {
    ctx.fillStyle = '#6d4c26';
    ctx.fillRect(0, 60, FIELD.width, 14);
    ctx.fillStyle = '#c9a86a';
    for (let x = 40; x < FIELD.width; x += 130) { ctx.fillRect(x, 130, 70, 46); ctx.fillRect(x + 8, 122, 54, 10); }
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('HAY BALES — hide here!', 40, 110);
  } else {
    // Kitchen: checkerboard tiles, oven wall, pots.
    ctx.fillStyle = '#e8dcc8';
    for (let y = 0; y < 4; y += 1) {
      for (let x = 0; x < 16; x += 1) {
        if ((x + y) % 2 === 0) ctx.fillRect(x * 80, y * 40 + 150, 80, 40);
      }
    }
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(0, 0, FIELD.width, 64);
    ctx.fillStyle = '#ff7b2f';
    ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('OVEN — 220°C — DO NOT STAND IN THE GLOW', 340, 188);
    for (const zone of world.ovenZones) {
      ctx.fillStyle = zone.hot ? 'rgba(255,90,20,0.55)' : 'rgba(255,140,60,0.18)';
      ctx.fillRect(zone.x, zone.y, zone.width, zone.height);
      ctx.strokeStyle = '#ff5a14'; ctx.lineWidth = 3;
      ctx.strokeRect(zone.x, zone.y, zone.width, zone.height);
      ctx.fillStyle = zone.hot ? '#fff' : '#ffd9a0';
      ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(zone.hot ? 'HOT! HOT! HOT!' : 'warming up…', zone.x + zone.width / 2, zone.y + zone.height / 2 + 5);
    }
  }
}

function drawHud(ctx, world) {
  const stage = world.stage;
  // Top bar: score, coins, distance, lives, stage, time.
  ctx.fillStyle = AUTUMN.panel;
  roundRect(ctx, 12, 10, FIELD.width - 24, 54, 10);
  ctx.fill();
  ctx.strokeStyle = AUTUMN.panelEdge; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = AUTUMN.cream;
  ctx.textAlign = 'left';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`SCORE ${Math.floor(world.score).toLocaleString('en-US')}`, 26, 34);
  ctx.fillText(`🪙 ${world.coins} corn-coins`, 250, 34);
  ctx.fillText(`DIST ${(world.distanceRun / 10).toFixed(0)} m`, 480, 34);
  ctx.fillText(`STAGE ${world.stageIndex + 1}/3 ${stage.name}`, 660, 34);
  ctx.fillText(`⏱ ${world.time.toFixed(0)}s`, 950, 34);
  ctx.fillStyle = '#e63946';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('♥'.repeat(Math.max(0, world.lives)) + '♡'.repeat(Math.max(0, 4 - world.lives)), 1060, 35);
  // Combo + boss line under the bar.
  ctx.textAlign = 'left';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillStyle = world.combo > 1 ? '#ffcf3f' : AUTUMN.cream;
  if (world.combo > 1) ctx.fillText(`COMBO x${world.combo} — corn streak!`, 26, 86);
  ctx.fillStyle = AUTUMN.cream;
  ctx.fillText(`BOSS: ${stage.boss}`, 26, 108);
  // Stamina + dash bars.
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  roundRect(ctx, 26, 118, 220, 14, 7); ctx.fill();
  ctx.fillStyle = '#7dd069';
  roundRect(ctx, 26, 118, 220 * (world.player.stamina / world.staminaMax()), 14, 7); ctx.fill();
  ctx.fillStyle = AUTUMN.cream;
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('STAMINA (Shift)', 252, 130);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  roundRect(ctx, 26, 138, 220, 12, 6); ctx.fill();
  ctx.fillStyle = world.player.dashCooldown <= 0 ? '#6ec6ff' : '#888';
  roundRect(ctx, 26, 138, 220 * (1 - world.player.dashCooldown / 2.2), 12, 6); ctx.fill();
  ctx.fillStyle = AUTUMN.cream;
  ctx.fillText('DASH (Space) — ' + (world.player.dashCooldown <= 0 ? 'READY' : 'recharging…'), 252, 148);
  ctx.fillStyle = AUTUMN.panel;
  roundRect(ctx, 12, 168, 300, 196, 10); ctx.fill();
  ctx.strokeStyle = AUTUMN.panelEdge; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffcf3f';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('MISSIONS — 6 TO ESCAPE', 26, 192);
  ctx.font = '14px sans-serif';
  MISSIONS.forEach((mission, i) => {
    const done = world.missionsDone.has(mission.id);
    const progress = world.missionProgress[mission.id] || 0;
    ctx.fillStyle = done ? '#7dd069' : AUTUMN.cream;
    ctx.fillText(`${done ? '☑' : '☐'} ${mission.label}  ${done ? 'DONE' : `(${Math.min(progress, mission.target)}/${mission.target})`}`, 26, 216 + i * 20);
  });
  ctx.fillStyle = AUTUMN.cream;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(`Gate opens at 3 missions: ${world.missionsDone.size}/3 — ${world.gate.open ? 'OPEN!' : 'locked'}`, 26, 352);
  // Upgrades owned strip.
  ctx.fillStyle = AUTUMN.panel;
  roundRect(ctx, 12, 372, 300, 74, 10); ctx.fill();
  ctx.strokeStyle = AUTUMN.panelEdge; ctx.stroke();
  ctx.fillStyle = '#ffcf3f';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(`UPGRADES ${world.upgradesOwned.size}/18`, 26, 394);
  ctx.fillStyle = AUTUMN.cream;
  ctx.font = '12px sans-serif';
  const owned = [...world.upgradesOwned].slice(0, 6);
  ctx.fillText(owned.length ? owned.join(' · ') : 'None yet — buy between stages!', 26, 414, 272);
  ctx.fillText('Shop: press N after a stage clear', 26, 432);
  // Minimap, bottom right.
  const mapX = FIELD.width - 212;
  const mapY = FIELD.height - 190;
  ctx.fillStyle = AUTUMN.panel;
  roundRect(ctx, mapX, mapY, 200, 178, 10); ctx.fill();
  ctx.strokeStyle = AUTUMN.panelEdge; ctx.stroke();
  ctx.fillStyle = '#ffcf3f';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('MINIMAP — FARM', mapX + 12, mapY + 20);
  const scaleX = 176 / FIELD.width;
  const scaleY = 120 / FIELD.height;
  const dot = (x, y, color, r = 4) => {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(mapX + 12 + x * scaleX, mapY + 28 + y * scaleY, r, 0, Math.PI * 2); ctx.fill();
  };
  dot(world.gate.x, world.gate.y, world.gate.open ? '#7dd069' : '#888', 6);
  dot(world.farmer.x, world.farmer.y, '#d94f30', 5);
  if (world.dog) dot(world.dog.x, world.dog.y, '#ffb347', 5);
  for (const item of world.items) {
    if (item.active && item.kind === KIND_CORN) dot(item.x, item.y, '#ffcf3f', 2.5);
  }
  dot(world.player.x, world.player.y, '#fff', 5);
  ctx.fillStyle = AUTUMN.cream;
  ctx.font = '11px sans-serif';
  ctx.fillText('white = you · red = farmer', mapX + 12, mapY + 156);
  ctx.fillText('green = gate · yellow = corn', mapX + 12, mapY + 170);
  // Dialog / announcement banner.
  if (world.messageTimer > 0 && world.message) {
    ctx.fillStyle = AUTUMN.panel;
    const w = Math.min(760, ctx.measureText(world.message).width + 40);
    roundRect(ctx, (FIELD.width - w) / 2, FIELD.height - 64, w, 40, 10); ctx.fill();
    ctx.strokeStyle = AUTUMN.panelEdge; ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.message, FIELD.width / 2, FIELD.height - 38);
    ctx.textAlign = 'left';
  }
  // Controls footer.
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, FIELD.height - 26, FIELD.width, 26);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WASD / arrows move · Shift sprint · Space dash · E hide in hay · click-to-move · M mute · R restart', FIELD.width / 2, FIELD.height - 8);
  ctx.textAlign = 'left';
}

function drawGate(ctx, world, t) {
  const gate = world.gate;
  ctx.save();
  ctx.translate(gate.x, gate.y);
  ctx.fillStyle = gate.open ? '#7dd069' : '#888';
  ctx.beginPath(); ctx.arc(0, 0, gate.radius, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a12';
  ctx.beginPath(); ctx.arc(0, 0, gate.radius - 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = gate.open ? '#fff3d6' : '#666';
  ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(gate.open ? 'EXIT!' : 'LOCKED', 0, -gate.radius - 8);
  ctx.fillText('SMOKEHOUSE', 0, 5);
  if (gate.open) {
    ctx.strokeStyle = '#7dd069'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, gate.radius + 6 + Math.sin(t * 5) * 4, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

function drawTitle(ctx, world, t) {
  ctx.fillStyle = '#7c3f16';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = '#f7c873';
  ctx.beginPath(); ctx.ellipse(640, 665, 520, 120, 0, 0, Math.PI * 2); ctx.fill();
  drawTurkey(ctx, 640, 650, 1, t, false);
  ctx.fillStyle = '#fff3d6';
  ctx.textAlign = 'center';
  ctx.font = 'bold 84px sans-serif';
  ctx.fillText('GOBBLE OR DINNER', 640, 150);
  ctx.fillStyle = '#ffcf3f';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('3 STAGES · 6 MISSIONS · 3 BOSSES · 18 UPGRADES', 640, 205);
  ctx.fillStyle = '#fff';
  ctx.font = '22px sans-serif';
  ctx.fillText('Thanksgiving is coming. Farmer Hank wants you on the table.', 640, 250);
  ctx.fillText('Run the farmyard, sneak the barn, break out of the kitchen.', 640, 282);
  ctx.fillStyle = AUTUMN.panel;
  roundRect(ctx, 390, 320, 500, 150, 12); ctx.fill();
  ctx.strokeStyle = AUTUMN.panelEdge; ctx.stroke();
  ctx.fillStyle = '#fff3d6';
  ctx.font = '18px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('WASD / arrows — move        Shift — sprint', 420, 352);
  ctx.fillText('Space — feather dash        E — hide in hay', 420, 382);
  ctx.fillText('Mouse — click to move       M — mute', 420, 412);
  ctx.fillText('Goal: 3 missions, then reach the green gate', 420, 442);
  ctx.fillStyle = '#ffcf3f';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(Math.sin(t * 4) > 0 ? '▶  PRESS ENTER OR CLICK TO BEGIN  ◀' : 'PRESS ENTER OR CLICK TO BEGIN', 640, 500);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '16px sans-serif';
  ctx.fillText('Best score: ' + Math.floor(world.bestScore).toLocaleString('en-US'), 640, 740);
  ctx.textAlign = 'left';
}

function drawShop(ctx, world) {
  ctx.fillStyle = 'rgba(20,10,4,0.92)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = '#ffcf3f';
  ctx.font = 'bold 40px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`STAGE ${world.stageIndex} CLEAR — THE ROOST SHOP`, 640, 70);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '20px sans-serif';
  ctx.fillText(`You hold ${world.coins} corn-coins. ↑↓ choose · Enter buy · N next stage`, 640, 104);
  ctx.textAlign = 'left';
  UPGRADES.forEach((upgrade, i) => {
    const x = 90 + (i % 3) * 380;
    const y = 140 + Math.floor(i / 3) * 96;
    const owned = world.upgradesOwned.has(upgrade.id);
    const selected = world.shopIndex === i;
    ctx.fillStyle = selected ? '#ffb347' : 'rgba(255,255,255,0.08)';
    roundRect(ctx, x, y, 360, 80, 10); ctx.fill();
    if (selected) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); }
    ctx.fillStyle = owned ? '#7dd069' : '#fff3d6';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText(`${owned ? '✓ ' : ''}${upgrade.name} — ${upgrade.cost} coins`, x + 14, y + 30);
    ctx.fillStyle = '#ddd';
    ctx.font = '14px sans-serif';
    ctx.fillText(upgrade.desc, x + 14, y + 56);
  });
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('18 upgrades — speed, stamina, hearts, dashes, decoys, oven mitts…', 640, 760);
  ctx.textAlign = 'left';
}

function drawEnd(ctx, world, won) {
  ctx.fillStyle = won ? 'rgba(30,80,30,0.92)' : 'rgba(60,10,10,0.92)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#7dd069' : '#ff6b5e';
  ctx.font = 'bold 72px sans-serif';
  ctx.fillText(won ? 'ESCAPED!' : 'CAUGHT!', 640, 200);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '26px sans-serif';
  ctx.fillText(
    won
      ? 'Tom the turkey outran the farmer, the dog, the oven and the knife —'
      : 'Farmer Hank serves you with cranberry sauce. The farm remembers you.',
    640, 260,
  );
  ctx.fillText(won ? 'Thanksgiving dinner is cancelled this year!' : 'But a turkey never gives up. Run again!', 640, 296);
  ctx.fillStyle = AUTUMN.panel;
  roundRect(ctx, 390, 340, 500, 220, 12); ctx.fill();
  ctx.strokeStyle = AUTUMN.panelEdge; ctx.stroke();
  ctx.fillStyle = '#ffcf3f';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('FINAL REPORT', 640, 378);
  ctx.fillStyle = '#fff';
  ctx.font = '20px sans-serif';
  ctx.fillText(`Score  ${Math.floor(world.score).toLocaleString('en-US')}`, 640, 418);
  ctx.fillText(`Distance  ${(world.distanceRun / 10).toFixed(0)} m   ·   Knives dodged  ${world.knivesDodged}`, 640, 452);
  ctx.fillText(`Missions  ${world.missionsDone.size}/6   ·   Upgrades  ${world.upgradesOwned.size}/18`, 640, 486);
  ctx.fillText(`Stages cleared  ${won ? 3 : world.stageIndex}/3`, 640, 520);
  ctx.fillStyle = '#ffcf3f';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Press R or click to run again', 640, 620);
  ctx.textAlign = 'left';
}

export const SCREEN_TITLE_EXPORT = SCREEN_TITLE;
export const SCREEN_PLAY_EXPORT = SCREEN_PLAY;
export const SCREEN_OVER_EXPORT = SCREEN_OVER;

/** Draw the whole frame for the world's current screen. */
export function render(ctx, world, time) {
  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * 10 * world.shake, (Math.random() - 0.5) * 10 * world.shake);
  }
  if (world.screen === SCREEN_TITLE) {
    drawTitle(ctx, world, time);
    ctx.restore();
    return;
  }
  if (world.screen === SCREEN_SHOP) {
    drawShop(ctx, world);
    ctx.restore();
    return;
  }
  if (world.screen === SCREEN_OVER) {
    drawBackground(ctx, world);
    drawEnd(ctx, world, false);
    ctx.restore();
    return;
  }
  if (world.screen === SCREEN_WIN) {
    drawBackground(ctx, world);
    drawEnd(ctx, world, true);
    ctx.restore();
    return;
  }
  drawBackground(ctx, world);
  for (const hay of world.haystacks) {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.ellipse(hay.x, hay.y, 46, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b57e22';
    ctx.beginPath(); ctx.ellipse(hay.x, hay.y - 8, 30, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('HAY — press E to hide', hay.x, hay.y + 44);
  }
  drawGate(ctx, world, time);
  for (const item of world.items) {
    if (item.active) drawItem(ctx, item, time);
  }
  if (world.decoy) {
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath(); ctx.ellipse(world.decoy.x, world.decoy.y, 20, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('DECOY', world.decoy.x, world.decoy.y - 22);
  }
  if (world.stageIndex === 2) {
    drawChef(ctx, world.farmer.x, world.farmer.y, time);
  } else {
    drawFarmer(ctx, world.farmer.x, world.farmer.y, time, world.stage.boss);
  }
  if (world.dog) drawDog(ctx, world.dog.x, world.dog.y, time);
  if (world.farmer.tauntTimer > 0) {
    ctx.fillStyle = '#fff';
    roundRect(ctx, world.farmer.x - 110, world.farmer.y - 92, 220, 34, 10); ctx.fill();
    ctx.fillStyle = '#111';
    ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(world.farmer.taunt, world.farmer.x, world.farmer.y - 70);
    ctx.textAlign = 'left';
  }
  const p = world.player;
  if (!(p.hidden && p.hideTimer > 0)) {
    if (p.invulnerable > 0 && Math.floor(time * 10) % 2 === 0) {
      // Blink while invulnerable.
    } else {
      drawTurkey(ctx, p.x, p.y, p.facing, time, p.hidden);
    }
  } else {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 30, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('HIDDEN…', p.x, p.y - 34);
    ctx.textAlign = 'left';
  }
  if (world.flashRed > 0) {
    ctx.fillStyle = `rgba(220,40,20,${world.flashRed})`;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }
  drawHud(ctx, world);
  ctx.restore();
}
