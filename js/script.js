
// ── Session Helpers ──────────────────────────
function getSession() {
  try { return JSON.parse(sessionStorage.getItem('sitta_user')); } catch(e) { return null; }
}
function setSession(user) {
  sessionStorage.setItem('sitta_user', JSON.stringify(user));
}
function clearSession() {
  sessionStorage.removeItem('sitta_user');
}
function requireAuth() {
  const user = getSession();
  if (!user) { window.location.href = 'index.html'; return null; }
  return user;
}

// ── Toast ─────────────────────────────────────
function showToast(msg, type = '') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = 'toast' + (type ? ' ' + type : '');
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateY(10px)'; toast.style.transition = '0.3s'; setTimeout(() => toast.remove(), 300); }, 3000);
}

// ── Development Notification ───────────────────
function showDevNotification() {
  const existing = document.querySelector('.dev-notification');
  if (existing) existing.remove();
  const notification = document.createElement('div');
  notification.className = 'dev-notification';
  notification.innerHTML = `
    <button class="close-btn" onclick="this.parentElement.remove()">×</button>
    <strong>Website Dalam Pengembangan</strong><br>
    Fitur ini sedang dalam proses pengembangan dan akan segera tersedia.
  `;
  document.body.appendChild(notification);
  setTimeout(() => notification.remove(), 5000); 
}
// ── Greeting ─────────────────────────────────
function getGreeting() {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 11) return { text: 'Selamat Pagi', emoji: '🌤️', period: 'Pagi' };
  if (hour >= 11 && hour < 15) return { text: 'Selamat Siang', emoji: '☀️', period: 'Siang' };
  if (hour >= 15 && hour < 19) return { text: 'Selamat Sore', emoji: '🌇', period: 'Sore' };
  return { text: 'Selamat Malam', emoji: '🌙', period: 'Malam' };
}

// ── Modal Helpers ─────────────────────────────
function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('show');
}
function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('show');
}
// Close modal when clicking overlay
document.addEventListener('click', function(e) {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('show');
  }
});

// ── Navbar User Info ─────────────────────────
function renderNavUser() {
  const user = getSession();
  const nameEl = document.getElementById('nav-user-name');
  const roleEl = document.getElementById('nav-user-role');
  if (nameEl && user) nameEl.textContent = user.nama;
  if (roleEl && user) roleEl.textContent = user.role + ' — ' + user.lokasi;
}

// ── LOGOUT ───────────────────────────────────
function logout() {
  clearSession();
  window.location.href = 'index.html';
}

// ── LOGIN PAGE ───────────────────────────────
function initLogin() {
  const form = document.getElementById('login-form');
  if (!form) return;
  if (getSession()) { window.location.href = 'dashboard.html'; return; }

  form.addEventListener('submit', function(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const alertEl = document.getElementById('login-alert');

    const found = dataPengguna.find(u => u.email === email && u.password === password);
    if (found) {
      setSession(found);
      showToast('Login berhasil! Mengalihkan...', 'success');
      setTimeout(() => { window.location.href = 'dashboard.html'; }, 800);
    } else {
      alertEl.textContent = '⚠️  Email atau password yang Anda masukkan salah.';
      alertEl.classList.remove('alert-hidden');
      document.getElementById('login-password').value = '';
    }
  });

  // Lupa password modal
  document.getElementById('btn-lupa-password')?.addEventListener('click', () => openModal('modal-lupa-password'));
  document.getElementById('btn-daftar')?.addEventListener('click', () => openModal('modal-daftar'));

  // Close modals
  document.querySelectorAll('.modal-close-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      this.closest('.modal-overlay').classList.remove('show');
    });
  });

  // Forgot password submit (demo)
  document.getElementById('form-lupa-password')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const email = document.getElementById('fp-email').value;
    closeModal('modal-lupa-password');
    showToast('Link reset password telah dikirim ke ' + email, 'success');
    this.reset();
  });

  // Register submit (demo)
  document.getElementById('form-daftar')?.addEventListener('submit', function(e) {
    e.preventDefault();
    closeModal('modal-daftar');
    showToast('Permintaan pendaftaran berhasil dikirim!', 'success');
    this.reset();
  });
}

