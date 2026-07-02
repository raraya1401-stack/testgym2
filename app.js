/* ============================================================
   FUERZA — app.js
   Toda la lógica vive acá. Los datos del plan están en data.js.
   Todo se guarda en localStorage (por eso el progreso es "por
   dispositivo": si abrís la app en otro celu/navegador, no lo ve).
   ============================================================ */

const STORAGE_KEYS = {
  weights: 'fuerza_weights_v1',      // { "dia_semana_ejercicio_set": "45" }
  completed: 'fuerza_completed_v1',  // { "dia_semana_ejercicio": true }
  restConfig: 'fuerza_restconfig_v1',// { "Activación": 45, "Núcleo de desarrollo": 90 }
  selectedWeek: 'fuerza_week_v1',
  sessions: 'fuerza_sessions_v1',    // [{date, dia, semana}]
};

const ICONS = {
  piernas: `<path d="M8 3v6l-2 12h4l2-9 2 9h4L16 9V3" stroke-width="1.6" stroke-linejoin="round"/>`,
  hombros: `<circle cx="12" cy="6" r="3" stroke-width="1.6"/><path d="M4 20c0-5 3-8 8-8s8 3 8 8" stroke-width="1.6"/>`,
  espalda: `<path d="M12 3v18M7 7c-2 2-2 5 0 7M17 7c2 2 2 5 0 7M6 17c1 2 3 3 6 3s5-1 6-3" stroke-width="1.6" fill="none"/>`,
  biceps: `<path d="M5 14c0-4 2-7 5-8 1 3 1 5 3 5s2-3 3-1c2 2 2 6-1 8-3 2-8 1-10-4z" stroke-width="1.6"/>`,
  pecho: `<path d="M12 6c-2-3-7-3-8 1-1 5 3 9 8 12 5-3 9-7 8-12-1-4-6-4-8-1z" stroke-width="1.6"/>`,
  triceps: `<path d="M6 6l6 3 6-3M6 6v9l6 3 6-3V6M6 6l6-3 6 3" stroke-width="1.6" fill="none"/>`,
  core: `<circle cx="12" cy="12" r="8" stroke-width="1.6"/><path d="M12 4v16M4 12h16" stroke-width="1.2"/>`,
};

function iconSvg(cat){
  const paths = ICONS[cat] || ICONS.core;
  return `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">${paths}</svg>`;
}

/* ---------------- storage helpers ---------------- */
function loadJSON(key, fallback){
  try{
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  }catch(e){ return fallback; }
}
function saveJSON(key, val){
  localStorage.setItem(key, JSON.stringify(val));
}

let weights = loadJSON(STORAGE_KEYS.weights, {});
let completed = loadJSON(STORAGE_KEYS.completed, {});
let restConfig = loadJSON(STORAGE_KEYS.restConfig, {});
let sessions = loadJSON(STORAGE_KEYS.sessions, []);
let selectedWeek = loadJSON(STORAGE_KEYS.selectedWeek, 1);

/* ---------------- parsing helpers ---------------- */
function parseSerie(str){
  const [setsPart, repsPart] = str.split('x');
  const sets = parseInt(setsPart, 10) || 1;
  const repsSplit = repsPart.split('-');
  let repsPerSet;
  if(repsSplit.length === sets){
    repsPerSet = repsSplit;
  } else {
    repsPerSet = new Array(sets).fill(repsPart);
  }
  return { sets, repsPerSet, raw: str };
}
function repLabel(r){
  if(r.toLowerCase() === 'hf') return 'Al fallo';
  return `${r} reps`;
}
function keyWeight(diaId, semana, exNombre, setIdx){
  return `${diaId}_${semana}_${exNombre}_${setIdx}`;
}
function keyCompleted(diaId, semana, exNombre){
  return `${diaId}_${semana}_${exNombre}`;
}

