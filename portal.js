(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const TILES = [
    { key: 'input.*', href: 'input.html', icon: 'fa-pen-to-square', title: 'Input Training', text: 'Pengajuan, approval, penjadwalan, biaya, ikatan dinas, dan sertifikat.' },
    { key: 'mon.*', href: 'monitoring.html', icon: 'fa-chart-line', title: 'Monitoring', text: 'Pantau progres PKP, training, pengajuan dana, ikatan dinas, dan sertifikat.' },
    { key: 'admin', href: 'admin.html', icon: 'fa-user-shield', title: 'Admin', text: 'Atur siapa boleh membuka menu apa.' },
  ];

  function render(user) {
    $('user-name').textContent = user.nama || user.email;
    $('user-initial').textContent = (user.nama || user.email).slice(0, 2).toUpperCase();
    $('hello').textContent = user.nama || user.email;
    const tiles = TILES.filter((t) => Api.hasMenu(user, t.key));
    $('cards').innerHTML = tiles.length
      ? tiles
          .map(
            (t) =>
              '<a class="card tile" href="' + t.href + '"><div class="tile__icon"><i class="fas ' + t.icon + '"></i></div>' +
              '<h3>' + UI.esc(t.title) + '</h3><p>' + UI.esc(t.text) + '</p><span class="tile__go">Buka <i class="fas fa-arrow-right"></i></span></a>',
          )
          .join('')
      : '<div class="card empty" style="grid-column:1/-1">Akun Anda belum memiliki akses menu. Hubungi Admin.</div>';
  }

  function changePassword() {
    const m = UI.modal(
      'Ganti password',
      '<div class="alert" id="pw-alert" hidden></div>' +
        '<div class="alert alert--ok" id="pw-ok" hidden>Password berhasil diganti.</div>' +
        '<div class="field"><label for="pw-old">Password lama</label><input class="input" id="pw-old" type="password" autocomplete="current-password" /></div>' +
        '<div class="field"><label for="pw-new">Password baru (minimal 8 karakter)</label><input class="input" id="pw-new" type="password" autocomplete="new-password" /></div>' +
        '<div class="field"><label for="pw-new2">Ulangi password baru</label><input class="input" id="pw-new2" type="password" autocomplete="new-password" /></div>' +
        '<div class="modal__foot"><button class="btn" data-close>Tutup</button><button class="btn btn--primary" id="pw-save">Simpan</button></div>',
    );
    const q = (id) => m.el.querySelector(id);
    q('#pw-save').addEventListener('click', () => {
      const lama = q('#pw-old').value, baru = q('#pw-new').value;
      if (baru !== q('#pw-new2').value) {
        q('#pw-alert').textContent = 'Password baru dan pengulangannya tidak sama.';
        q('#pw-alert').hidden = false;
        return;
      }
      UI.run(q('#pw-save'), q('#pw-alert'), async () => {
        q('#pw-ok').hidden = true;
        await Api.call('auth', { action: 'changePassword', lama, baru });
        q('#pw-ok').hidden = false;
        ['#pw-old', '#pw-new', '#pw-new2'].forEach((s) => (q(s).value = ''));
      });
    });
  }

  const user = Api.requireLogin();
  render(user);
  Api.refreshUser().then((u) => u && render(u)).catch(() => {});

  $('user-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    $('user-menu').hidden = !$('user-menu').hidden;
  });
  document.addEventListener('click', () => ($('user-menu').hidden = true));
  $('btn-pass').addEventListener('click', changePassword);
  $('btn-logout').addEventListener('click', Api.logout);
})();