// ── DASHBOARD PAGE ───────────────────────────
function initDashboard() {
  const user = requireAuth();
  if (!user) return;
  renderNavUser();

  // Greeting
  const g = getGreeting();
  const greetingEl = document.getElementById('greeting-text');
  const greetingPeriod = document.getElementById('greeting-period');
  if (greetingEl) greetingEl.textContent = g.text + ', ' + user.nama.split(' ')[0] + '! ' + g.emoji;
  if (greetingPeriod) greetingPeriod.textContent = g.period;

  // Stats
  const totalStok = dataBahanAjar.reduce((sum, b) => sum + b.stok, 0);
  const totalJudul = dataBahanAjar.length;
  const totalDO = Object.keys(dataTracking).length;
  el('stat-total-stok') && (el('stat-total-stok').textContent = totalStok.toLocaleString('id-ID'));
  el('stat-total-judul') && (el('stat-total-judul').textContent = totalJudul);
  el('stat-total-do') && (el('stat-total-do').textContent = totalDO);

  // Render recent BA grid
  const recentGrid = document.getElementById('dashboard-recent-grid');
  if (recentGrid) {
    const recentItems = dataBahanAjar.slice(0, 4); // Show first 4 items
    recentGrid.innerHTML = recentItems.map(b => `
      <div class="book-card" style="margin:0; height: 320px;">
        <div class="book-cover" style="height:240px;">
          <img src="${b.cover}" alt="${b.namaBarang}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
          <div style="display:none; width:100%; height:100%; background: linear-gradient(135deg, var(--color-accent-light), #d4e8f5); align-items:center; justify-content:center; color:var(--color-accent); font-size:2rem;">📚</div>
        </div>
        <div class="book-info" style="padding:14px;">
          <div class="book-code">${b.kodeBarang}</div>
          <div class="book-title" style="font-size:0.9rem;">${b.namaBarang}</div>
          <div class="book-meta">
            <div class="book-stok">Stok: <strong>${b.stok.toLocaleString('id-ID')}</strong></div>
            <span class="book-type">${b.jenisBarang}</span>
          </div>
        </div>
      </div>
    `).join('');
  }
}

// ── TRACKING PAGE ─────────────────────────────
function initTracking() {
  const user = requireAuth();
  if (!user) return;
  renderNavUser();

  const form = document.getElementById('tracking-form');
  const resultEl = document.getElementById('tracking-result');

  if (!form) return;
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    const noDO = document.getElementById('no-do').value.trim();
    const alertEl = document.getElementById('tracking-alert');
    const data = dataTracking[noDO];

    if (!data) {
      alertEl.textContent = '  Nomor DO tidak ditemukan. Periksa kembali nomor Anda.';
      alertEl.classList.remove('alert-hidden');
      resultEl.classList.remove('show');
      return;
    }

    alertEl.classList.add('alert-hidden');
    renderTrackingResult(data);
    resultEl.classList.add('show');
  });

  // Example buttons
  document.querySelectorAll('.try-do').forEach(btn => {
    btn.addEventListener('click', function() {
      document.getElementById('no-do').value = this.dataset.do;
      document.getElementById('tracking-form').dispatchEvent(new Event('submit'));
    });
  });
}

function renderTrackingResult(data) {
  // Header
  el('tr-nama') && (el('tr-nama').textContent = data.nama);
  el('tr-noDO') && (el('tr-noDO').textContent = '#' + data.nomorDO);

  // Status badge
  const statusBadge = el('tr-status-badge');
  if (statusBadge) {
    const isSelesai = data.status === 'Dikirim';
    statusBadge.textContent = isSelesai ? '✓ Terkirim' : '⟳ ' + data.status;
    statusBadge.className = 'badge ' + (isSelesai ? 'badge-success' : 'badge-warning');
  }

  // Progress bar
  const fill = el('tr-progress-fill');
  if (fill) {
    fill.className = 'progress-fill ' + data.status.toLowerCase().replace(/ /g, '-');
  }

  // Info grid
  el('tr-ekspedisi') && (el('tr-ekspedisi').textContent = data.ekspedisi);
  el('tr-tanggal') && (el('tr-tanggal').textContent = formatDate(data.tanggalKirim));
  el('tr-paket') && (el('tr-paket').textContent = data.paket);
  el('tr-total') && (el('tr-total').textContent = data.total);

  // Timeline
  const timeline = el('tr-timeline');
  if (timeline) {
    timeline.innerHTML = data.perjalanan.map((p, i) => `
      <li class="timeline-item">
        <div class="timeline-dot ${i === data.perjalanan.length - 1 ? 'active' : ''}"></div>
        <div class="timeline-time">${p.waktu}</div>
        <div class="timeline-text">${p.keterangan}</div>
      </li>
    `).join('');
  }
}