/* ---------------- navigation ---------------- */
const screens = {
  welcome: document.getElementById('screen-welcome'),
  days: document.getElementById('screen-days'),
  workout: document.getElementById('screen-workout'),
  progress: document.getElementById('screen-progress'),
  plan: document.getElementById('screen-plan'),
};
function showScreen(name){
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b=>{
    b.classList.toggle('active', b.dataset.tab === name);
  });
  window.scrollTo(0,0);
  if(name === 'progress') renderProgress();
  if(name === 'plan') renderPlanScreen();
}

document.querySelectorAll('.nav-btn').forEach(btn=>{
  btn.addEventListener('click', ()=> showScreen(btn.dataset.tab));
});

/* ---------------- welcome screen ---------------- */
function fmtDate(iso){
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('es-AR', { day:'2-digit', month:'short' });
}
function renderWelcome(){
  document.getElementById('pv-nombre').textContent = `${PLAN.nombre} ${PLAN.apellido}`;
  document.getElementById('pv-objetivo').textContent = PLAN.objetivo;
  document.getElementById('pv-sesiones').textContent = `${PLAN.sesiones}x por semana`;
  document.getElementById('pv-inicio').textContent = fmtDate(PLAN.inicio);
  document.getElementById('pv-final').textContent = fmtDate(PLAN.final);
  document.getElementById('pv-obs').textContent = PLAN.observaciones;
}
document.getElementById('btn-start').addEventListener('click', ()=> showScreen('days'));

function resetAll(){
  if(!confirm('¿Seguro que querés borrar todos tus pesos y progreso guardado? No se puede deshacer.')) return;
  localStorage.removeItem(STORAGE_KEYS.weights);
  localStorage.removeItem(STORAGE_KEYS.completed);
  localStorage.removeItem(STORAGE_KEYS.sessions);
  weights = {}; completed = {}; sessions = [];
  renderDays();
  renderProgress();
}
document.getElementById('btn-reset-all').addEventListener('click', resetAll);
document.getElementById('btn-reset-all-2').addEventListener('click', resetAll);

/* ---------------- days screen ---------------- */
function renderWeekChips(){
  const cont = document.getElementById('week-chips');
  cont.innerHTML = '';
  for(let w=1; w<=4; w++){
    const chip = document.createElement('div');
    chip.className = 'week-chip' + (w === selectedWeek ? ' active' : '');
    chip.textContent = w;
    chip.addEventListener('click', ()=>{
      selectedWeek = w;
      saveJSON(STORAGE_KEYS.selectedWeek, selectedWeek);
      renderWeekChips();
      renderDays();
    });
    cont.appendChild(chip);
  }
}

function countExercises(dia){
  return dia.secciones.reduce((sum, s)=> sum + s.ejercicios.length, 0);
}
function dayProgressLabel(dia){
  const total = countExercises(dia);
  let done = 0;
  dia.secciones.forEach(sec=>{
    sec.ejercicios.forEach(ex=>{
      if(completed[keyCompleted(dia.id, selectedWeek, ex.nombre)]) done++;
    });
  });
  return `${done}/${total} ejercicios completados`;
}

function renderDays(){
  renderWeekChips();
  const cont = document.getElementById('days-list');
  cont.innerHTML = '';
  PLAN.dias.forEach(dia=>{
    const card = document.createElement('div');
    card.className = 'day-card';
    card.innerHTML = `
      <div class="day-icon">${iconSvg(dia.categoriaIcono)}</div>
      <div class="day-info">
        <div class="day-name">${dia.titulo}</div>
        <div class="day-foco">${dia.foco}</div>
        <div class="day-meta">${dayProgressLabel(dia)}</div>
      </div>
      <div class="day-arrow">→</div>
    `;
    card.addEventListener('click', ()=> openWorkout(dia.id));
    cont.appendChild(card);
  });
}

document.getElementById('btn-back-days').addEventListener('click', ()=> showScreen('days'));

/* ---------------- workout screen ---------------- */
let currentDiaId = null;

