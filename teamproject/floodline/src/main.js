
(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const game = Floodline;
  const sound = createSound();
  const ui = Object.fromEntries([
    'screen','title','hud','dialog','play','trial','resume','retry','restart','menu',
    'touch','objective','cover','sound','pause','timer','water','meter','prompt',
    'radio','best','action-key','action-text','speaker','line','distance','destination',
    'dialog-kicker','dialog-title','dialog-text','score','result-detail','sector','checkpoint'
  ].map(id => [id, $(id)]));
  const bindings = {
    KeyW:'up', ArrowUp:'up', KeyS:'down', ArrowDown:'down',
    KeyA:'left', ArrowLeft:'left', KeyD:'right', ArrowRight:'right',
    ShiftLeft:'sprint', ShiftRight:'sprint', Space:'jump', KeyE:'use'
  };
  const active = new Map();
  const pulses = new Set();
  const lines = {
    start: ['MIN-JUN', 'Ji-won? I’m on the tram. Get onto the shop roof. I can see its lights.'],
    shops: ['MIN-JUN', 'Across the market. The scaffold to your right is still up. Or sprint and jump the gap on your left.'],
    junction: ['MIN-JUN', 'The street’s gone. Get on the orange hoist and press the switch. It crosses to the maintenance roof.'],
    depot: ['JI-WON', 'I’m across. I see the lights now. Going up to the station.'],
    station: ['MIN-JUN', 'I’m at the open door. The driver says we’re out of time.']
  };
  const sectors = ['Street roofs','Market district','Crane dock','Maintenance roof','Evacuation station'];
  const hints = {
    climb:['SPACE','Climb ledge'],
    jump:['SHIFT + SPACE','Sprint and jump the gap'],
    split:['','Roof gap left · Scaffold right'],
    stepOn:['','Step onto the orange hoist'],
    launch:['E','Send the hoist across'],
    ride:['','Ride to the other dock'],
    exit:['','Step off onto the maintenance roof'],
    wait:['','The hoist is returning'],
    board:['E','Board the tram']
  };
  const recordKey = 'floodline:records:v1';
  let records = readRecords();
  let run = game.createRun();
  let renderer;
  let lastHint = '';
  let lastRadio = '';
  let radioUntil = 0;
  let checkpointUntil = 0;
  let paused = false;
  let lastFrame = performance.now();
  let accumulator = 0;
  let soundUpdate = 0;
  let shownDialog = '';

  function readRecords() {
    const best = {};
    try {
      const saved = JSON.parse(localStorage.getItem(recordKey));
      for (const mode of Object.keys(game.MODES)) {
        const time = saved?.[mode];
        if (Number.isFinite(time) && time > 0 && time < game.MODES[mode].duration) best[mode] = time;
      }
    } catch {
      // Keep the game usable when a browser blocks local storage.
    }
    return best;
  }

  const formatRun = seconds => seconds.toFixed(2)+' s';
  function updateRecords() {
    const best = Object.keys(game.MODES).filter(mode => records[mode])
      .map(mode => game.MODES[mode].label+' best  '+formatRun(records[mode]));
    ui.best.hidden = best.length === 0;
    ui.best.textContent = best.join('  ·  ');
  }

  function saveBest() {
    const { mode, elapsed, retries } = run;
    if (retries || (records[mode] && elapsed >= records[mode])) return false;
    records[mode] = elapsed;
    try {
      localStorage.setItem(recordKey, JSON.stringify(records));
    } catch {
      // The current session still keeps the record.
    }
    return true;
  }

  try {
    renderer = createRenderer($('scene'),$('weather'));
  } catch (error) {
    ui.play.disabled = ui.trial.disabled = true;
    $('webgl-status').textContent = 'WebGL could not start. Open Floodline in a browser with hardware acceleration enabled.';
    console.error(error);
    return;
  }

  function clearInput() {
    active.clear();
    pulses.clear();
    ui.touch.querySelectorAll('.held').forEach(button => button.classList.remove('held'));
  }

  function start(mode, previous = null) {
    sound.start();
    run = game.createRun(mode, previous);
    game.begin(run);
    renderer.reset(run.player);
    paused = false;
    shownDialog = lastHint = lastRadio = '';
    accumulator = radioUntil = checkpointUntil = 0;
    clearInput();
    ui.prompt.hidden = ui.radio.hidden = ui.checkpoint.hidden = true;
    ui.title.hidden = ui.dialog.hidden = true;
    ui.hud.hidden = ui.touch.hidden = false;
    ui.cover.classList.remove('intro');
    ui.screen.focus();
  }

  function menu() {
    run = game.createRun();
    renderer.reset(run.player);
    paused = false;
    clearInput();
    updateRecords();
    ui.title.hidden = false;
    ui.dialog.hidden = ui.hud.hidden = ui.touch.hidden = true;
    ui.cover.classList.add('intro');
    ui.play.focus();
  }

  function showDialog(state) {
    if (state === shownDialog) return;
    shownDialog = state;
    ui.dialog.hidden = false;
    ui.touch.hidden = true;
    ui['dialog-kicker'].textContent = game.MODES[run.mode].label;
    const isPause = state === 'pause';
    const won = state === 'won';
    const canRetry = state === 'lost' && Boolean(run.checkpoint);
    ui['dialog-title'].textContent = isPause ? 'Paused' : won ? 'You made it.' : 'Missed the tram.';
    ui['dialog-text'].textContent = isPause ? 'The mission clock is paused.' : won
      ? 'Min-jun is safe. The last tram has cleared the flooded district.' : run.result;
    ui.score.hidden = ui['result-detail'].hidden = !won;
    if (won) {
      const personalBest = saveBest();
      ui.score.textContent = formatRun(run.elapsed);
      const label = personalBest ? 'Personal best' : run.retries ? 'Checkpoint clear' : 'Mission clear';
      ui['result-detail'].textContent = [label, run.route].filter(Boolean).join(' · ');
    }
    ui.resume.hidden = !isPause;
    ui.retry.hidden = !canRetry;
    ui.restart.textContent = won ? 'Play again' : 'Restart mission';
    (isPause ? ui.resume : canRetry ? ui.retry : ui.restart).focus();
  }

  function setPaused(value) {
    if (run.stage !== 'playing') return;
    paused = value;
    clearInput();
    accumulator = 0;
    if (paused) showDialog('pause');
    else {
      sound.start();
      shownDialog = '';
      ui.dialog.hidden = true;
      ui.touch.hidden = false;
      ui.screen.focus();
    }
  }

  ui.play.addEventListener('click', () => start('story'));
  ui.trial.addEventListener('click', () => start('trial'));
  ui.restart.addEventListener('click', () => start(run.mode));
  ui.retry.addEventListener('click', () => start(run.mode, run));
  ui.resume.addEventListener('click', () => setPaused(false));
  ui.pause.addEventListener('click', () => setPaused(!paused));
  ui.menu.addEventListener('click', menu);
  ui.sound.addEventListener('click', () => {
    const enabled = sound.toggle();
    ui.sound.textContent = enabled ? 'Sound on' : 'Sound off';
    ui.sound.setAttribute('aria-pressed', String(enabled));
  });

  const actions = () => new Set(active.values());
  function down(source, action) {
    if (!actions().has(action)) pulses.add(action);
    active.set(source, action);
  }

  addEventListener('keydown', event => {
    if ((event.code === 'Escape' || event.code === 'KeyP') && !event.repeat && run.stage === 'playing') {
      event.preventDefault();
      setPaused(!paused);
      return;
    }
    const action = bindings[event.code];
    if (!action || run.stage !== 'playing' || paused || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.code === 'Space' && event.target instanceof HTMLButtonElement) return;
    event.preventDefault();
    down(event.code, action);
  });
  addEventListener('keyup', event => active.delete(event.code));
  addEventListener('blur', clearInput);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !paused) setPaused(true);
  });

  document.querySelectorAll('[data-control]').forEach(button => {
    const action = button.dataset.control;
    button.addEventListener('pointerdown', event => {
      if (run.stage !== 'playing' || paused) return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      down(event.pointerId, action);
      button.classList.add('held');
    });
    for (const type of ['pointerup','pointercancel','lostpointercapture']) {
      button.addEventListener(type, event => {
        active.delete(event.pointerId);
        if (!actions().has(action)) button.classList.remove('held');
      });
    }
  });

  function readInput() {
    const held = actions();
    return {
      up:held.has('up'), down:held.has('down'), left:held.has('left'), right:held.has('right'),
      sprint:held.has('sprint'), jumpHeld:held.has('jump'),
      jumpPressed:pulses.has('jump'), usePressed:pulses.has('use')
    };
  }

  function updateHUD(now, locator) {
    const remaining = Math.max(0, Math.ceil(run.duration-run.elapsed));
    const label = Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0');
    if (ui.timer.textContent !== label) ui.timer.textContent = label;
    ui.timer.classList.toggle('warning', remaining < 20);
    const level = run.water.toFixed(1)+' m';
    if (ui.water.textContent !== level) ui.water.textContent = level;
    ui.meter.style.setProperty('--fill', Math.min(100,run.water/8.62*100)+'%');
    const sector = sectors[run.beat];
    if (ui.sector.textContent !== sector) ui.sector.textContent = sector;

    const playing = run.stage === 'playing' && !paused;
    const newHint = playing ? game.hint(run) : '';
    if (newHint !== lastHint) {
      lastHint = newHint;
      ui.prompt.hidden = !newHint;
      if (newHint) {
        const [key, text] = hints[newHint];
        ui['action-key'].textContent = key;
        ui['action-key'].hidden = !key;
        ui['action-text'].textContent = text;
      }
    }
    ui.objective.hidden = !playing || locator.hidden || newHint === 'board' || newHint === 'launch';
    if (!ui.objective.hidden) {
      ui.objective.style.left = locator.x+'%';
      ui.objective.style.top = locator.y+'%';
      if (ui.destination.textContent !== locator.name) ui.destination.textContent = locator.name;
      ui.distance.textContent = locator.distance+' m';
    }
    if (run.radio && lastRadio !== run.radio) {
      lastRadio = run.radio;
      const [speaker, line] = lines[run.radio];
      ui.speaker.textContent = speaker+' · RADIO';
      ui.line.textContent = line;
      radioUntil = now+7200;
    }
    ui.radio.hidden = !playing || now > radioUntil;
    ui.checkpoint.hidden = !playing || now > checkpointUntil;
  }

  function frame(now) {
    const dt = Math.min(.05, Math.max(0,(now-lastFrame)/1000));
    lastFrame = now;
    if (!paused && (run.stage === 'playing' || run.stage === 'won')) {
      accumulator += dt;
      while (accumulator >= game.STEP) {
        game.update(run, readInput());
        pulses.clear();
        accumulator -= game.STEP;
      }
    }
    for (const event of run.events) {
      sound.play(event);
      if (event === 'checkpoint') checkpointUntil = now+2200;
    }
    run.events.length = 0;
    if (now > soundUpdate) {
      sound.mix(Math.min(1,run.elapsed/run.duration), paused);
      soundUpdate = now+110;
    }
    const locator = renderer.render(run, now/1000, dt);
    if (run.stage !== 'ready') updateHUD(now, locator);
    if (run.stage === 'lost') showDialog('lost');
    if (run.stage === 'won' && run.ending >= 3.45) showDialog('won');
    requestAnimationFrame(frame);
  }

  updateRecords();
  requestAnimationFrame(frame);
})();