// ── STOK PAGE ────────────────────────────────
function initStok() {
  const user = requireAuth();
  if (!user) return;
  renderNavUser();

  // Show add form only for admin
  const addSection = document.getElementById('add-stock-section');
  if (addSection && user.role === 'Administrator') {
    addSection.style.display = 'block';
  }

  // Render existing data
  renderStokTable();
  renderStokGrid();

//  View toggle
  document.querySelectorAll('.view-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      const view = this.dataset.view;
      el('stok-table-view').style.display = view === 'table' ? '' : 'none';
      el('stok-grid-view').style.display = view === 'grid' ? '' : 'none';
    });
  });

  // Add stock form
  const addForm = document.getElementById('add-stok-form');
  if (addForm) {
    addForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const newItem = {
        kodeLokasi: document.getElementById('add-kodeLokasi').value.trim().toUpperCase(),
        kodeBarang: document.getElementById('add-kodeBarang').value.trim().toUpperCase(),
        namaBarang: document.getElementById('add-namaBarang').value.trim(),
        jenisBarang: document.getElementById('add-jenisBarang').value,
        edisi: document.getElementById('add-edisi').value.trim(),
        stok: parseInt(document.getElementById('add-stok').value),
        cover: ''
      };

      if (!newItem.kodeLokasi || !newItem.kodeBarang || !newItem.namaBarang || isNaN(newItem.stok)) {
        showToast('Harap lengkapi semua field yang diperlukan.', 'error');
        return;
      }

      // Add to array
      dataBahanAjar.push(newItem);

      // Re-render
      renderStokTable();
      renderStokGrid();

      // Reset form
      this.reset();
      showToast('✓ Bahan ajar berhasil ditambahkan!', 'success');

      // Update stat
      const totalStok = dataBahanAjar.reduce((sum, b) => sum + b.stok, 0);
      el('stok-stat-total') && (el('stok-stat-total').textContent = totalStok.toLocaleString('id-ID'));
      el('stok-stat-judul') && (el('stok-stat-judul').textContent = dataBahanAjar.length);
    });
  }

  // Stats
  const totalStok = dataBahanAjar.reduce((sum, b) => sum + b.stok, 0);
  el('stok-stat-total') && (el('stok-stat-total').textContent = totalStok.toLocaleString('id-ID'));
  el('stok-stat-judul') && (el('stok-stat-judul').textContent = dataBahanAjar.length);

  // Search/Filter
  const searchInput = document.getElementById('stok-search');
  if (searchInput) {
    searchInput.addEventListener('input', function() {
      const q = this.value.toLowerCase();
      const rows = document.querySelectorAll('#stok-table-body tr');
      rows.forEach(row => {
        row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
      });
      const cards = document.querySelectorAll('.book-card');
      cards.forEach(card => {
        card.style.display = card.textContent.toLowerCase().includes(q) ? '' : 'none';
      });
    });
  }
}

function renderStokTable() {
  const tbody = document.getElementById('stok-table-body');
  if (!tbody) return;
  tbody.innerHTML = dataBahanAjar.map((b, idx) => `
    <tr>
      <td>${idx + 1}</td>
      <td><span class="badge badge-muted">${b.kodeLokasi}</span></td>
      <td><strong>${b.kodeBarang}</strong></td>
      <td>${b.namaBarang}</td>
      <td>${b.jenisBarang}</td>
      <td>Ed. ${b.edisi}</td>
      <td>
        <span style="font-weight:600">${b.stok.toLocaleString('id-ID')}</span>
      </td>
      <td>
        <span class="badge ${b.stok > 300 ? 'badge-success' : b.stok > 150 ? 'badge-warning' : 'badge-info'}">
          ${b.stok > 300 ? 'Tersedia' : b.stok > 150 ? 'Terbatas' : 'Menipis'}
        </span>
      </td>
      <td>
        <button class="btn btn-sm btn-secondary" onclick="hapusBahanAjar(${idx})">Hapus</button>
      </td>
    </tr>
  `).join('');
}

function renderStokGrid() {
  const grid = document.getElementById('stok-grid-body');
  if (!grid) return;
  grid.innerHTML = dataBahanAjar.map((b, idx) => `
    <div class="book-card">
      <div class="book-cover">
        <img src="${b.cover}" alt="${b.namaBarang}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
        <div style="display:none; width:100%; height:100%; background: linear-gradient(135deg, var(--color-accent-light), #d4e8f5); align-items:center; justify-content:center; color:var(--color-accent); font-size:3rem;">📚</div>
      </div>
      <div class="book-info">
        <div class="book-code">${b.kodeBarang}</div>
        <div class="book-title">${b.namaBarang}</div>
        <div class="book-meta">
          <div class="book-stok">Stok: <strong>${b.stok.toLocaleString('id-ID')}</strong></div>
          <span class="book-type">${b.jenisBarang}</span>
        </div>
      </div>
    </div>
  `).join('');
}

function hapusBahanAjar(idx) {
  if (confirm('Hapus bahan ajar "' + dataBahanAjar[idx].namaBarang + '"?')) {
    dataBahanAjar.splice(idx, 1);
    renderStokTable();
    renderStokGrid();
    showToast('Bahan ajar dihapus.', '');
    el('stok-stat-total') && (el('stok-stat-total').textContent = dataBahanAjar.reduce((s, b) => s + b.stok, 0).toLocaleString('id-ID'));
    el('stok-stat-judul') && (el('stok-stat-judul').textContent = dataBahanAjar.length);
  }
}

// ── Utilities ─────────────────────────────────
function el(id) { return document.getElementById(id); }

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

// ── Init based on page ────────────────────────
document.addEventListener('DOMContentLoaded', function() {
  const page = document.body.dataset.page;
  if (page === 'login') initLogin();
  else if (page === 'dashboard') initDashboard();
  else if (page === 'tracking') initTracking();
  else if (page === 'stok') initStok();
});