function openWorkout(diaId){
  currentDiaId = diaId;
  const dia = PLAN.dias.find(d=>d.id === diaId);
  document.getElementById('wk-week-label').textContent = `Semana ${selectedWeek}`;
  document.getElementById('wk-day-title').textContent = dia.titulo;
  document.getElementById('wk-day-foco').textContent = dia.foco;
  renderExerciseList(dia);
  showScreen('workout');
}

function getRest(sec){
  return restConfig[sec.tipo] ?? sec.descansoDefault;
}

function renderExerciseList(dia){
  const cont = document.getElementById('exercise-list');
  cont.innerHTML = '';

  dia.secciones.forEach(sec=>{
    const divider = document.createElement('div');
    divider.className = 'section-divider';
    divider.innerHTML = `${sec.tipo} <span class="mod">· ${sec.modalidad}</span>`;
    cont.appendChild(divider);

    sec.ejercicios.forEach(ex=>{
      const serieStr = ex.semanas[selectedWeek-1];
      const parsed = parseSerie(serieStr);
      const isDone = !!completed[keyCompleted(dia.id, selectedWeek, ex.nombre)];

      const card = document.createElement('div');
      card.className = 'exercise-card' + (isDone ? ' done' : '');
      card.dataset.exName = ex.nombre;

      const setsHtml = parsed.repsPerSet.map((r, idx)=>{
        const wKey = keyWeight(dia.id, selectedWeek, ex.nombre, idx);
        const savedW = weights[wKey] || '';
        const setDone = savedW !== '';
        return `
          <div class="set-row ${setDone ? 'set-done' : ''}" data-set-idx="${idx}">
            <div class="set-dot">${idx+1}</div>
            <div class="set-target">${repLabel(r)}</div>
            <div class="set-weight">
              <input type="number" inputmode="decimal" placeholder="kg" value="${savedW}" data-weight-input data-set-idx="${idx}" />
              <span>kg</span>
            </div>
          </div>
        `;
      }).join('');

      const targetSummary = r_summary(serieStr, parsed);

      card.innerHTML = `
        <div class="ex-top">
          <div class="ex-icon">${iconSvg(ex.categoriaIcono)}</div>
          <div class="ex-info">
            <div class="ex-name">${ex.nombre}</div>
            <div class="ex-target">${parsed.sets} series · ${targetSummary}</div>
          </div>
          <div class="ex-check">✓</div>
        </div>
        <div class="ex-body">
          <div class="sets-list">${setsHtml}</div>
          <div class="ex-actions">
            <button class="btn-secondary" data-action="rest">Descansar (${getRest(sec)}s)</button>
            <button class="btn-accent" data-action="next">Siguiente ejercicio</button>
          </div>
        </div>
      `;

      card.querySelector('.ex-top').addEventListener('click', ()=>{
        card.classList.toggle('expanded');
      });

      card.querySelectorAll('[data-weight-input]').forEach(inp=>{
        inp.addEventListener('input', ()=>{
          const idx = inp.dataset.setIdx;
          const wKey = keyWeight(dia.id, selectedWeek, ex.nombre, idx);
          weights[wKey] = inp.value;
          saveJSON(STORAGE_KEYS.weights, weights);
          const row = inp.closest('.set-row');
          row.classList.toggle('set-done', inp.value !== '');
          checkExerciseCompletion(dia, ex, parsed, card);
        });
      });

      card.querySelector('[data-action="rest"]').addEventListener('click', ()=>{
        openTimer(ex.nombre, `Descanso · ${sec.tipo}`, getRest(sec));
      });
      card.querySelector('[data-action="next"]').addEventListener('click', ()=>{
        markCompleted(dia, ex);
        card.classList.remove('expanded');
        card.classList.add('done');
        goToNextCard(card);
      });

      cont.appendChild(card);
    });
  });

  logSessionView(dia.id);
}

function r_summary(serieStr, parsed){
  const repsPart = serieStr.split('x')[1];
  if(repsPart.toLowerCase() === 'hf') return 'al fallo';
  return parsed.repsPerSet.join(' / ') + ' reps';
}

