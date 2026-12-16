(function () {
  'use strict';
  const esc = (v) =>
    String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  // Modal sederhana. Mengembalikan {el, close}.
  function modal(title, bodyHtml) {
    const wrap = document.createElement('div');
    wrap.className = 'modal';
    wrap.innerHTML =
      '<div class="modal__box" role="dialog" aria-modal="true">' +
      '<div class="modal__head"><h3>' + esc(title) + '</h3>' +
      '<button class="icon-btn" data-close aria-label="Tutup"><i class="fas fa-xmark"></i></button></div>' +
      '<div class="modal__body">' + bodyHtml + '</div></div>';
    document.body.appendChild(wrap);
    const close = () => wrap.remove();
    wrap.addEventListener('click', (e) => {
      if (e.target === wrap || e.target.closest('[data-close]')) close();
    });
    const first = wrap.querySelector('input,button.btn');
    if (first) first.focus();
    return { el: wrap, close };
  }

  // Menjalankan aksi async pada tombol: menonaktifkan tombol dan menampilkan galat di kotak alert.
  async function run(btn, alertEl, fn) {
    if (btn.disabled) return;
    btn.disabled = true;
    if (alertEl) alertEl.hidden = true;
    try {
      return await fn();
    } catch (e) {
      if (alertEl) {
        alertEl.textContent = e.message || 'Terjadi kesalahan.';
        alertEl.hidden = false;
      }
    } finally {
      btn.disabled = false;
    }
  }

  window.UI = { esc, modal, run };
})();
