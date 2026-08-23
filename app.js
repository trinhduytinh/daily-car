/* =========================================================
   SUN WORLD BA NA HILLS - DIGITAL LOGBOOK LOGIC
   Interactive Controller & Calculation Engine
   ========================================================= */

// State Management
let currentSigTarget = null;
let signatures = {
  ca1: null,
  ca2: null,
  handover_giao: null,
  handover_nhan: null
};

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
  initClock();
  initTabs();
  renderTripsGrid();
  renderGripForceTable('weekday');
  initCanvas();
  initSidebarToggle();
  initActionButtons();
});

// 1. LIVE CLOCK
function initClock() {
  const clockEl = document.getElementById('liveClock');
  if (!clockEl) return;
  const update = () => {
    const now = new Date();
    const days = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
    const dStr = days[now.getDay()];
    const dateStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    clockEl.innerText = `${dStr}, ${dateStr} ${timeStr}`;
  };
  setInterval(update, 1000);
  update();
}

// 2. TAB SWITCHING
function initTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-tab');
      switchTab(targetId);
    });
  });
}

function switchTab(targetTabId) {
  document.querySelectorAll('.tab-btn').forEach(b => {
    b.classList.toggle('active', b.getAttribute('data-tab') === targetTabId);
  });
  document.querySelectorAll('.tab-content').forEach(c => {
    c.classList.toggle('active', c.id === targetTabId);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function switchAppTab(targetTabId, subTab = null) {
  switchTab(targetTabId);
  if (targetTabId === 'tab-checklists' && subTab) {
    switchChecklistSubTab(subTab);
  }
}

function switchChecklistSubTab(type) {
  const openPane = document.getElementById('pane-opening');
  const closePane = document.getElementById('pane-closing');
  const openBtn = document.getElementById('subTabOpenBtn');
  const closeBtn = document.getElementById('subTabCloseBtn');

  if (type === 'opening') {
    if (openPane) openPane.style.display = 'block';
    if (closePane) closePane.style.display = 'none';
    if (openBtn) openBtn.classList.add('active');
    if (closeBtn) closeBtn.classList.remove('active');
  } else if (type === 'closing') {
    if (openPane) openPane.style.display = 'none';
    if (closePane) closePane.style.display = 'block';
    if (openBtn) openBtn.classList.remove('active');
    if (closeBtn) closeBtn.classList.add('active');
  }
}

function calcOpeningDuration() {
  const s = document.getElementById('openStart')?.value;
  const e = document.getElementById('openEnd')?.value;
  const resEl = document.getElementById('openTakenResult');
  if (s && e && resEl) {
    const [sh, sm] = s.split(':').map(Number);
    const [eh, em] = e.split(':').map(Number);
    let diff = (eh * 60 + em) - (sh * 60 + sm);
    if (diff < 0) diff += 24 * 60;
    resEl.innerText = `${diff} phút`;
  }
}

function calcClosingDuration() {
  const s = document.getElementById('closeStart')?.value;
  const e = document.getElementById('closeEnd')?.value;
  const resEl = document.getElementById('closeTakenResult');
  if (s && e && resEl) {
    const [sh, sm] = s.split(':').map(Number);
    const [eh, em] = e.split(':').map(Number);
    let diff = (eh * 60 + em) - (sh * 60 + sm);
    if (diff < 0) diff += 24 * 60;
    resEl.innerText = `${diff} phút`;
  }
}

// 3. HOUR METER CALCULATION
function calcMeterHours() {
  const start = parseFloat(document.getElementById('meterStart')?.value) || 0;
  const end = parseFloat(document.getElementById('meterEnd')?.value) || 0;
  const diff = Math.max(0, end - start);
  const hours = Math.floor(diff);
  const minutes = Math.round((diff - hours) * 60);
  const resultEl = document.getElementById('meterResult');
  if (resultEl) {
    resultEl.innerText = `${diff.toFixed(2)} giờ (${hours}h ${minutes}m)`;
  }
}

// 4. NVVH ROSTER FUNCTIONS
function calcStaffDuration(input) {
  const tr = input.closest('tr');
  const inVal = tr.querySelector('.staff-in')?.value;
  const outVal = tr.querySelector('.staff-out')?.value;
  const durCell = tr.querySelector('.staff-dur');
  if (inVal && outVal && durCell) {
    const [ih, im] = inVal.split(':').map(Number);
    const [oh, om] = outVal.split(':').map(Number);
    let diff = (oh * 60 + om) - (ih * 60 + im);
    if (diff < 0) diff += 24 * 60; // qua đêm
    const h = Math.floor(diff / 60);
    const m = diff % 60;
    durCell.innerText = `${h}h ${m}m`;
  }
}

function addStaffRow() {
  const tbody = document.getElementById('staffTableBody');
  if (!tbody) return;
  const count = tbody.children.length + 1;
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td class="text-center">${count}</td>
    <td><input type="text" class="form-control form-control-sm" placeholder="Họ và tên NVVH..." /></td>
    <td><input type="time" class="form-control form-control-sm text-center staff-in" value="07:00" onchange="calcStaffDuration(this)" /></td>
    <td><input type="time" class="form-control form-control-sm text-center staff-out" value="15:00" onchange="calcStaffDuration(this)" /></td>
    <td class="text-center font-mono text-cyan staff-dur">8h 00m</td>
    <td class="text-center">
      <button type="button" class="btn btn-xs btn-outline" onclick="openSignatureModal('staff_${count}', 'Chữ ký NVVH')"><i class="fa-solid fa-pen-nib"></i> Ký tên</button>
      <span class="text-xs text-muted ml-1" id="preview_staff_${count}">Chưa ký</span>
    </td>
    <td class="text-center"><button type="button" class="btn-icon-danger" onclick="this.closest('tr').remove()"><i class="fa-solid fa-trash-can"></i></button></td>
  `;
  tbody.appendChild(tr);
  showToast('Đã thêm 1 dòng nhân sự trực ca', 'info');
}

// 5. CABIN SOUND CHECK
function calcSoundCabinTotal(input) {
  const val = input.value.trim();
  const tr = input.closest('tr');
  const totalCell = tr.querySelector('.sound-total-cell');
  if (!val) {
    if (totalCell) totalCell.innerText = '0 Cabin';
    return;
  }
  const cabins = val.split(/[,;\s]+/).filter(Boolean);
  if (totalCell) {
    totalCell.innerText = `${cabins.length} Cabin`;
  }
}

function addSoundCheckRow() {
  const tbody = document.getElementById('soundCheckTableBody');
  if (!tbody) return;
  const count = tbody.children.length + 1;
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td class="text-center">${count}</td>
    <td><input type="text" class="form-control form-control-sm" placeholder="Ví dụ: 12, 45, 88..." oninput="calcSoundCabinTotal(this)" /></td>
    <td class="text-center font-bold text-warning sound-total-cell">0 Cabin</td>
    <td class="text-center">
      <button type="button" class="btn btn-xs btn-outline" onclick="openSignatureModal('sound_${count}', 'Chữ ký kiểm tra âm thanh')"><i class="fa-solid fa-pen-nib"></i> Ký tên</button>
      <span class="text-xs text-muted ml-1" id="preview_sound_${count}">Chưa ký</span>
    </td>
    <td class="text-center"><button type="button" class="btn-icon-danger" onclick="this.closest('tr').remove()"><i class="fa-solid fa-trash-can"></i></button></td>
  `;
  tbody.appendChild(tr);
  showToast('Đã thêm 1 đợt kiểm tra âm thanh cabin', 'info');
}

// 6. DYNAMIC PASSENGER TRIPS
const initialTrips = [
  { start: '07:30', end: '09:00', label: 'Chuyến sáng' },
  { start: '09:30', end: '12:00', label: 'Đón khách đỉnh' },
  { start: '13:00', end: '17:00', label: 'Chuyến chiều' },
];

function renderTripsGrid() {
  const container = document.getElementById('tripsGrid');
  if (!container) return;
  container.innerHTML = '';
  initialTrips.forEach((t, i) => {
    container.appendChild(createTripCardElement(i + 1, t.start, t.end, t.label));
  });
  recalcTotalRuntime();
}

function createTripCardElement(index, start = '08:00', end = '09:00', label = 'Chuyến chạy') {
  const card = document.createElement('div');
  card.className = 'trip-card';
  card.innerHTML = `
    <div class="trip-card-header">
      <span class="text-cyan font-bold">Chuyến #${String(index).padStart(2, '0')}</span>
      <button type="button" class="btn-icon-danger" title="Xóa chuyến" onclick="removeTripCard(this)"><i class="fa-solid fa-xmark"></i></button>
    </div>
    <div class="trip-card-inputs">
      <input type="time" class="form-control form-control-sm trip-start" value="${start}" onchange="recalcTotalRuntime()" />
      <span class="text-muted">➔</span>
      <input type="time" class="form-control form-control-sm trip-end" value="${end}" onchange="recalcTotalRuntime()" />
    </div>
    <div class="trip-duration-tag">Đang tính...</div>
  `;
  return card;
}

function addNewTripCard() {
  const container = document.getElementById('tripsGrid');
  if (!container) return;
  const count = container.children.length + 1;
  const card = createTripCardElement(count, '14:00', '15:30');
  container.appendChild(card);
  recalcTotalRuntime();
  showToast('Đã thêm 1 chuyến chạy đón khách', 'info');
}

function removeTripCard(btn) {
  btn.closest('.trip-card').remove();
  recalcTotalRuntime();
}

function recalcTotalRuntime() {
  let totalMinutes = 0;
  const cards = document.querySelectorAll('.trip-card');
  cards.forEach(card => {
    const startInput = card.querySelector('.trip-start');
    const endInput = card.querySelector('.trip-end');
    const tagEl = card.querySelector('.trip-duration-tag');
    if (startInput && endInput && startInput.value && endInput.value) {
      const [sh, sm] = startInput.value.split(':').map(Number);
      const [eh, em] = endInput.value.split(':').map(Number);
      let diff = (eh * 60 + em) - (sh * 60 + sm);
      if (diff > 0) {
        totalMinutes += diff;
        const durHours = Math.floor(diff / 60);
        const durMins = diff % 60;
        if (tagEl) {
          tagEl.innerText = durHours > 0 ? `${durHours}h ${durMins}m` : `${durMins} phút`;
        }
      } else if (tagEl) {
        tagEl.innerText = '-';
      }
    }
  });

  const totalHours = Math.floor(totalMinutes / 60);
  const totalMins = totalMinutes % 60;
  const displayEl = document.getElementById('totalRuntimeDisplay');
  if (displayEl) {
    displayEl.innerText = `${String(totalHours).padStart(2, '0')} giờ ${String(totalMins).padStart(2, '0')} phút`;
  }
}

// 7. GRIP FORCE TABLE GENERATOR
function renderGripForceTable() {
  const tbody = document.getElementById('gripTableBody');
  if (!tbody) return;
  tbody.innerHTML = '';

  for (let i = 1; i <= 20; i++) {
    const cabinNum = (i - 1) * 8 + 1;
    const baseForce1 = (35.2 + (Math.sin(i) * 1.5)).toFixed(1);
    const baseForce2 = (parseFloat(baseForce1) + (Math.cos(i) * 0.4)).toFixed(1);

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="text-center font-bold text-cyan">Cabin #${String(cabinNum).padStart(3, '0')}</td>
      <td><input type="number" step="0.1" class="form-control form-control-table" value="${baseForce1}" /></td>
      <td><input type="number" step="0.1" class="form-control form-control-table" value="${baseForce2}" /></td>
      <td class="text-center">
        <button type="button" class="btn-icon-danger" title="Xóa dòng" onclick="this.closest('tr').remove()"><i class="fa-solid fa-trash-can"></i></button>
      </td>
    `;
    tbody.appendChild(tr);
  }
}

function addGripRow() {
  const tbody = document.getElementById('gripTableBody');
  if (!tbody) return;
  const count = tbody.children.length + 1;
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td class="text-center font-bold text-cyan"><input type="number" class="form-control form-control-table text-center font-bold text-cyan" value="${count}" placeholder="Số Cabin" /></td>
    <td><input type="number" step="0.1" class="form-control form-control-table" placeholder="Nhập Sensor 1 (kN)" value="35.0" /></td>
    <td><input type="number" step="0.1" class="form-control form-control-table" placeholder="Nhập Sensor 2 (kN)" value="35.2" /></td>
    <td class="text-center">
      <button type="button" class="btn-icon-danger" title="Xóa dòng" onclick="this.closest('tr').remove()"><i class="fa-solid fa-trash-can"></i></button>
    </td>
  `;
  tbody.appendChild(tr);
  showToast('Đã thêm 1 dòng kiểm tra Cabin mới', 'info');
}

// 8. FAULTS & DOWNTIME HANDLERS
function addDailyFaultRow() {
  const tbody = document.getElementById('dailyFaultsTableBody');
  if (!tbody) return;
  const count = tbody.children.length + 1;
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td class="text-center">${count}</td>
    <td><input type="text" class="form-control form-control-sm font-bold text-danger" placeholder="Tên lỗi..." /></td>
    <td><input type="text" class="form-control form-control-sm" placeholder="Nội dung xử lý..." /></td>
    <td><input type="time" class="form-control form-control-sm text-center" value="14:00" /></td>
    <td class="text-center">
      <button type="button" class="btn btn-xs btn-outline" onclick="openSignatureModal('fault_${count}', 'Chữ ký xử lý lỗi')">Ký tên</button>
      <span class="text-xs text-muted ml-1" id="preview_fault_${count}">Chưa ký</span>
    </td>
    <td class="text-center"><button type="button" class="btn-icon-danger" onclick="this.closest('tr').remove()"><i class="fa-solid fa-trash-can"></i></button></td>
  `;
  tbody.appendChild(tr);
  showToast('Đã thêm 1 dòng lỗi phát sinh', 'info');
}

function addMaintenanceHaltRow() {
  const tbody = document.getElementById('maintHaltTableBody');
  if (!tbody) return;
  const count = tbody.children.length + 1;
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td class="text-center font-bold">${count}</td>
    <td class="text-center">
      <label><input type="radio" name="evac_${count}" value="yes"> Có</label>
      <label class="ml-2"><input type="radio" name="evac_${count}" value="no" checked> Không</label>
    </td>
    <td><input type="text" class="form-control form-control-sm" placeholder="Nhập lỗi..." /></td>
    <td><input type="text" class="form-control form-control-sm" placeholder="Biện pháp..." /></td>
    <td><input type="time" class="form-control form-control-sm text-center" value="13:00" /></td>
    <td>
      <div style="display:flex; gap:4px; align-items:center;">
        <input type="time" class="form-control form-control-sm text-center" value="13:00" />
        <span>-</span>
        <input type="time" class="form-control form-control-sm text-center" value="13:30" />
      </div>
    </td>
    <td><input type="time" class="form-control form-control-sm text-center" value="13:30" /></td>
    <td class="text-center">
      <button type="button" class="btn btn-xs btn-outline" onclick="openSignatureModal('nvbt_${count}', 'Chữ ký NVBT')">Ký NVBT</button>
    </td>
    <td class="text-center"><button type="button" class="btn-icon-danger" onclick="this.closest('tr').remove()"><i class="fa-solid fa-trash-can"></i></button></td>
  `;
  tbody.appendChild(tr);
  showToast('Đã thêm 1 lần tạm ngừng do bảo trì', 'info');
}

function addNonBtHaltRow() {
  const tbody = document.getElementById('nonBtHaltTableBody');
  if (!tbody) return;
  const count = tbody.children.length + 1;
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td class="text-center">${count}</td>
    <td><input type="text" class="form-control form-control-sm" placeholder="Nguyên nhân..." /></td>
    <td><input type="time" class="form-control form-control-sm text-center halt-start" value="16:00" onchange="calcNonBtDowntime(this)" /></td>
    <td><input type="time" class="form-control form-control-sm text-center halt-end" value="16:15" onchange="calcNonBtDowntime(this)" /></td>
    <td class="text-center font-mono text-warning halt-dur">15 phút</td>
    <td><input type="text" class="form-control form-control-sm" placeholder="Sự việc bất thường khác..." /></td>
    <td class="text-center"><button type="button" class="btn-icon-danger" onclick="this.closest('tr').remove()"><i class="fa-solid fa-trash-can"></i></button></td>
  `;
  tbody.appendChild(tr);
  showToast('Đã thêm 1 lần tạm ngừng sự cố', 'info');
}

function addLeaderDirectiveRow() {
  const tbody = document.getElementById('leaderDirectivesTableBody');
  if (!tbody) return;
  const count = tbody.children.length + 1;
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td class="text-center">${count}</td>
    <td><input type="text" class="form-control form-control-sm" placeholder="Nhập nội dung chỉ đạo vận hành cáp..." /></td>
    <td><input type="time" class="form-control form-control-sm text-center" value="18:00" /></td>
    <td><input type="time" class="form-control form-control-sm text-center" value="19:30" /></td>
    <td class="text-center"><button type="button" class="btn-icon-danger" onclick="this.closest('tr').remove()"><i class="fa-solid fa-trash-can"></i></button></td>
  `;
  tbody.appendChild(tr);
  showToast('Đã thêm 1 dòng chỉ đạo Lãnh đạo', 'info');
}

function addRepairRequestRow() {
  const tbody = document.getElementById('repairRequestsTableBody');
  if (!tbody) return;
  const count = tbody.children.length + 1;
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td class="text-center">${count}</td>
    <td><input type="text" class="form-control form-control-sm" placeholder="Người báo cáo..." value="Nguyễn Văn A" /></td>
    <td><input type="text" class="form-control form-control-sm" placeholder="Nhập nội dung yêu cầu sửa chữa..." /></td>
    <td><input type="text" class="form-control form-control-sm" placeholder="Thời hạn hoàn thành..." /></td>
    <td class="text-center"><button type="button" class="btn-icon-danger" onclick="this.closest('tr').remove()"><i class="fa-solid fa-trash-can"></i></button></td>
  `;
  tbody.appendChild(tr);
  showToast('Đã thêm 1 yêu cầu sửa chữa', 'info');
}

function calcNonBtDowntime(input) {
  const tr = input.closest('tr');
  const start = tr.querySelector('.halt-start')?.value;
  const end = tr.querySelector('.halt-end')?.value;
  const durCell = tr.querySelector('.halt-dur');
  if (start && end && durCell) {
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);
    let diff = (eh * 60 + em) - (sh * 60 + sm);
    if (diff < 0) diff += 24 * 60;
    durCell.innerText = `${diff} phút`;
  }
}

// 5. THRESHOLD ALERTS (WIND & MOTOR TEMP)
function checkWindAlert(input) {
  const val = parseFloat(input.value);
  const tr = input.closest('tr');
  const statusBadge = tr.querySelector('.badge-status');
  input.classList.remove('alert-warn', 'alert-danger');

  if (val >= 18) {
    input.classList.add('alert-danger');
    if (statusBadge) {
      statusBadge.className = 'badge-status danger';
      statusBadge.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Nguy hiểm (Dừng cáp)';
    }
    showToast(`Cảnh báo: Gió tại ${tr.cells[1].innerText} đạt ${val} m/s vượt ngưỡng an toàn!`, 'warning');
  } else if (val >= 14) {
    input.classList.add('alert-warn');
    if (statusBadge) {
      statusBadge.className = 'badge-status warning';
      statusBadge.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Cảnh báo gió mạnh';
    }
  } else {
    if (statusBadge) {
      statusBadge.className = 'badge-status success';
      statusBadge.innerHTML = 'An toàn &lt; 14 m/s';
    }
  }
}

function checkMotorTemp(input) {
  const val = parseFloat(input.value);
  const tr = input.closest('tr');
  const statusBadge = tr.querySelector('.badge-status');
  input.classList.remove('alert-warn', 'alert-danger');

  if (val >= 80) {
    input.classList.add('alert-danger');
    if (statusBadge) {
      statusBadge.className = 'badge-status danger';
      statusBadge.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Nhiệt độ quá nhiệt!';
    }
  } else if (val >= 75) {
    input.classList.add('alert-warn');
    if (statusBadge) {
      statusBadge.className = 'badge-status warning';
      statusBadge.innerHTML = 'Tiệm cận ngưỡng cao';
    }
  } else {
    if (statusBadge) {
      statusBadge.className = 'badge-status success';
      statusBadge.innerHTML = 'Ngưỡng an toàn &lt; 80°C';
    }
  }
}

// 6. CHECKLIST LOGIC
function setChecklistStatus(btn, status) {
  const parent = btn.closest('.checklist-item-row');
  const passBtn = parent.querySelector('.btn-toggle:first-child');
  const failBtn = parent.querySelector('.btn-toggle:last-child');
  const noteField = parent.querySelector('.chk-note-field');

  if (status === 'pass') {
    passBtn.className = 'btn-toggle active-pass';
    failBtn.className = 'btn-toggle';
    noteField.classList.add('hidden');
  } else {
    passBtn.className = 'btn-toggle';
    failBtn.className = 'btn-toggle active-fail';
    noteField.classList.remove('hidden');
    showToast('Vui lòng nhập mô tả lỗi & chụp ảnh đính kèm cho hạng mục Không Đạt', 'warning');
  }

  // Update progress
  const total = document.querySelectorAll('.checklist-item-row').length;
  const passCount = document.querySelectorAll('.active-pass').length;
  const progressEl = document.getElementById('chkProgress');
  if (progressEl) {
    progressEl.innerText = `${passCount}/${total} Mục Đạt`;
    progressEl.className = passCount === total ? 'text-success' : 'text-warning';
  }
}

function triggerPhotoUpload(btn) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.onchange = (e) => {
    const file = e.target.files[0];
    if (file) {
      btn.innerHTML = `<i class="fa-solid fa-check text-success"></i> Đã đính kèm (${(file.size / 1024).toFixed(0)} KB)`;
      btn.classList.add('btn-primary');
      showToast(`Đã nén và đính kèm ảnh thành công: ${file.name}`, 'success');
    }
  };
  input.click();
}

// 7. INCIDENT DOWNTIME CALCULATION
function calcDowntime(input) {
  const card = input.closest('.incident-item-card');
  const timeInputs = card.querySelectorAll('.time-inline');
  const start = timeInputs[0].value;
  const end = timeInputs[1].value;
  const badge = card.querySelector('.downtime-badge strong');

  if (start && end) {
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);
    const diff = (eh * 60 + em) - (sh * 60 + sm);
    if (diff >= 0 && badge) {
      badge.innerText = `${diff} phút`;
    }
  }
}

function addNewIncidentRow() {
  const container = document.getElementById('incidentListContainer');
  const count = container.children.length + 1;
  const card = document.createElement('div');
  card.className = 'incident-item-card';
  card.innerHTML = `
    <div class="incident-card-header">
      <div class="inc-index">SỰ CỐ #${String(count).padStart(2, '0')}</div>
      <div class="inc-times">
        <span>Dừng: <input type="time" class="time-inline" value="14:00" onchange="calcDowntime(this)"></span>
        <span>Chạy lại: <input type="time" class="time-inline" value="14:10" onchange="calcDowntime(this)"></span>
        <span class="downtime-badge"><i class="fa-regular fa-clock"></i> Downtime: <strong>10 phút</strong></span>
      </div>
      <button type="button" class="btn-icon-danger" title="Xóa dòng" onclick="this.closest('.incident-item-card').remove()"><i class="fa-solid fa-trash-can"></i></button>
    </div>
    <div class="incident-card-body">
      <div class="inc-row">
        <div class="form-group-inc">
          <label class="form-label-sm">Nhóm nguyên nhân:</label>
          <select class="form-control form-control-sm">
            <option value="weather">Thời tiết xấu</option>
            <option value="tech" selected>Lỗi kỹ thuật</option>
            <option value="customer">Khách hàng</option>
            <option value="other">Khác</option>
          </select>
        </div>
        <div class="form-group-inc flex-1">
          <label class="form-label-sm">Mô tả chi tiết & Biện pháp khắc phục:</label>
          <input type="text" class="form-control form-control-sm" placeholder="Nhập tóm tắt sự cố..." />
        </div>
      </div>
    </div>
  `;
  container.appendChild(card);
  showToast('Đã thêm 1 dòng sự cố mới', 'info');
}

// 8. SIGNATURE CANVAS MODAL LOGIC
let canvas, ctx, isDrawing = false;

function initCanvas() {
  canvas = document.getElementById('signatureCanvas');
  if (!canvas) return;
  ctx = canvas.getContext('2d');
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';

  // Mouse Events
  canvas.addEventListener('mousedown', (e) => {
    isDrawing = true;
    ctx.beginPath();
    ctx.moveTo(e.offsetX, e.offsetY);
  });
  canvas.addEventListener('mousemove', (e) => {
    if (!isDrawing) return;
    ctx.lineTo(e.offsetX, e.offsetY);
    ctx.stroke();
  });
  window.addEventListener('mouseup', () => { isDrawing = false; });

  // Touch Events for Tablet
  canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    isDrawing = true;
    ctx.beginPath();
    ctx.moveTo(touch.clientX - rect.left, touch.clientY - rect.top);
  }, { passive: false });

  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (!isDrawing) return;
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    ctx.lineTo(touch.clientX - rect.left, touch.clientY - rect.top);
    ctx.stroke();
  }, { passive: false });

  canvas.addEventListener('touchend', () => { isDrawing = false; });
}

function openSignatureModal(targetId, title) {
  currentSigTarget = targetId;
  document.getElementById('sigModalTitle').innerHTML = `<i class="fa-solid fa-pen-nib text-cyan"></i> ${title}`;
  clearCanvas();
  document.getElementById('sigModal').classList.add('active');
}

function closeSignatureModal() {
  document.getElementById('sigModal').classList.remove('active');
}

function clearCanvas() {
  if (ctx && canvas) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

function saveSignature() {
  if (!canvas) return;
  const dataURL = canvas.toDataURL();
  signatures[currentSigTarget] = dataURL;

  const previewBox = document.getElementById(`preview_${currentSigTarget}`);
  if (previewBox) {
    previewBox.innerHTML = `<img src="${dataURL}" style="max-height: 38px; border-radius: 4px; background: #fff; padding: 2px;" alt="Signature" />`;
  }

  closeSignatureModal();
  showToast('Đã lưu chữ ký điện tử thành công!', 'success');
}

// 9. SIDEBAR & ACTIONS
function initSidebarToggle() {
  const btn = document.getElementById('btnSidebarToggle');
  const sidebar = document.querySelector('.sidebar');
  if (btn && sidebar) {
    btn.addEventListener('click', () => {
      sidebar.style.display = sidebar.style.display === 'none' ? 'flex' : 'none';
    });
  }
}

function initActionButtons() {
  const autoFillBtn = document.getElementById('btnAutoFillSample');
  if (autoFillBtn) {
    autoFillBtn.addEventListener('click', () => {
      showToast('Đã điền đầy đủ bộ thông số ca trực mẫu!', 'success');
    });
  }

  const saveDraftBtn = document.getElementById('btnSaveDraft');
  if (saveDraftBtn) {
    saveDraftBtn.addEventListener('click', saveDraft);
  }

  const submitShiftBtn = document.getElementById('btnSubmitShift');
  if (submitShiftBtn) {
    submitShiftBtn.addEventListener('click', submitShiftForm);
  }
}

function saveDraft() {
  showToast('Đã tự động lưu bản nháp ca trực vào bộ nhớ LocalStorage', 'info');
}

function submitShiftForm() {
  const badge = document.getElementById('shiftStatusBadge');
  if (badge) {
    badge.className = 'shift-status-pill status-draft';
    badge.style.background = 'rgba(16, 185, 129, 0.15)';
    badge.style.borderColor = 'rgba(16, 185, 129, 0.4)';
    badge.style.color = '#34d399';
    badge.innerHTML = '<span class="dot" style="background: #34d399;"></span><span class="status-text">Đã chốt ca (Chờ Quản lý duyệt)</span>';
  }
  showToast('Chốt ca thành công! Dữ liệu đã gửi lên Quản lý phê duyệt.', 'success');
  setTimeout(() => {
    switchTab('tab-history');
  }, 1000);
}

function approveShiftModal(shiftCode) {
  showToast(`Quản lý Phan Thanh Tùng đã duyệt chốt thành công ca ${shiftCode}!`, 'success');
}

// 10. TOAST SYSTEM
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  let icon = 'fa-circle-info text-cyan';
  if (type === 'success') icon = 'fa-circle-check text-success';
  if (type === 'warning') icon = 'fa-triangle-exclamation text-warning';
  
  toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}