function checkExerciseCompletion(dia, ex, parsed, card){
  const allFilled = parsed.repsPerSet.every((_, idx)=>{
    const wKey = keyWeight(dia.id, selectedWeek, ex.nombre, idx);
    return weights[wKey] && weights[wKey] !== '';
  });
  if(allFilled){
    markCompleted(dia, ex);
    card.classList.add('done');
  }
}

function markCompleted(dia, ex){
  completed[keyCompleted(dia.id, selectedWeek, ex.nombre)] = true;
  saveJSON(STORAGE_KEYS.completed, completed);
}

function goToNextCard(currentCard){
  const cards = Array.from(document.querySelectorAll('.exercise-card'));
  const idx = cards.indexOf(currentCard);
  const next = cards[idx+1];
  if(next){
    next.classList.add('expanded');
    next.scrollIntoView({ behavior:'smooth', block:'center' });
  }
}

function logSessionView(diaId){
  const today = new Date().toISOString().slice(0,10);
  const exists = sessions.find(s=> s.date === today && s.dia === diaId && s.semana === selectedWeek);
  if(!exists){
    sessions.push({ date: today, dia: diaId, semana: selectedWeek });
    saveJSON(STORAGE_KEYS.sessions, sessions);
  }
}

/* ---------------- timer overlay ---------------- */
const overlay = document.getElementById('timer-overlay');
const circle = document.getElementById('timer-progress-circle');
const CIRCUMFERENCE = 2 * Math.PI * 90;
circle.style.strokeDasharray = CIRCUMFERENCE;

let timerInterval = null;
let timerRemaining = 0;
let timerTotal = 0;
let timerRunning = false;

function openTimer(exerciseName, setLabel, seconds){
  document.getElementById('timer-exercise-name').textContent = exerciseName;
  document.getElementById('timer-set-label').textContent = setLabel;
  timerTotal = seconds;
  timerRemaining = seconds;
  updateTimerDisplay();
  overlay.classList.add('active');
  startTimer();
}

function updateTimerDisplay(){
  const m = Math.floor(timerRemaining/60).toString().padStart(2,'0');
  const s = Math.floor(timerRemaining%60).toString().padStart(2,'0');
  document.getElementById('timer-time').textContent = `${m}:${s}`;
  const frac = timerRemaining / timerTotal;
  circle.style.strokeDashoffset = CIRCUMFERENCE * (1-frac);
}

function startTimer(){
  timerRunning = true;
  document.getElementById('timer-toggle').textContent = '❚❚';
  clearInterval(timerInterval);
  timerInterval = setInterval(()=>{
    timerRemaining -= 1;
    if(timerRemaining <= 0){
      timerRemaining = 0;
      updateTimerDisplay();
      finishTimer();
      return;
    }
    updateTimerDisplay();
  }, 1000);
}
function pauseTimer(){
  timerRunning = false;
  document.getElementById('timer-toggle').textContent = '▶';
  clearInterval(timerInterval);
}
function finishTimer(){
  clearInterval(timerInterval);
  timerRunning = false;
  if(navigator.vibrate) navigator.vibrate([200,100,200]);
  document.getElementById('timer-set-label').textContent = '¡Descanso terminado!';
  setTimeout(()=>{ overlay.classList.remove('active'); }, 900);
}

document.getElementById('timer-toggle').addEventListener('click', ()=>{
  if(timerRunning) pauseTimer(); else startTimer();
});
document.getElementById('timer-skip').addEventListener('click', ()=>{
  clearInterval(timerInterval);
  overlay.classList.remove('active');
});
document.getElementById('timer-close').addEventListener('click', ()=>{
  clearInterval(timerInterval);
  overlay.classList.remove('active');
});

