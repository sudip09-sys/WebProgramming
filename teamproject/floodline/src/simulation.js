
const Floodline = (() => {
  'use strict';

  const STEP = 1 / 120;
  const MODES = {
    story: { label: 'Story', duration: 150, checkpoint: true },
    trial: { label: 'Time Trial', duration: 75, checkpoint: false }
  };
  const SPAWN = { x: 0, y: 3.1, z: 7.6, surface: 'start' };
  const CHECKPOINT = { x: 0, y: 7.2, z: -30, surface: 'junction' };
  const HOIST = { x: 0, y: 7.2, near: -39.8, far: -48.2, depth: 3.6, width: 3.9, travel: 2.8, hold: 4 };
  const TRAM = { x: 0, y: 9.55, z: -95.5 };
  const platforms = [
    { id: 'start',    x1: -5.8, x2: 5.8,  z1: 1,    z2: 13,   top: 3.1 },
    { id: 'shops',    x1: -6.3, x2: 6.3,  z1: -10,  z2: 1,    top: 5.15 },
    { id: 'ledge',    x1: -6.3, x2: -1.8, z1: -12,  z2: -10,  top: 5.15 },
    { id: 'west',     x1: -7.8, x2: -1.1, z1: -25,  z2: -16,  top: 5.35 },
    { id: 'east',     x1: 3.6,  x2: 7.5,  z1: -21.6,z2: -10,  top: 5.20 },
    { id: 'bridge',   x1: 1.7,  x2: 7.5,  z1: -25,  z2: -21.6,top: 5.20 },
    { id: 'junction', x1: -8.6, x2: 8.6,  z1: -38,  z2: -25,  top: 7.2 },
    { id: 'depot',    x1: -8.8, x2: 8.8,  z1: -66,  z2: -50,  top: 7.2 },
    { id: 'upper',    x1: -8.8, x2: -1.8, z1: -77,  z2: -60,  top: 9.2 },
    { id: 'walkway',  x1: 2.0,  x2: 7.4,  z1: -74,  z2: -66,  top: 7.23 },
    { id: 'service',  x1: 2.0,  x2: 7.4,  z1: -80,  z2: -74,  top: 8.95 },
    { id: 'station',  x1: -8.6, x2: 8.6,  z1: -101, z2: -80,  top: 9.55 }
  ];

  const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);
  const floodLevel = (elapsed, duration) => 0.32 + 8.3 * elapsed / duration;
  const inside = (surface, x, z, margin = 0) =>
    x > surface.x1 - margin && x < surface.x2 + margin &&
    z > surface.z1 - margin && z < surface.z2 + margin;

  function createRun(mode = 'story', previous = null) {
    const setting = MODES[mode];
    if (!setting) throw new Error('Unknown mode');
    const saved = setting.checkpoint && previous?.checkpoint;
    const start = saved ? CHECKPOINT : SPAWN;
    const elapsed = saved ? saved.elapsed : 0;
    const hoist = {
      cycle: -1, z: HOIST.near, phase: 'near',
      surface: { id: 'hoist', x1: -HOIST.width/2, x2: HOIST.width/2,
        z1: HOIST.near-HOIST.depth/2, z2: HOIST.near+HOIST.depth/2, top: HOIST.y }
    };
    return {
      player: { ...start, vx: 0, vy: 0, vz: 0, yaw: 0,
        grounded: true, coyote: 0.10, buffer: 0, stride: 0, lastStep: 0, mantle: null },
      stage: 'ready', mode, duration: setting.duration, elapsed,
      water: floodLevel(elapsed, setting.duration), hoist, surfaces: [...platforms, hoist.surface],
      beat: saved ? 2 : 0, checkpoint: saved || null, retries: saved ? previous.retries+1 : 0,
      route: saved ? saved.route : '', radio: '', result: '', ending: 0, events: []
    };
  }

  function begin(run) {
    run.stage = 'playing';
    run.radio = run.beat === 2 ? 'junction' : 'start';
    run.events.push('radio');
  }

  const nearTram = p => p.surface === 'station' && p.grounded &&
    Math.abs(p.x-TRAM.x) < 1.57 && Math.abs(p.z-TRAM.z) < 1.18;

  function waypoint(run) {
    const p = run.player;
    switch (run.beat) {
      case 0:
        return { x: 0, y: 5.6, z: 1, label: 'Shop roof' };
      case 1:
        return run.route
          ? { x: p.x < 0 ? -4 : 4.5, y: 7.65, z: -25, label: 'Crane dock' }
          : { x: 5.5, y: 5.64, z: -10, label: 'Scaffold' };
      case 2:
        return p.surface === 'hoist' && run.hoist.phase !== 'near'
          ? { x: 0, y: 7.95, z: -51.5, label: 'Maintenance roof' }
          : { x: 0, y: 7.75, z: -38, label: 'Crane hoist' };
      case 3:
        return { x: p.x < -2.1 ? -4.2 : 4.6, y: 10.05, z: -80, label: 'Station' };
      default:
        return { ...TRAM, y: TRAM.y+2.95, label: 'Tram' };
    }
  }

  function findMantle(run, dx, dz) {
    const p = run.player;
    for (const distance of [0.5, 0.85, 1.2, 1.55]) {
      const x = p.x + dx * distance;
      const z = p.z + dz * distance;
      const surface = platforms.find(item =>
        item.top > p.y + 0.38 && item.top < p.y + 2.45 && inside(item, x, z, -0.16));
      if (surface) return { x, y: surface.top, z, surface };
    }
    return null;
  }

  function hint(run) {
    const p = run.player;
    if (nearTram(p)) return 'board';
    if (p.surface === 'hoist') {
      if (run.hoist.phase === 'near') return 'launch';
      if (run.hoist.phase === 'far') return 'exit';
      return 'ride';
    }
    if (p.surface === 'junction' && Math.abs(p.x) < 2.45 && p.z < -35.5) {
      return run.hoist.phase === 'near' ? 'stepOn' : 'wait';
    }
    if (p.mantle) return '';
    if (findMantle(run, Math.sin(p.yaw), -Math.cos(p.yaw))) return 'climb';
    const atMarketGap = p.surface === 'ledge' && p.z < -10.9;
    const atDepotGap = p.surface === 'upper' && p.z < -75.8;
    if (atMarketGap || atDepotGap) return 'jump';
    if (p.surface === 'shops' && p.z < -5.3 && !run.route) return 'split';
    return '';
  }

  function moveHoist(run, dt) {
    const h = run.hoist;
    if (h.cycle < 0) return;
    const p = run.player;
    const old = h.z;
    h.cycle += dt;
    const { travel, hold, near, far, depth } = HOIST;
    if (h.cycle < travel) {
      h.phase = 'out';
      h.z = mix(near, far, ease(h.cycle/travel));
    } else if (h.cycle < travel+hold) {
      if (h.phase !== 'far') run.events.push('dock');
      h.phase = 'far';
      h.z = far;
    } else if (h.cycle < 2*travel+hold) {
      h.phase = 'back';
      h.z = mix(far, near, ease((h.cycle-travel-hold)/travel));
    } else {
      h.phase = 'near';
      h.z = near;
      h.cycle = -1;
      run.events.push('dock');
    }
    h.surface.z1 = h.z-depth/2;
    h.surface.z2 = h.z+depth/2;
    if (p.grounded && p.surface === 'hoist') p.z += h.z-old;
  }

  function moveHorizontal(run, dt) {
    const p = run.player;
    const blocked = (x, z) => run.surfaces.some(s => p.y < s.top - 0.065 && inside(s, x, z, 0.22));
    const x = p.x + p.vx * dt;
    const z = p.z + p.vz * dt;
    if (!blocked(x, p.z)) p.x = x;
    else p.vx = 0;
    if (!blocked(p.x, z)) p.z = z;
    else p.vz = 0;
  }

  function checkProgress(run, id) {
    if (!run.route && (id === 'west' || id === 'east')) run.route = id === 'west' ? 'Roof gap' : 'Scaffold';
    const beat = { shops: 1, junction: 2, depot: 3, station: 4 }[id];
    if (!beat || beat <= run.beat) return;
    run.beat = beat;
    run.radio = id;
    run.events.push('radio');
    if (id === 'junction' && MODES[run.mode].checkpoint) {
      run.checkpoint = { elapsed: run.elapsed, route: run.route };
      run.events.push('checkpoint');
    }
  }

  function groundPlayer(run, surface) {
    const p = run.player;
    p.y = surface.top;
    p.vy = 0;
    p.grounded = true;
    p.coyote = 0.10;
    p.surface = surface.id;
    checkProgress(run, surface.id);
  }

  function movePlayer(run, input, dt) {
    const p = run.player;
    const x = Number(Boolean(input.right)) - Number(Boolean(input.left));
    const z = Number(Boolean(input.down)) - Number(Boolean(input.up));
    const length = Math.hypot(x, z) || 1;
    if (input.jumpPressed) p.buffer = 0.13;
    else p.buffer = Math.max(0, p.buffer - dt);
    if (p.mantle) {
      const m = p.mantle;
      m.time += dt;
      const t = clamp(m.time / 0.47, 0, 1);
      p.y = mix(m.from.y, m.to.y, 1-(1-t)**3) + Math.sin(t*Math.PI)*0.29;
      p.x = mix(m.from.x, m.to.x, t*t);
      p.z = mix(m.from.z, m.to.z, t*t);
      if (t === 1) {
        p.mantle = null;
        groundPlayer(run, m.to.surface);
      }
      return;
    }

    if (x || z) p.yaw = Math.atan2(x, -z);
    if (p.buffer > 0) {
      const ledge = findMantle(run, Math.sin(p.yaw), -Math.cos(p.yaw));
      if (ledge && (p.grounded || p.vy > -3.5)) {
        p.mantle = { from: { x: p.x, y: p.y, z: p.z }, to: ledge, time: 0 };
        p.vx = p.vy = p.vz = p.buffer = p.coyote = 0;
        p.grounded = false;
        run.events.push('climb');
        return;
      }
      if (p.grounded || p.coyote > 0) {
        p.vy = 8.15;
        p.grounded = false;
        p.coyote = p.buffer = 0;
        run.events.push('jump');
      }
    }

    const speed = input.sprint ? 8.8 : 5.25;
    const response = p.grounded ? 16 : 5.1;
    const acceleration = 1 - Math.exp(-response * dt);
    p.vx = mix(p.vx, x/length * speed, acceleration);
    p.vz = mix(p.vz, z/length * speed, acceleration);

    const prevY = p.y;
    const prevGrounded = p.grounded;
    moveHorizontal(run, dt);
    p.vy -= (p.vy > 0 && !input.jumpHeld ? 33 : 22) * dt;
    p.y += p.vy * dt;

    const surface = p.vy <= 0 && run.surfaces.find(s =>
      prevY >= s.top - 0.055 && p.y <= s.top && inside(s, p.x, p.z, 0.13));
    if (surface) {
      if (!prevGrounded && p.vy < -3) run.events.push('land');
      groundPlayer(run, surface);
      p.stride += Math.hypot(p.vx, p.vz) * dt * 0.87;
      const nextStep = Math.floor(p.stride * 2);
      if (nextStep > p.lastStep) {
        p.lastStep = nextStep;
        run.events.push('step');
      }
    } else {
      p.grounded = false;
      p.surface = '';
      p.coyote = Math.max(0, p.coyote - dt);
    }
  }

  function update(run, input, dt = STEP) {
    if (run.stage === 'won') {
      run.ending = Math.min(run.ending + dt, 4);
      return;
    }
    if (run.stage !== 'playing') return;
    run.elapsed += dt;
    run.water = floodLevel(run.elapsed, run.duration);
    moveHoist(run, dt);
    movePlayer(run, input, dt);
    const p = run.player;

    if (run.elapsed >= run.duration || p.y < run.water - 0.09) {
      run.stage = 'lost';
      run.result = run.elapsed >= run.duration ? 'The tram left the station.' : 'The current swept you off the route.';
      run.events.push('lose');
      return;
    }
    if (!input.usePressed) return;
    if (nearTram(p)) {
      run.stage = 'won';
      run.events.push('win');
    } else if (p.surface === 'hoist' && run.hoist.phase === 'near') {
      run.hoist.cycle = 0;
      run.hoist.phase = 'out';
      run.events.push('hoist');
    }
  }

  return { MODES, STEP, SPAWN, TRAM, HOIST, platforms, clamp, mix, createRun, begin, nearTram, waypoint, hint, update };
})();
