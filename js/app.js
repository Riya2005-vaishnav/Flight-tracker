// ===== STATE =====
let flights = JSON.parse(JSON.stringify(INITIAL_FLIGHTS));
let currentFilter = 'all';
let updateIdx = 0;
let updateInterval = null;

// ===== UTILS =====
function addMinutes(time, mins) {
  const [h, m] = time.split(':').map(Number);
  const total = h * 60 + m + mins;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

function now() {
  return new Date().toLocaleTimeString('en-IN', { hour12: false });
}

function statusLabel(s) {
  return { ontime: 'On Time', delayed: 'Delayed', boarding: 'Boarding', cancelled: 'Cancelled', landed: 'Landed' }[s] || s;
}

// ===== CLOCK =====
function updateClock() {
  const el = document.getElementById('clock');
  if (el) el.textContent = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
}
setInterval(updateClock, 1000);
updateClock();

// ===== SUMMARY STATS =====
function renderSummary() {
  document.getElementById('stat-total').textContent = flights.length;
  document.getElementById('stat-ontime').textContent = flights.filter(f => f.status === 'ontime').length;
  document.getElementById('stat-delayed').textContent = flights.filter(f => f.status === 'delayed').length;
  document.getElementById('stat-boarding').textContent = flights.filter(f => f.status === 'boarding').length;
  document.getElementById('stat-landed').textContent = flights.filter(f => f.status === 'landed').length;
}

// ===== RENDER FLIGHTS =====
function renderFlights() {
  const grid = document.getElementById('flights-grid');
  if (!flights.length) {
    grid.innerHTML = `<div class="no-flights"><i class="fa-solid fa-plane-slash"></i><p>No flights tracked yet.<br>Click "Track Flight" to get started.</p></div>`;
    return;
  }

  grid.innerHTML = flights.map(f => buildCard(f)).join('');
  renderSummary();
  applyFilter();
}

function buildCard(f) {
  const delayed = f.delayMin > 0;
  const depTime = delayed
    ? `<div class="time-original">${f.dep}</div><div class="time-revised">${addMinutes(f.dep, f.delayMin)}</div>`
    : `<div class="time-normal">${f.dep}</div>`;
  const arrTime = delayed
    ? `<div class="time-original">${f.arr}</div><div class="time-revised">${addMinutes(f.arr, f.delayMin)}</div>`
    : `<div class="time-normal">${f.arr}</div>`;

  const infoText = f.delayReason
    ? `<i class="fa-solid fa-triangle-exclamation"></i> ${f.delayReason}`
    : `<i class="fa-solid fa-circle-check"></i> Gate ${f.gate} &nbsp;·&nbsp; ${f.aircraft}`;
  const infoClass = f.delayReason ? '' : ' good';

  return `
    <div class="fcard status-${f.status}" id="fc-${f.id}">
      <div class="fcard-accent"></div>
      <div class="fcard-body">
        <div class="fcard-top">
          <div>
            <div class="flight-num">${f.id}</div>
            <div class="airline-name">${f.airline}</div>
          </div>
          <span class="badge badge-${f.status}">${statusLabel(f.status)}</span>
        </div>

        <div class="fcard-route">
          <div class="airport">
            <div class="airport-code">${f.from}</div>
            <div class="airport-city">${f.fromCity}</div>
            <div class="time-block">${depTime}</div>
          </div>
          <div class="plane-mid">
            <i class="fa-solid fa-plane plane-icon"></i>
            <div class="progress-track">
              <div class="progress-fill" style="width:${f.progress}%"></div>
            </div>
            <div class="progress-pct">${f.progress}%</div>
          </div>
          <div class="airport right">
            <div class="airport-code">${f.to}</div>
            <div class="airport-city">${f.toCity}</div>
            <div class="time-block">${arrTime}</div>
          </div>
        </div>

        <div class="fcard-info${infoClass}">${infoText}</div>

        <div class="fcard-footer">
          <div class="meta-chips">
            <span class="chip"><i class="fa-solid fa-door-open"></i> ${f.gate}</span>
            <span class="chip">${f.aircraft}</span>
          </div>
          <div class="fcard-actions">
            <button class="btn-detail" onclick="openDetail('${f.id}')">Timeline</button>
            <button class="btn-remove" onclick="removeFlight('${f.id}')" aria-label="Remove flight ${f.id}">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ===== FILTER =====
function setFilter(filter, btn) {
  currentFilter = filter;
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  applyFilter();
}

function applyFilter() {
  document.querySelectorAll('.fcard').forEach(card => {
    if (currentFilter === 'all') {
      card.classList.remove('hidden');
    } else {
      const show = card.classList.contains('status-' + currentFilter);
      card.classList.toggle('hidden', !show);
    }
  });
}

// ===== ADD FLIGHT =====
function openModal() {
  document.getElementById('modal-overlay').classList.add('open');
  setTimeout(() => document.getElementById('flight-input').focus(), 100);
}

function closeModal(e) {
  if (e && e.target !== document.getElementById('modal-overlay')) return;
  document.getElementById('modal-overlay').classList.remove('open');
  document.getElementById('flight-input').value = '';
}

function quickAdd(id) {
  document.getElementById('flight-input').value = id;
  addFlight();
}

function addFlight() {
  const val = document.getElementById('flight-input').value.trim().toUpperCase();
  if (!val) return;

  if (flights.find(f => f.id === val)) {
    pushNotif(val, 'info', 'Already tracking', `Flight ${val} is already on your dashboard.`);
    closeModal();
    return;
  }

  const fromPool = FLIGHT_POOL.find(p => p.id === val);
  let newFlight;

  if (fromPool) {
    newFlight = JSON.parse(JSON.stringify(fromPool));
  } else {
    // Auto-generate a generic flight
    newFlight = {
      id: val,
      airline: 'Charter Air',
      from: 'BOM', fromCity: 'Mumbai',
      to: 'JAI', toCity: 'Jaipur',
      dep: '15:00', arr: '16:15',
      gate: 'G4', aircraft: 'ATR 72',
      status: 'ontime',
      delayMin: 0, delayReason: '', progress: 0,
      history: [
        { time: '15:00', event: 'Scheduled departure', sub: 'Mumbai — Gate G4', type: 'pending' },
        { time: '16:15', event: 'Estimated arrival', sub: 'Jaipur International Airport', type: 'pending' },
      ]
    };
  }

  flights.push(newFlight);
  document.getElementById('flight-input').value = '';
  closeModal();
  renderFlights();
  pushNotif(val, 'success', 'Now tracking', `${newFlight.airline} ${val} · ${newFlight.from} → ${newFlight.to}`);
}

// ===== REMOVE FLIGHT =====
function removeFlight(id) {
  flights = flights.filter(f => f.id !== id);
  renderFlights();
}

// ===== DETAIL MODAL =====
function openDetail(id) {
  const f = flights.find(f => f.id === id);
  if (!f) return;

  const delayed = f.delayMin > 0;
  const depDisp = delayed ? `<span style="text-decoration:line-through;opacity:.4;font-size:14px">${f.dep}</span> <span style="color:var(--amber)">${addMinutes(f.dep, f.delayMin)}</span>` : f.dep;
  const arrDisp = delayed ? `<span style="text-decoration:line-through;opacity:.4;font-size:14px">${f.arr}</span> <span style="color:var(--amber)">${addMinutes(f.arr, f.delayMin)}</span>` : f.arr;

  document.getElementById('detail-title').innerHTML = `
    <h3>${f.id} <span style="font-size:13px;font-weight:400;color:var(--text3)">${f.airline}</span></h3>
    <p>${f.fromCity} → ${f.toCity} &nbsp; <span class="badge badge-${f.status}" style="vertical-align:middle">${statusLabel(f.status)}</span></p>
  `;

  const tlHtml = f.history.map(h => `
    <div class="tl-item">
      <div style="width:20px;display:flex;justify-content:center;flex-shrink:0;padding-top:5px;">
        <div class="tl-dot ${h.type}"></div>
      </div>
      <div style="flex:1">
        <div class="tl-time">${h.time}</div>
      </div>
      <div style="flex:4">
        <div class="tl-event">${h.event}</div>
        ${h.sub ? `<div class="tl-sub">${h.sub}</div>` : ''}
      </div>
    </div>
  `).join('');

  document.getElementById('detail-body').innerHTML = `
    <div class="detail-route">
      <div>
        <div class="detail-code">${f.from}</div>
        <div class="detail-city">${f.fromCity}</div>
        <div style="margin-top:8px;font-family:var(--mono);font-size:14px">${depDisp}</div>
      </div>
      <div class="detail-arrow"><i class="fa-solid fa-plane"></i></div>
      <div class="detail-right">
        <div class="detail-code">${f.to}</div>
        <div class="detail-city">${f.toCity}</div>
        <div style="margin-top:8px;font-family:var(--mono);font-size:14px">${arrDisp}</div>
      </div>
    </div>

    <div class="detail-grid">
      <div class="detail-item">
        <div class="detail-item-label">Gate</div>
        <div class="detail-item-val">${f.gate}</div>
      </div>
      <div class="detail-item">
        <div class="detail-item-label">Aircraft</div>
        <div class="detail-item-val">${f.aircraft}</div>
      </div>
      <div class="detail-item">
        <div class="detail-item-label">Progress</div>
        <div class="detail-item-val">${f.progress}%</div>
      </div>
      <div class="detail-item">
        <div class="detail-item-label">Delay</div>
        <div class="detail-item-val" style="color:${f.delayMin > 0 ? 'var(--amber)' : 'var(--green)'}">
          ${f.delayMin > 0 ? `+${f.delayMin} min` : 'None'}
        </div>
      </div>
    </div>

    ${f.delayReason ? `
    <div class="fcard-info" style="margin-bottom:16px">
      <i class="fa-solid fa-triangle-exclamation" style="color:var(--amber)"></i>
      <span>${f.delayReason}</span>
    </div>` : ''}

    <div style="font-size:11px;color:var(--text3);font-family:var(--mono);text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px">Flight Timeline</div>
    <div class="timeline-list">${tlHtml}</div>
  `;

  document.getElementById('detail-overlay').classList.add('open');
}

function closeDetail(e) {
  if (e && e.target !== document.getElementById('detail-overlay')) return;
  document.getElementById('detail-overlay').classList.remove('open');
}

// ===== PUSH NOTIFICATIONS =====
function pushNotif(flightId, type, title, body) {
  const panel = document.getElementById('notif-panel');
  const icons = { success: 'fa-circle-check', warning: 'fa-triangle-exclamation', info: 'fa-circle-info', landed: 'fa-plane-arrival' };
  const el = document.createElement('div');
  el.className = 'notif';
  el.innerHTML = `
    <div class="notif-header">
      <i class="fa-solid ${icons[type] || 'fa-bell'} notif-icon ${type}"></i>
      ${title}
      <span class="notif-flight">${flightId}</span>
    </div>
    <div class="notif-body">${body}</div>
  `;
  panel.appendChild(el);
  setTimeout(() => {
    el.classList.add('fade-out');
    setTimeout(() => el.remove(), 400);
  }, 5500);
}

// ===== MOCK API UPDATE LOOP =====
function runUpdate() {
  if (updateIdx >= UPDATE_SCRIPTS.length) {
    clearInterval(updateInterval);
    return;
  }
  const result = UPDATE_SCRIPTS[updateIdx++](flights);
  if (result) {
    pushNotif(result.id, result.type, result.title, result.body);
    renderFlights();
  }
}

// ===== INIT =====
(function init() {
  renderFlights();
  pushNotif('System', 'success', 'Tracker live', 'Monitoring 4 flights. Real-time updates every 8 seconds.');
  updateInterval = setInterval(runUpdate, 8000);
})();
