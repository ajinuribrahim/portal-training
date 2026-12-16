(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);

  // Harus sama dengan MENUS dan ROLE_PRESETS di backend/auth/Auth.gs
  const GROUPS = [
    { title: 'Input Training', items: [['input.pengajuan', 'Pengajuan'], ['input.approval', 'Approval'], ['input.jadwal', 'Penjadwalan'], ['input.biaya', 'Biaya'], ['input.idb', 'Ikatan Dinas'], ['input.sertif', 'Sertifikat'], ['input.data', 'Data']] },
    { title: 'Monitoring', items: [['mon.pkp', 'Monitoring PKP'], ['mon.proses', 'Proses Training'], ['mon.dana', 'Pengajuan Dana'], ['mon.ikatan', 'Ikatan Dinas'], ['mon.sertif', 'Sertifikat']] },
    { title: 'Administrasi', items: [['admin', 'Kelola pengguna (Admin)']] },
  ];
  const ALL = GROUPS.flatMap((g) => g.items.map((i) => i[0]));
  const PRESETS = {
    Admin: ALL,
    Input: ALL.filter((m) => m.startsWith('input.')),
    Monitoring: ALL.filter((m) => m.startsWith('mon.')),
  };
  const MIN_PASSWORD = 8;

  let users = [];
  Api.requireLogin('admin');

  const roleOf = (menu) => {
    const set = [...menu].sort().join();
    return Object.keys(PRESETS).find((r) => [...PRESETS[r]].sort().join() === set) || 'Kustom';
  };

  function renderRows() {
    const q = $('search').value.trim().toLowerCase();
    const list = users.filter((u) => !q || u.nama.toLowerCase().includes(q) || u.email.includes(q));
    $('rows').innerHTML = list.length
      ? list
          .map(
            (u) =>
              '<tr><td><b>' + UI.esc(u.nama) + '</b><small>' + UI.esc(u.email) + '</small></td>' +
              '<td><span class="pill pill--role">' + UI.esc(u.peran || 'Kustom') + '</span></td>' +
              '<td>' + u.menu.length + ' menu</td>' +
              '<td><span class="pill ' + (u.aktif ? 'pill--on">Aktif' : 'pill--off">Nonaktif') + '</span></td>' +
              '<td class="muted">' + UI.esc(u.login_terakhir || '-') + '</td>' +
              '<td style="white-space:nowrap"><button class="btn btn--sm" data-edit="' + UI.esc(u.email) + '">Ubah</button> ' +
              '<button class="btn btn--sm" data-reset="' + UI.esc(u.email) + '">Reset password</button></td></tr>',
          )
          .join('')
      : '<tr><td colspan="6" class="empty">Tidak ada pengguna.</td></tr>';
  }

  async function load() {
    try {
      users = await Api.call('auth', { action: 'users.list' });
      renderRows();
    } catch (e) {
      $('alert').textContent = e.message;
      $('alert').hidden = false;
    }
  }

  function editModal(user) {
    const isNew = !user;
    const u = user || { email: '', nama: '', peran: 'Kustom', menu: [], aktif: true };
    const groups = GROUPS.map(
      (g) =>
        '<div class="menu-group"><h4>' + UI.esc(g.title) + '</h4><div class="checks">' +
        g.items
          .map(([k, label]) => '<label class="check"><input type="checkbox" data-menu="' + k + '"' + (u.menu.includes(k) ? ' checked' : '') + ' /> ' + UI.esc(label) + '</label>')
          .join('') +
        '</div></div>',
    ).join('');
    const m = UI.modal(
      isNew ? 'Tambah pengguna' : 'Ubah pengguna',
      '<div class="alert" id="m-alert" hidden></div>' +
        '<div class="field"><label for="m-nama">Nama</label><input class="input" id="m-nama" value="' + UI.esc(u.nama) + '" /></div>' +
        '<div class="field"><label for="m-email">Email</label><input class="input" id="m-email" type="email" value="' + UI.esc(u.email) + '"' + (isNew ? '' : ' disabled') + ' /></div>' +
        (isNew ? '<div class="field"><label for="m-pass">Password awal (minimal ' + MIN_PASSWORD + ' karakter)</label><input class="input" id="m-pass" type="text" autocomplete="off" /></div>' : '') +
        '<div class="label" style="margin-bottom:8px">Pilihan awal peran</div>' +
        '<div class="chips">' +
        Object.keys(PRESETS).map((r) => '<button type="button" class="chip" data-role="' + r + '">' + r + '</button>').join('') +
        '<button type="button" class="chip" data-role="">Kosongkan</button></div>' +
        groups +
        '<label class="switch"><input type="checkbox" id="m-aktif"' + (u.aktif ? ' checked' : '') + ' /> Akun aktif</label>' +
        '<div class="modal__foot"><button class="btn" data-close>Batal</button><button class="btn btn--primary" id="m-save">Simpan</button></div>',
    );
    const boxes = [...m.el.querySelectorAll('[data-menu]')];
    const checked = () => boxes.filter((b) => b.checked).map((b) => b.dataset.menu);
    m.el.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-role]');
      if (!chip) return;
      const preset = PRESETS[chip.dataset.role] || [];
      boxes.forEach((b) => (b.checked = preset.includes(b.dataset.menu)));
    });
    m.el.querySelector('#m-save').addEventListener('click', () => {
      const pass = isNew ? m.el.querySelector('#m-pass').value : undefined;
      const alertEl = m.el.querySelector('#m-alert');
      if (isNew && pass.length < MIN_PASSWORD) {
        alertEl.textContent = 'Password minimal ' + MIN_PASSWORD + ' karakter.';
        alertEl.hidden = false;
        return;
      }
      UI.run(m.el.querySelector('#m-save'), alertEl, async () => {
        const menu = checked();
        await Api.call('auth', {
          action: 'users.save',
          email: m.el.querySelector('#m-email').value.trim(),
          nama: m.el.querySelector('#m-nama').value.trim(),
          peran: roleOf(menu),
          menu,
          aktif: m.el.querySelector('#m-aktif').checked,
          password: pass,
        });
        m.close();
        await load();
      });
    });
  }

  function resetModal(email) {
    const m = UI.modal(
      'Reset password',
      '<p style="margin-bottom:12px">Password baru untuk <b>' + UI.esc(email) + '</b>:</p>' +
        '<div class="alert" id="r-alert" hidden></div>' +
        '<div class="field"><input class="input" id="r-pass" type="text" autocomplete="off" placeholder="Minimal ' + MIN_PASSWORD + ' karakter" aria-label="Password baru" /></div>' +
        '<div class="modal__foot"><button class="btn" data-close>Batal</button><button class="btn btn--primary" id="r-save">Reset</button></div>',
    );
    m.el.querySelector('#r-save').addEventListener('click', () => {
      const password = m.el.querySelector('#r-pass').value;
      const alertEl = m.el.querySelector('#r-alert');
      if (password.length < MIN_PASSWORD) {
        alertEl.textContent = 'Password minimal ' + MIN_PASSWORD + ' karakter.';
        alertEl.hidden = false;
        return;
      }
      UI.run(m.el.querySelector('#r-save'), alertEl, async () => {
        await Api.call('auth', { action: 'users.resetPassword', email, password });
        m.close();
      });
    });
  }

  $('btn-add').addEventListener('click', () => editModal(null));
  $('search').addEventListener('input', renderRows);
  $('rows').addEventListener('click', (e) => {
    const edit = e.target.closest('[data-edit]');
    const reset = e.target.closest('[data-reset]');
    if (edit) editModal(users.find((u) => u.email === edit.dataset.edit));
    if (reset) resetModal(reset.dataset.reset);
  });
  load();
})();
