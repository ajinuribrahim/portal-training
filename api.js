(function () {
  'use strict';
  const KEY = 'portal_training_session_v1';
  const URL_KEYS = { auth: 'AUTH_URL', input: 'INPUT_URL', monitoring: 'MONITORING_URL' };

  const err = (code, message) => Object.assign(new Error(message), { code });

  function session() {
    try {
      const s = JSON.parse(sessionStorage.getItem(KEY) || 'null');
      return s && s.token && s.exp > Date.now() ? s : null;
    } catch (e) {
      return null;
    }
  }
  function setSession(s) {
    sessionStorage.setItem(KEY, JSON.stringify(s));
  }
  function logout() {
    sessionStorage.removeItem(KEY);
    location.replace('index.html');
  }

  // key "input.*" artinya salah satu menu berawalan "input."
  function hasMenu(user, key) {
    const menu = (user && user.menu) || [];
    return key.endsWith('.*') ? menu.some((m) => m.startsWith(key.slice(0, -1))) : menu.includes(key);
  }

  async function call(backend, body) {
    const url = (window.APP_CONFIG || {})[URL_KEYS[backend]];
    if (!url || /^GANTI/.test(url)) throw err('CONFIG', 'Alamat server belum diisi di js/config.js.');
    const s = session();
    const payload = Object.assign({}, body);
    if (payload.token === undefined && s) payload.token = s.token;

    let res;
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        redirect: 'follow',
      });
    } catch (e) {
      throw err('NETWORK', 'Tidak bisa terhubung ke server. Periksa koneksi internet.');
    }
    let json;
    try {
      json = await res.json();
    } catch (e) {
      throw err('BAD_RESPONSE', 'Balasan server tidak dikenali.');
    }
    if (json.ok) return json.data;
    if (s && (json.code === 'TOKEN' || json.code === 'FORBIDDEN')) logout();
    throw err(json.code || 'ERROR', json.error || 'Terjadi kesalahan.');
  }

  function requireLogin(menuKey) {
    const s = session();
    if (!s) {
      location.replace('index.html');
      throw err('LOGIN_REQUIRED', 'Belum masuk.');
    }
    if (menuKey && !hasMenu(s.user, menuKey)) {
      location.replace('portal.html');
      throw err('NO_ACCESS', 'Tidak punya akses.');
    }
    return s.user;
  }

  async function refreshUser() {
    const s = session();
    if (!s) return null;
    const data = await call('auth', { action: 'me' });
    setSession(Object.assign({}, s, { user: data.user }));
    return data.user;
  }

  // Pengganti google.script.run untuk Tahap 2 dan 3.
  const rpc = (backend) => (fn, ...args) => call(backend, { fn, args });

  window.Api = { call, session, setSession, logout, hasMenu, requireLogin, refreshUser, rpc };
})();