/* ---------------- progress screen ---------------- */
function renderProgress(){
  const totalSessions = sessions.length;
  const totalExercisesLogged = Object.keys(completed).length;
  document.getElementById('progress-summary').innerHTML = `
    <div class="summary-box">
      <div class="summary-num">${totalSessions}</div>
      <div class="summary-label">Sesiones</div>
    </div>
    <div class="summary-box">
      <div class="summary-num">${totalExercisesLogged}</div>
      <div class="summary-label">Ejercicios completados</div>
    </div>
  `;

  const cont = document.getElementById('progress-list');
  cont.innerHTML = '';
  let anyData = false;

  PLAN.dias.forEach(dia=>{
    dia.secciones.forEach(sec=>{
      sec.ejercicios.forEach(ex=>{
        const weekTags = [];
        for(let w=1; w<=4; w++){
          const parsed = parseSerie(ex.semanas[w-1]);
          const setWeights = parsed.repsPerSet
            .map((_, idx)=> weights[keyWeight(dia.id, w, ex.nombre, idx)])
            .filter(v=> v && v !== '');
          if(setWeights.length){
            weekTags.push(`<span class="pi-week-tag">S${w}: <strong>${setWeights.join('/')}kg</strong></span>`);
          }
        }
        if(weekTags.length){
          anyData = true;
          const item = document.createElement('div');
          item.className = 'progress-item';
          item.innerHTML = `
            <div class="pi-name">${ex.nombre} <span style="color:var(--text-faint); font-weight:400;">· ${dia.titulo}</span></div>
            <div class="pi-weeks">${weekTags.join('')}</div>
          `;
          cont.appendChild(item);
        }
      });
    });
  });

  if(!anyData){
    cont.innerHTML = `<div class="empty-state">Todavía no registraste pesos.<br/>Andá a "Entrenar" y cargá tu primer serie 💪</div>`;
  }
}

/* ---------------- plan / settings screen ---------------- */
function renderPlanScreen(){
  const card = document.getElementById('plan-detail-card');
  card.innerHTML = `
    <div class="plan-row"><span>Nombre</span><strong>${PLAN.nombre} ${PLAN.apellido}</strong></div>
    <div class="plan-row"><span>Objetivo</span><strong>${PLAN.objetivo}</strong></div>
    <div class="plan-row"><span>Sesiones / semana</span><strong>${PLAN.sesiones}</strong></div>
    <div class="plan-row"><span>Inicio</span><strong>${fmtDate(PLAN.inicio)}</strong></div>
    <div class="plan-row"><span>Final</span><strong>${fmtDate(PLAN.final)}</strong></div>
    <div class="plan-obs">${PLAN.observaciones}</div>
  `;

  const tipos = new Set();
  PLAN.dias.forEach(d=> d.secciones.forEach(s=> tipos.add(s.tipo)));
  const defaults = {};
  PLAN.dias.forEach(d=> d.secciones.forEach(s=> defaults[s.tipo] = s.descansoDefault));

  const cont = document.getElementById('rest-settings');
  cont.innerHTML = '';
  tipos.forEach(tipo=>{
    const current = restConfig[tipo] ?? defaults[tipo];
    const row = document.createElement('div');
    row.className = 'rest-row';
    row.innerHTML = `
      <div class="rest-row-label">${tipo}</div>
      <div class="rest-row-controls">
        <button class="rest-stepper-btn" data-dir="-1">−</button>
        <div class="rest-value">${current}s</div>
        <button class="rest-stepper-btn" data-dir="1">+</button>
      </div>
    `;
    let val = current;
    const valEl = row.querySelector('.rest-value');
    row.querySelectorAll('.rest-stepper-btn').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        val += parseInt(btn.dataset.dir,10) * 15;
        if(val < 15) val = 15;
        if(val > 300) val = 300;
        valEl.textContent = `${val}s`;
        restConfig[tipo] = val;
        saveJSON(STORAGE_KEYS.restConfig, restConfig);
      });
    });
    cont.appendChild(row);
  });
}

/* ---------------- init ---------------- */
renderWelcome();
renderDays();
