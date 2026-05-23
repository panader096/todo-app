const DAYS_KEY = 'cctt_days';
const SESSION_KEY = 'cctt_session';

let timerInterval = null;

function getDays() {
  return JSON.parse(localStorage.getItem(DAYS_KEY) || '{}');
}

function saveDays(days) {
  localStorage.setItem(DAYS_KEY, JSON.stringify(days));
}

function getSession() {
  const s = localStorage.getItem(SESSION_KEY);
  return s ? JSON.parse(s) : null;
}

function saveSession(session) {
  if (session) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function formatClock(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map(v => String(v).padStart(2, '0')).join(':');
}

function formatDuration(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m`;
  return `${totalSeconds}s`;
}

function formatDateLabel(dateStr) {
  const date = new Date(dateStr + 'T00:00:00');
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const diffDays = Math.round((now - date) / 86400000);
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  return date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

function currentSessionElapsed() {
  const session = getSession();
  if (!session) return 0;
  return Math.floor((Date.now() - session.startTime) / 1000);
}

function updateTimerDisplay() {
  document.getElementById('timer-display').textContent = formatClock(currentSessionElapsed());
}

function updateTodayTotal() {
  const saved = getDays()[todayKey()] || 0;
  const live = currentSessionElapsed();
  document.getElementById('today-total').textContent = formatDuration(saved + live);
}

function renderDashboard() {
  const days = getDays();

  // Merge live session into today for display
  const display = { ...days };
  const session = getSession();
  if (session) {
    const t = todayKey();
    display[t] = (display[t] || 0) + currentSessionElapsed();
  }

  const entries = Object.entries(display).sort((a, b) => b[0].localeCompare(a[0]));
  const list = document.getElementById('day-list');

  if (entries.length === 0) {
    list.innerHTML = '<p class="empty">No sessions recorded yet. Start your first session above.</p>';
    return;
  }

  const maxSeconds = Math.max(...entries.map(([, s]) => s));

  list.innerHTML = entries.map(([date, seconds]) => {
    const barPct = maxSeconds > 0 ? Math.round((seconds / maxSeconds) * 100) : 0;
    return `
      <div class="day-row">
        <div class="day-label">${formatDateLabel(date)}</div>
        <div class="day-bar-wrap"><div class="day-bar" style="width:${barPct}%"></div></div>
        <div class="day-duration">${formatDuration(seconds)}</div>
      </div>`;
  }).join('');
}

function tick() {
  updateTimerDisplay();
  updateTodayTotal();
  // Refresh dashboard bar for today once per minute to keep live total accurate
  if (new Date().getSeconds() === 0) renderDashboard();
}

function startSession() {
  saveSession({ startTime: Date.now() });

  const btn = document.getElementById('toggle-btn');
  btn.textContent = 'Stop Session';
  btn.classList.replace('btn-start', 'btn-stop');
  document.getElementById('timer-section').classList.add('active');

  timerInterval = setInterval(tick, 1000);
  tick();
}

function stopSession() {
  const session = getSession();
  if (!session) return;

  const elapsed = Math.floor((Date.now() - session.startTime) / 1000);
  const days = getDays();
  const t = todayKey();
  days[t] = (days[t] || 0) + elapsed;
  saveDays(days);
  saveSession(null);

  clearInterval(timerInterval);
  timerInterval = null;

  const btn = document.getElementById('toggle-btn');
  btn.textContent = 'Start Session';
  btn.classList.replace('btn-stop', 'btn-start');
  document.getElementById('timer-section').classList.remove('active');
  document.getElementById('timer-display').textContent = '00:00:00';

  updateTodayTotal();
  renderDashboard();
}

function init() {
  document.getElementById('toggle-btn').addEventListener('click', () => {
    getSession() ? stopSession() : startSession();
  });

  // Resume active session across page reloads
  if (getSession()) {
    const btn = document.getElementById('toggle-btn');
    btn.textContent = 'Stop Session';
    btn.classList.replace('btn-start', 'btn-stop');
    document.getElementById('timer-section').classList.add('active');
    timerInterval = setInterval(tick, 1000);
    tick();
  }

  updateTodayTotal();
  renderDashboard();
}

document.addEventListener('DOMContentLoaded', init);
