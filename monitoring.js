(() => {
  'use strict';

  // ===== Utilitas =====

  const $ = (id) => document.getElementById(id);
  const PAGE_SIZE = 10;
  const MONTHS = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ];

  const esc = (v) =>
    String(v ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );

  const pct = (v, total) => (total > 0 ? +((v / total) * 100).toFixed(1) : 0);
  const debounce = (fn, ms = 150) => {
    let t;
    return (...a) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...a), ms);
    };
  };
  const has = (haystack, q) =>
    String(haystack ?? '')
      .toLowerCase()
      .includes(q);

  // ===== Warna Status =====

  const COLOR = {
    total: '#3b82f6',
    P1: '#ef4444',
    P2: '#f59e0b',
    P3: '#22c55e',
    Hrga: '#ef4444',
    Deputy: '#f59e0b',
    Gm: '#22c55e',
    Unschedule: '#f59e0b',
    Schedule: '#8b5cf6',
    Open: '#3b82f6',
    Disetujui: '#14b8a6',
    Closed: '#3b82f6',
    Hold: '#f97316',
    Cancel: '#dc2626',
    Finance: '#ef4444',
    Bayar: '#f59e0b',
    Lunas: '#22c55e',
    IdDraft: '#ef4444',
    IdKirim: '#f59e0b',
    IdKembali: '#8b5cf6',
    IdSelesai: '#22c55e',
    SertNone: '#ef4444',
    SertSoft: '#f59e0b',
    SertHard: '#8b5cf6',
    SertDone: '#22c55e',
  };
  const BAR_COLOR = { ...COLOR, Closed: '#3b82f6', Open: '#94a3b8' };
  const tone = (k) => `--tone:${COLOR[k]};--tone-ink:${COLOR[k]}`;

  const STATUS_LABEL = {
    Unschedule: 'Unschedule',
    Schedule: 'Schedule',
    Closed: 'Closed',
    P1: 'Prioritas 1',
    P2: 'Prioritas 2',
    P3: 'Prioritas 3',
    Hrga: 'HRGA Manager',
    Deputy: 'Deputy GM',
    Gm: 'GM',
    Disetujui: 'Full Approved',
    Hold: 'Hold',
    Cancel: 'Cancel',
    Open: 'Open (approval lengkap)',
    Finance: 'Diproses HR',
    Bayar: 'Proses Pembayaran',
    Lunas: 'Terbayar',
    IdDraft: 'Belum ada tanggal/file',
    IdKirim: 'Belum dikirim ke Site',
    IdKembali: 'Belum kembali ke HO',
    IdSelesai: 'Selesai',
    SertNone: 'Belum ada sama sekali',
    SertSoft: 'Belum ada Soft File',
    SertHard: 'Belum ada Hard File',
    SertDone: 'Lengkap',
  };

  const PILL_LABEL = {
    Hrga: 'Menunggu HRGA Manager',
    Deputy: 'Menunggu Deputy GM',
    Gm: 'Menunggu GM',
    Disetujui: 'Full Approved',
    Finance: 'Diproses HR',
    Bayar: 'Proses Pembayaran',
    Lunas: 'Terbayar',
    IdDraft: 'Belum ada tanggal/file',
    IdKirim: 'Belum dikirim ke Site',
    IdKembali: 'Belum kembali ke HO',
    IdSelesai: 'Selesai',
    SertNone: 'Belum ada sama sekali',
    SertSoft: 'Belum ada Soft File',
    SertHard: 'Belum ada Hard File',
    SertDone: 'Lengkap',
  };

  const VIEWS = {
    proses: {
      title: 'Training <span>Monitoring</span>',
      desc: 'Pantau progres pelaksanaan training secara real-time dan kelola setiap tahap dengan mudah.',
    },
    pkp: {
      title: 'Monitoring <span>Pengajuan Training</span>',
      desc: 'Progress Persetujuan Form PKP training karyawan secara real-time.',
    },
    dana: {
      title: 'Monitoring <span>Pengajuan Dana</span>',
      desc: 'Progres invoice training: diproses HR, proses pembayaran, sampai terbayar.',
    },
    ikatan: {
      title: 'Monitoring <span>Ikatan Dinas</span>',
      desc: 'Progres dokumen Ikatan Dinas peserta training.',
    },
    sertif: {
      title: 'Monitoring <span>Sertifikat</span>',
      desc: 'Progres penerimaan Soft File dan Hard File sertifikat di HO.',
    },
  };

  // ===== Kartu Ringkasan =====

  const CARD = {
    Unschedule: {
      k: 'Unschedule',
      title: 'Unschedule',
      icon: 'fa-calendar-xmark',
      sub: 'Belum memiliki tanggal pelaksanaan',
    },
    Schedule: { k: 'Schedule', title: 'Schedule', icon: 'fa-calendar-check', sub: 'Sudah terjadwal, belum terlaksana' },
    Closed: { k: 'Closed', title: 'Closed', icon: 'fa-circle-check', sub: 'Training Sudah Terlaksana' },
    P1: { k: 'P1', title: 'Prioritas 1', icon: 'fa-fire' },
    P2: { k: 'P2', title: 'Prioritas 2', icon: 'fa-circle-exclamation' },
    P3: { k: 'P3', title: 'Prioritas 3', icon: 'fa-leaf' },
    Disetujui: { k: 'Disetujui', title: 'Full Approved', icon: 'fa-check-double', sub: 'Penjadwalan Training' },
    Hold: { k: 'Hold', title: 'Hold', icon: 'fa-circle-pause', sub: 'Training Ditunda' },
    Cancel: { k: 'Cancel', title: 'Cancel', icon: 'fa-circle-xmark', sub: 'Training di tolak / tidak approve' },
  };

  function leadtimeHtml(c) {
    if (c.leadtime === undefined) return '';
    const value =
      c.leadtime === null ? '-' : `${c.leadtime.toLocaleString('id-ID', { maximumFractionDigits: 1 })} hari`;
    return `
        <div class="stat__lead"><span><i class="far fa-clock"></i> Rata-rata leadtime</span><b>${value}</b></div>`;
  }

  function leadtimeTotalHtml(days) {
    const value = days === null ? '-' : `${days.toLocaleString('id-ID', { maximumFractionDigits: 1 })} hari`;
    return `<div class="group__lead"><i class="far fa-clock"></i><span>Total rata-rata leadtime</span><b>${value}</b></div>`;
  }

  function statCard(c, value, total, extraCls = '') {
    return `
      <div class="stat ${extraCls}" style="${tone(c.k)}" data-filter="${c.k}" role="button" tabindex="0">
        <div class="stat__head">
          <div class="stat__icon"><i class="fas ${c.icon}"></i></div>
          <div><h4 class="stat__title">${c.title}</h4><p class="stat__sub">${c.sub}</p></div>
        </div>
        <div class="stat__foot">
          <span class="stat__value">${value}</span>
          <span class="stat__pct">${pct(value, total)}%</span>
        </div>${leadtimeHtml(c)}
      </div>`;
  }

  function groupHtml(group, n, total, opts = {}) {
    const groupTotal = group.cards.reduce((sum, c) => sum + n(c.k), 0);
    const pctBase = opts.pctBase === 'group' ? groupTotal : total;
    return `
      <div class="group" style="${tone(group.tone)}">
        <div class="group__head" data-filter="group" role="button" tabindex="0">
          <div class="stat__icon"><i class="fas ${group.icon}"></i></div>
          <div class="group__title"><h4>${group.title}</h4><p>${group.sub}</p></div>
          ${opts.leadtimeTotal === undefined ? '' : leadtimeTotalHtml(opts.leadtimeTotal)}
          ${opts.hideCount ? '' : `<div class="group__count" style="margin-right:8px;background:color-mix(in srgb, var(--tone) 16%, transparent);color:var(--tone-ink);padding:7px 16px;border-radius:999px;line-height:1;"><b style="font-size:1.05em;">${groupTotal}</b>${opts.countOnly ? '' : `<span class="stat__pct">${pct(groupTotal, total)}%</span>`}</div>`}
        </div>
        <div class="group__grid" style="--cols:${group.cards.length}">
          ${group.cards.map((c) => statCard(c, n(c.k), pctBase)).join('')}
        </div>
      </div>`;
  }

  function renderGroupedStats({
    el,
    summary,
    total,
    totalCard,
    group,
    groupOpts,
    finals,
    finalCls,
    composition,
    groupFirst = true,
  }) {
    const n = (k) => summary[k] || 0;

    const bar = composition
      .filter((k) => n(k) > 0)
      .map(
        (k) =>
          `<i style="width:${pct(n(k), total)}%;background:${BAR_COLOR[k]}" data-tip="${STATUS_LABEL[k]}|${n(k)}|${pct(n(k), total)}|${BAR_COLOR[k]}"></i>`,
      )
      .join('');

    const groupBlock = group ? groupHtml(group, n, total, groupOpts) : '';
    const finalsBlock = finals.map((c) => statCard(c, n(c.k), total, finalCls)).join('');

    $(el).innerHTML = `
      <div class="stat stat--hero" style="${tone('total')}" data-filter="all" role="button" tabindex="0">
        <div class="hero-card__main">
          <div class="stat__head">
            <div class="stat__icon"><i class="fas ${totalCard.icon}"></i></div>
            <div><h4 class="stat__title">${totalCard.title}</h4><p class="stat__sub">${totalCard.sub}</p></div>
          </div>
          <span class="stat__value">${total}</span>
        </div>
        <div class="hero-card__bar">
          <p class="hero-card__cap">Komposisi status</p>
          <div class="stackbar">${bar}</div>
        </div>
      </div>
      ${groupFirst ? groupBlock + finalsBlock : finalsBlock + groupBlock}`;
  }

  function renderProsesStats(summary, total, period = '') {
    renderGroupedStats({
      el: 'proses-stats',
      summary,
      total,
      totalCard: { title: 'Total Proses', sub: period ? `Karyawan · ${period}` : 'Seluruh karyawan', icon: 'fa-users' },
      group: {
        title: 'Prioritas Penjadwalan',
        icon: 'fa-hourglass-half',
        tone: 'Unschedule',
        sub: 'Training yang belum terlaksana (Unschedule & Schedule), dikelompokkan berdasarkan lama menunggu sejak pengajuan',
        cards: [
          { ...CARD.P1, sub: 'Lebih dari 2 bulan sejak pengajuan' },
          { ...CARD.P2, sub: 'Lebih dari 1 bulan sejak pengajuan' },
          { ...CARD.P3, sub: 'Kurang dari 1 bulan sejak pengajuan' },
        ],
      },
      groupOpts: { pctBase: 'group', countOnly: true },
      finals: [CARD.Unschedule, CARD.Schedule, { ...CARD.Closed, sub: 'Terjadwal dan telah terlaksana' }],
      finalCls: 'stat--4',
      composition: ['Closed', 'Schedule', 'Unschedule'],
      groupFirst: false,
    });
  }

  const sumLeadtime = (leadtime) => {
    const values = Object.values(leadtime).filter((v) => typeof v === 'number');
    return values.length ? values.reduce((a, b) => a + b, 0) : null;
  };

  function renderPkpStats(summary, total, leadtime = {}) {
    renderGroupedStats({
      el: 'pkp-stats',
      summary,
      total,
      totalCard: { title: 'Total Pengajuan', sub: 'Seluruh tiket permintaan training', icon: 'fa-folder-open' },
      group: {
        title: 'Progres Pengajuan',
        icon: 'fa-signature',
        tone: 'Open',
        sub: 'Tiket yang masih dalam proses persetujuan, berdasarkan tahap tanda tangan yang belum terpenuhi',
        cards: [
          {
            k: 'Hrga',
            leadtime: leadtime.Hrga ?? null,
            title: 'HRGA Manager',
            sub: 'Menunggu tanda tangan HRGA Manager',
            icon: 'fa-fire',
          },
          {
            k: 'Deputy',
            leadtime: leadtime.Deputy ?? null,
            title: 'Deputy GM',
            sub: 'Menunggu tanda tangan Deputy GM',
            icon: 'fa-circle-exclamation',
          },
          { k: 'Gm', leadtime: leadtime.Gm ?? null, title: 'GM', sub: 'Menunggu tanda tangan GM', icon: 'fa-leaf' },
        ],
      },
      groupOpts: { leadtimeTotal: sumLeadtime(leadtime) },
      finals: [CARD.Disetujui, CARD.Closed, CARD.Hold, CARD.Cancel],
      finalCls: 'stat--3',
      composition: ['Closed', 'Disetujui', 'Hrga', 'Deputy', 'Gm', 'Open', 'Hold', 'Cancel'],
    });
  }

  // ===== Tabel & Paginasi =====

  function pagerHtml(page, pages) {
    if (pages <= 1) return '';
    const btn = (label, target, extra = '') => `<button data-page="${target}" ${extra}>${label}</button>`;
    let html = btn('<i class="fas fa-chevron-left"></i>', page - 1, page === 1 ? 'disabled' : '');
    for (let i = 1; i <= pages; i++) {
      if (i === 1 || i === pages || Math.abs(i - page) <= 1) {
        html += btn(i, i, i === page ? 'class="is-active"' : '');
      } else if (i === page - 2 || i === page + 2) {
        html += '<button disabled>…</button>';
      }
    }
    return html + btn('<i class="fas fa-chevron-right"></i>', page + 1, page === pages ? 'disabled' : '');
  }

  function createTable({ body, info, pager, cols, empty, row }) {
    const state = { all: [], list: [], page: 1, sortKey: null, sortDir: 1, sortCmp: null };
    const bodyEl = $(body);

    function applySort() {
      if (state.sortCmp) state.list = state.list.slice().sort((a, b) => state.sortDir * state.sortCmp(a, b));
    }

    function render() {
      const total = state.list.length;
      if (!total) {
        bodyEl.innerHTML = `<tr><td class="empty" colspan="${cols}">${empty}</td></tr>`;
        $(info).textContent = 'Menampilkan 0 data';
        $(pager).innerHTML = '';
        return;
      }
      const pages = Math.ceil(total / PAGE_SIZE);
      state.page = Math.min(state.page, pages);
      const start = (state.page - 1) * PAGE_SIZE;
      const slice = state.list.slice(start, start + PAGE_SIZE);

      bodyEl.innerHTML = slice.map((item, i) => row(item, start + i + 1)).join('');
      $(info).textContent = `Menampilkan ${start + 1} - ${start + slice.length} dari ${total} data`;
      $(pager).innerHTML = pagerHtml(state.page, pages);
    }

    $(pager).addEventListener('click', (e) => {
      const b = e.target.closest('button[data-page]');
      if (!b || b.disabled) return;
      state.page = +b.dataset.page;
      render();
      bodyEl.closest('.card').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    return {
      bodyEl,
      load(rows) {
        state.all = rows;
        state.list = rows;
        state.page = 1;
        applySort();
        render();
      },
      filter(fn) {
        state.list = state.all.filter(fn);
        state.page = 1;
        applySort();
        render();
      },
      sortBy(key, cmp) {
        state.sortDir = state.sortKey === key ? -state.sortDir : 1;
        state.sortKey = key;
        state.sortCmp = cmp;
        applySort();
        render();
        return { key: state.sortKey, dir: state.sortDir };
      },
    };
  }

  const strCmp = (get) => (a, b) => String(get(a) ?? '').localeCompare(String(get(b) ?? ''), 'id');
  const numCmp = (get) => (a, b) => (get(a) || 0) - (get(b) || 0);

  function bindSortHeaders(theadSelector, table, comparators) {
    const ths = document.querySelectorAll(theadSelector + ' th[data-sort]');
    ths.forEach((th) => {
      th.style.cursor = 'pointer';
      th.addEventListener('click', () => {
        const key = th.dataset.sort;
        const cmp = comparators[key];
        if (!cmp) return;
        const { dir } = table.sortBy(key, cmp);
        ths.forEach((other) => {
          const icon = other.querySelector('.sort-ico');
          if (!icon) return;
          icon.className =
            other === th ? 'fas sort-ico ' + (dir === 1 ? 'fa-sort-up' : 'fa-sort-down') : 'fas fa-sort sort-ico';
        });
      });
    });
  }

  // ===== Komponen Tampilan =====

  const pill = (status) =>
    `<span class="pill pill--${esc(status).toLowerCase()}">${esc(PILL_LABEL[status] || status)}</span>`;

  function badgeClass(kategori) {
    const s = String(kategori).toLowerCase();
    if (s.includes('bnsp')) return 'badge--indigo';
    if (s.includes('plant')) return 'badge--cyan';
    if (s.includes('operation')) return 'badge--violet';
    if (s.includes('international')) return 'badge--fuchsia';
    return '';
  }

  function providerInfo(name) {
    const full = String(name || 'Internal').trim();
    const short = full.replace(/^(PT|CV)\.?\s+/i, '').split(/\s+/)[0] || full;
    const hue = ([...short].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 4) + 1;
    return { full, short, initials: short.slice(0, 2).toUpperCase(), cls: 'c' + hue };
  }

  // ===== Proses Training =====

  const prosesTable = createTable({
    body: 'proses-body',
    info: 'proses-info',
    pager: 'proses-pager',
    cols: 10,
    empty: 'Tidak ada data training ditemukan.',
    row: (t, no) => {
      const p = providerInfo(t.pic);
      const peserta =
        (t.view || t.listPeserta || [])
          .map(
            (x, i) => `
        <tr>
          <td>${i + 1}</td><td class="nowrap">${esc(x.noAtmp)}</td><td>${esc(x.nik)}</td><td>${esc(x.nama)}</td>
          <td>${esc(x.level)}</td><td>${esc(x.dept)}</td><td>${esc(x.jabatan)}</td><td>${esc(x.site)}</td>
        </tr>`,
          )
          .join('') || '<tr><td colspan="8" class="empty">Tidak ada data peserta</td></tr>';

      return `
        <tr class="row is-clickable" data-id="${t.id}">
          <td class="nowrap"><i class="fas fa-chevron-right chev"></i>${no}</td>
          <td><span class="batch-tag">${esc(t.batch)}</span></td>
          <td class="strong">${esc(t.judul)}</td>
          <td><span class="badge ${badgeClass(t.kategori)}" title="${esc(t.kategori)}">${esc(t.kategori)}</span></td>
          <td class="nowrap"><i class="far fa-calendar ico"></i>${esc(t.tglMulai)}</td>
          <td class="nowrap"><i class="fas fa-location-dot ico"></i>${esc(t.lokasi)}</td>
          <td><div class="prov" title="${esc(p.full)}"><span class="prov__chip ${p.cls}">${esc(p.initials)}</span>${esc(p.short)}</div></td>
          <td class="center">${pill(t.viewStatus || t.status)}</td>
          <td class="center strong nowrap">${t.pesertaView ?? t.pesertaTarget}</td>
          <td class="center"><button class="icon-btn" title="Detail"><i class="fas fa-ellipsis-vertical"></i></button></td>
        </tr>
        <tr class="detail" id="detail-${t.id}" hidden>
          <td colspan="10">
            <div class="detail__grid">
              <div>
                <div class="detail__h"><i class="fas fa-circle-info"></i> Informasi Training</div>
                <dl class="kv">
                  <dt>Batch</dt><dd>${esc(t.batch)}</dd>
                  <dt>Kategori</dt><dd>${esc(t.kategori)}</dd>
                  <dt>Metode</dt><dd>${esc(t.metode)}</dd>
                </dl>
                <div class="detail__h"><i class="fas fa-map-location-dot"></i> Jadwal &amp; Lokasi</div>
                <dl class="kv">
                  <dt>Tanggal</dt><dd>${esc(t.tglMulai)} – ${esc(t.tglSelesai)}</dd>
                  <dt>Lokasi</dt><dd>${esc(t.lokasi)}</dd>
                  <dt>Provider</dt><dd>${esc(t.pic)}</dd>
                </dl>
              </div>
              <div>
                <div class="detail__h"><i class="fas fa-users"></i> Daftar Peserta (${t.pesertaView ?? t.pesertaTarget} orang)</div>
                <div class="peserta">
                  <table>
                    <thead><tr><th>No</th><th>No ATMP</th><th>NIK</th><th>Nama Karyawan</th><th>Level</th><th>Departemen</th><th>Jabatan</th><th>Site</th></tr></thead>
                    <tbody>${peserta}</tbody>
                  </table>
                </div>
              </div>
            </div>
          </td>
        </tr>`;
    },
  });

  prosesTable.bodyEl.addEventListener('click', (e) => {
    const row = e.target.closest('tr.row');
    if (!row) return;
    const detail = $('detail-' + row.dataset.id);
    detail.hidden = !detail.hidden;
    row.classList.toggle('is-open', !detail.hidden);
  });

  const prosesSort = {
    batch: strCmp((t) => t.batch),
    judul: strCmp((t) => t.judul),
    kategori: strCmp((t) => t.kategori),
    tglMulai: numCmp((t) => t.timestampMulai),
    lokasi: strCmp((t) => t.lokasi),
    pic: strCmp((t) => t.pic),
    status: strCmp((t) => t.viewStatus || t.status),
    peserta: numCmp((t) => t.pesertaView ?? t.pesertaTarget),
  };

  const pesertaMatch = (filter, p) =>
    filter === 'all' ||
    (filter === 'group'
      ? p.status === 'Unschedule' || p.status === 'Schedule'
      : /^P[123]$/.test(filter)
        ? p.prioritas === filter
        : p.status === filter);

  const PROSES_STATUS_RANK = { Unschedule: 2, Schedule: 1, Closed: 0 };
  const prosesMatch = (filter, t) => (t.listPeserta || []).some((p) => pesertaMatch(filter, p));
  function applyProsesView(filter) {
    prosesRows.forEach((t) => {
      const view = (t.listPeserta || []).filter((p) => pesertaMatch(filter, p));
      t.view = view;
      t.pesertaView = view.length;
      t.viewStatus = view.reduce(
        (st, p) => (PROSES_STATUS_RANK[p.status] > PROSES_STATUS_RANK[st] ? p.status : st),
        view.length ? view[0].status : t.status,
      );
    });
  }

  let prosesRows = [];

  function inPeriod(t, year, month) {
    if (!year && !month) return true;
    if (!t.bulanMulai) return false;
    const [y, m] = t.bulanMulai.split('-');
    return (!year || y === year) && (!month || m === month);
  }

  function periodLabel(year, month) {
    if (year && month) return `${MONTHS[+month - 1]} ${year}`;
    if (year) return `Tahun ${year}`;
    if (month) return `${MONTHS[+month - 1]} (semua tahun)`;
    return '';
  }

  function fillPeriodOptions(rows) {
    const keepYear = $('proses-year').value;
    const keepMonth = $('proses-month').value;
    const years = [...new Set(rows.map((t) => (t.bulanMulai || '').slice(0, 4)).filter(Boolean))].sort();
    $('proses-year').innerHTML =
      '<option value="">Semua Tahun</option>' + years.map((y) => `<option value="${y}">${y}</option>`).join('');
    $('proses-month').innerHTML =
      '<option value="">Semua Bulan</option>' +
      MONTHS.map((m, i) => `<option value="${String(i + 1).padStart(2, '0')}">${m}</option>`).join('');
    if (years.includes(keepYear)) $('proses-year').value = keepYear;
    $('proses-month').value = keepMonth;
  }

  function fillKategoriOptions(rows) {
    const keep = $('proses-kategori').value;
    const list = [...new Set(rows.map((t) => String(t.kategori || '').trim()).filter(Boolean))].sort((a, b) =>
      a.localeCompare(b),
    );
    $('proses-kategori').innerHTML =
      '<option value="">Semua Jenis Pelatihan</option>' +
      list.map((k) => `<option value="${esc(k)}">${esc(k)}</option>`).join('');
    if (list.includes(keep)) $('proses-kategori').value = keep;
  }

  function refreshProsesSummary() {
    const year = $('proses-year').value;
    const month = $('proses-month').value;
    const summary = { Unschedule: 0, Schedule: 0, Closed: 0, P1: 0, P2: 0, P3: 0 };
    prosesRows
      .filter((t) => inPeriod(t, year, month))
      .forEach((t) =>
        t.listPeserta.forEach((p) => {
          summary[p.status]++;
          if (p.prioritas) summary[p.prioritas]++;
        }),
      );
    const total = summary.Unschedule + summary.Schedule + summary.Closed;
    renderProsesStats(summary, total, periodLabel(year, month));
    markActive('proses-stats', active.proses);
  }

  function applyProsesFilter() {
    const q = $('proses-search').value.trim().toLowerCase();
    const year = $('proses-year').value;
    const month = $('proses-month').value;
    const kategori = $('proses-kategori').value;
    applyProsesView(active.proses);
    prosesTable.filter(
      (t) =>
        prosesMatch(active.proses, t) &&
        inPeriod(t, year, month) &&
        (!kategori || t.kategori === kategori) &&
        (!q ||
          has(t.judul, q) ||
          has(t.kategori, q) ||
          has(t.pic, q) ||
          has(t.batch, q) ||
          t.listPeserta.some((p) => has(p.noAtmp, q) || has(p.nama, q) || has(p.nik, q))),
    );
  }

  function onPeriodChange() {
    refreshProsesSummary();
    applyProsesFilter();
  }

  // ===== Monitoring PKP =====

  const pkpTable = createTable({
    body: 'pkp-body',
    info: 'pkp-info',
    pager: 'pkp-pager',
    cols: 8,
    empty: 'Tidak ada pengajuan ditemukan.',
    row: (r, no) => `
      <tr class="row">
        <td class="muted">${no}</td>
        <td class="muted nowrap">${esc(r.noAtmp)}</td>
        <td><p class="person__name">${esc(r.nama)}</p><p class="person__sub">NIK: ${esc(r.nik)}</p></td>
        <td class="strong">${esc(r.training)}</td>
        <td><p class="strong">${esc(r.site)}</p><p class="person__sub">${esc(r.dept)}</p></td>
        <td class="nowrap"><i class="far fa-calendar ico"></i>${esc(r.tglPermintaan)}</td>
        <td class="nowrap">${
          r.tahapApprove
            ? `<i class="far fa-circle-check ico"></i>${esc(r.tglApprove)}<p class="person__sub">TTD ${esc(r.tahapApprove)}</p>`
            : '<span class="muted">-</span>'
        }</td>
        <td class="center">${pill(r.status)}</td>
      </tr>`,
  });

  const pkpSort = {
    noAtmp: strCmp((r) => r.noAtmp),
    nama: strCmp((r) => r.nama),
    training: strCmp((r) => r.training),
    site: strCmp((r) => r.site),
    tglPermintaan: numCmp((r) => r.timestampPermintaan),
    tglApprove: numCmp((r) => r.timestampApprove),
    status: strCmp((r) => r.status),
  };

  const PKP_PENDING = ['Hrga', 'Deputy', 'Gm'];
  const pkpMatch = (filter, status) =>
    filter === 'all' || (filter === 'group' ? PKP_PENDING.includes(status) : status === filter);

  function applyPkpFilter() {
    const q = $('pkp-search').value.trim().toLowerCase();
    pkpTable.filter(
      (r) =>
        pkpMatch(active.pkp, r.status) &&
        (!q || has(r.nama, q) || has(r.nik, q) || has(r.training, q) || has(r.noAtmp, q)),
    );
  }

  // ===== Kartu Dana, Ikatan Dinas, Sertifikat =====

  const card = (k, title, sub, icon, extra = {}) => ({ k, title, sub, icon, ...extra });
  const sumOf = (summary, keys) => keys.reduce((n, k) => n + (summary[k] || 0), 0);

  function renderDanaStats({ summary, leadtime }) {
    renderGroupedStats({
      el: 'dana-stats',
      summary,
      total: sumOf(summary, ['Finance', 'Bayar', 'Lunas']),
      totalCard: { title: 'Total Invoice', sub: 'Seluruh invoice training', icon: 'fa-file-invoice-dollar' },
      finals: [
        card('Finance', 'Diproses HR', 'Invoice sedang diproses HR', 'fa-inbox', { leadtime: leadtime.Finance ?? null }),
        card('Bayar', 'Proses Pembayaran', 'Menunggu pembayaran finance', 'fa-money-bill-wave', {
          leadtime: leadtime.Bayar ?? null,
        }),
        card('Lunas', 'Terbayar', 'Invoice sudah dibayar', 'fa-circle-check'),
      ],
      finalCls: 'stat--4',
      group: {
        title: 'Prioritas Pembayaran',
        icon: 'fa-hourglass-half',
        tone: 'Unschedule',
        sub: 'Invoice yang belum terbayar, berdasarkan sisa waktu dari hari ini ke jatuh tempo',
        cards: [
          { ...CARD.P1, sub: 'Kurang dari 1 minggu atau sudah lewat' },
          { ...CARD.P2, sub: '1 sampai 2 minggu lagi' },
          { ...CARD.P3, sub: 'Lebih dari 2 minggu lagi' },
        ],
      },
      groupOpts: { pctBase: 'group', countOnly: true },
      composition: ['Lunas', 'Finance', 'Bayar'],
      groupFirst: false,
    });
  }

  function renderIkatanStats({ summary, data, leadtime }) {
    renderGroupedStats({
      el: 'ikatan-stats',
      summary,
      total: data.length,
      totalCard: { title: 'Total Ikatan Dinas', sub: 'Seluruh data training', icon: 'fa-file-signature' },
      group: {
        title: 'Progres Dokumen',
        icon: 'fa-signature',
        tone: 'Open',
        sub: 'Dokumen yang belum selesai, berdasarkan tahap yang belum terpenuhi',
        cards: [
          card('IdDraft', 'Belum ada tanggal/file', 'Tanggal atau file belum lengkap', 'fa-file-circle-plus'),
          card('IdKirim', 'Belum dikirim ke Site', 'Dokumen siap, belum dikirim', 'fa-paper-plane', {
            leadtime: leadtime.IdKirim ?? null,
          }),
          card('IdKembali', 'Belum kembali ke HO', 'Sudah dikirim, belum diterima HO', 'fa-rotate-left', {
            leadtime: leadtime.IdKembali ?? null,
          }),
        ],
      },
      finals: [card('IdSelesai', 'Selesai', 'Sudah diterima kembali di HO', 'fa-circle-check')],
      finalCls: 'stat--12',
      composition: ['IdSelesai', 'IdDraft', 'IdKirim', 'IdKembali'],
    });
  }

  function renderSertifStats({ summary, data }) {
    renderGroupedStats({
      el: 'sertif-stats',
      summary,
      total: data.length,
      totalCard: { title: 'Total Peserta', sub: 'Seluruh data training', icon: 'fa-certificate' },
      group: {
        title: 'Sertifikat Belum Lengkap',
        icon: 'fa-hourglass-half',
        tone: 'Open',
        sub: 'Berdasarkan file sertifikat yang belum diterima HO',
        cards: [
          card('SertNone', 'Belum ada sama sekali', 'Soft File dan Hard File belum ada', 'fa-circle-xmark'),
          card('SertSoft', 'Belum ada Soft File', 'Baru Hard File yang diterima', 'fa-file-pdf'),
          card('SertHard', 'Belum ada Hard File', 'Baru Soft File yang diterima', 'fa-envelope-open-text'),
        ],
      },
      finals: [card('SertDone', 'Lengkap', 'Soft File dan Hard File sudah diterima', 'fa-circle-check')],
      finalCls: 'stat--12',
      composition: ['SertDone', 'SertNone', 'SertSoft', 'SertHard'],
    });
  }

  // ===== Tabel Dana, Ikatan Dinas, Sertifikat =====

  const rupiah = (v) => (v ? 'Rp' + Math.round(v).toLocaleString('id-ID') : '-');
  const dateCell = (v) => (v === '-' ? '<span class="muted">-</span>' : esc(v));
  const fileCell = (on) =>
    on
      ? '<span class="pill pill--closed"><i class="fas fa-check"></i> Ada</span>'
      : '<span class="muted">Belum</span>';
  function dueCell(r) {
    if (r.tempo === '-') return '<span class="muted">-</span>';
    if (!r.prioritas) return esc(r.tempo);
    const sisa = r.sisaHari < 0 ? `lewat ${-r.sisaHari} hari` : r.sisaHari === 0 ? 'hari ini' : `${r.sisaHari} hari lagi`;
    return `${esc(r.tempo)}<p class="person__sub${r.prioritas === 'P1' ? ' is-late' : ''}">${r.prioritas} · ${sisa}</p>`;
  }

  const personCells = (r) => `
    <td class="muted nowrap">${esc(r.atmp)}</td>
    <td><p class="person__name">${esc(r.nama)}</p><p class="person__sub">NIK: ${esc(r.nik)}</p></td>
    <td class="strong">${esc(r.training)}</td>
    <td><p class="strong">${esc(r.site)}</p><p class="person__sub">${esc(r.dept)}</p></td>`;

  const danaTable = createTable({
    body: 'dana-body',
    info: 'dana-info',
    pager: 'dana-pager',
    cols: 9,
    empty: 'Tidak ada data ditemukan.',
    row: (r, no) => `
      <tr class="row">
        <td class="muted">${no}</td>
        <td class="nowrap strong">${esc(r.no)}</td>
        <td><p class="strong">${esc(r.training)}</p><p class="person__sub">${esc(r.vendor)}</p></td>
        <td class="nowrap">${rupiah(r.total)}</td>
        <td class="nowrap">${dateCell(r.diterima)}</td>
        <td class="nowrap">${dateCell(r.proses)}</td>
        <td class="nowrap">${dateCell(r.bayar)}</td>
        <td class="nowrap">${dueCell(r)}</td>
        <td class="center">${pill(r.status)}</td>
      </tr>`,
  });

  const ikatanTable = createTable({
    body: 'ikatan-body',
    info: 'ikatan-info',
    pager: 'ikatan-pager',
    cols: 9,
    empty: 'Tidak ada data ditemukan.',
    row: (r, no) => `
      <tr class="row">
        <td class="muted">${no}</td>${personCells(r)}
        <td class="nowrap">${r.mulai === '-' ? '<span class="muted">-</span>' : `${esc(r.mulai)} – ${esc(r.selesai)}`}</td>
        <td class="nowrap">${dateCell(r.kirim)}</td>
        <td class="nowrap">${dateCell(r.terima)}</td>
        <td class="center">${pill(r.status)}${
          r.menunggu === null ? '' : `<p class="person__sub">${r.menunggu} hari menunggu</p>`
        }</td>
      </tr>`,
  });

  const sertifTable = createTable({
    body: 'sertif-body',
    info: 'sertif-info',
    pager: 'sertif-pager',
    cols: 9,
    empty: 'Tidak ada data ditemukan.',
    row: (r, no) => `
      <tr class="row">
        <td class="muted">${no}</td>${personCells(r)}
        <td class="nowrap">${dateCell(r.tglTraining)}</td>
        <td class="center">${fileCell(r.soft)}</td>
        <td class="center">${fileCell(r.hard)}</td>
        <td class="center">${pill(r.status)}</td>
      </tr>`,
  });

  const personSort = {
    atmp: strCmp((r) => r.atmp),
    nama: strCmp((r) => r.nama),
    training: strCmp((r) => r.training),
    site: strCmp((r) => r.site),
    status: strCmp((r) => r.status),
  };

  const STEP_VIEWS = {
    dana: {
      table: danaTable,
      stats: renderDanaStats,
      group: ['Finance', 'Bayar'],
      text: (r) => [r.no, r.training, r.vendor],
      sort: {
        no: strCmp((r) => r.no),
        training: strCmp((r) => r.training),
        total: numCmp((r) => r.total),
        diterima: numCmp((r) => r.urut),
        tempo: numCmp((r) => r.timestampTempo),
        status: strCmp((r) => r.status),
      },
    },
    ikatan: {
      table: ikatanTable,
      stats: renderIkatanStats,
      group: ['IdDraft', 'IdKirim', 'IdKembali'],
      text: (r) => [r.atmp, r.nik, r.nama, r.training, r.site],
      sort: { ...personSort, kirim: numCmp((r) => r.timestampKirim) },
    },
    sertif: {
      table: sertifTable,
      stats: renderSertifStats,
      group: ['SertNone', 'SertSoft', 'SertHard'],
      text: (r) => [r.atmp, r.nik, r.nama, r.training, r.site],
      sort: { ...personSort, tglTraining: numCmp((r) => r.urut) },
    },
  };

  function applyStepFilter(name) {
    const view = STEP_VIEWS[name];
    const filter = active[name];
    const q = $(name + '-search').value.trim().toLowerCase();
    view.table.filter(
      (r) =>
        (filter === 'all' ||
          (filter === 'group' ? view.group.includes(r.status) : r.status === filter || r.prioritas === filter)) &&
        (!q || view.text(r).some((v) => has(v, q))),
    );
  }

  // ===== Filter Kartu =====

  const active = { proses: 'all', pkp: 'all', dana: 'all', ikatan: 'all', sertif: 'all' };

  function markActive(containerId, value) {
    $(containerId)
      .querySelectorAll('[data-filter]')
      .forEach((el) => {
        const target = el.classList.contains('group__head') ? el.parentElement : el;
        target.classList.toggle('is-selected', el.dataset.filter === value);
      });
  }

  function bindCardFilter(view, containerId, apply) {
    const box = $(containerId);
    const pick = (el) => {
      const value = el.dataset.filter;
      active[view] = active[view] === value ? 'all' : value;
      markActive(containerId, active[view]);
      apply();
    };
    box.addEventListener('click', (e) => {
      const el = e.target.closest('[data-filter]');
      if (el) pick(el);
    });
    box.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const el = e.target.closest('[data-filter]');
      if (el) {
        e.preventDefault();
        pick(el);
      }
    });
  }

  // ===== Navigasi =====

  function switchView(name) {
    document.querySelectorAll('.nav__item').forEach((b) => b.classList.toggle('is-active', b.dataset.view === name));
    Object.keys(VIEWS).forEach((v) => {
      $('view-' + v).hidden = v !== name;
    });
    $('hero-title').innerHTML = VIEWS[name].title;
    $('hero-desc').textContent = VIEWS[name].desc;
  }

  // ===== Muat Data =====

  function onLoaded(res) {
    if (!res || res.error) {
      showError(res && res.error);
      return;
    }
    $('error-box').hidden = true;

    const user = res.user || 'Admin';
    $('user-name').textContent = user;
    $('user-initial').textContent = user.slice(0, 2).toUpperCase();
    if (res.sheetUrl) $('sync-link').href = res.sheetUrl;
    $('sync-time').textContent =
      'Diperbarui ' + new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    applyAccess(res.menu || []);

    if (res.proses) {
      prosesRows = res.proses.data;
      fillPeriodOptions(prosesRows);
      fillKategoriOptions(prosesRows);
      refreshProsesSummary();
      prosesTable.load(prosesRows);
      applyProsesFilter();
    }

    if (res.pkp) {
      renderPkpStats(res.pkp.summary, res.pkp.data.length, res.pkp.leadtime);
      markActive('pkp-stats', active.pkp);
      pkpTable.load(res.pkp.data);
      applyPkpFilter();
    }

    Object.entries(STEP_VIEWS).forEach(([name, view]) => {
      if (!res[name]) return;
      view.stats(res[name]);
      markActive(name + '-stats', active[name]);
      view.table.load(res[name].data);
      applyStepFilter(name);
    });
  }

  // Sembunyikan menu yang tidak dimiliki; pindah ke menu pertama yang boleh bila perlu.
  const MENU_OF_VIEW = { pkp: 'mon.pkp', proses: 'mon.proses', dana: 'mon.dana', ikatan: 'mon.ikatan', sertif: 'mon.sertif' };
  function applyAccess(menu) {
    let current = null;
    let first = null;
    document.querySelectorAll('.nav__item').forEach((b) => {
      const ok = menu.includes(MENU_OF_VIEW[b.dataset.view]);
      b.style.display = ok ? '' : 'none';
      if (ok && !first) first = b.dataset.view;
      if (ok && b.classList.contains('is-active')) current = b.dataset.view;
    });
    if (!current && first) switchView(first);
  }

  function showError(msg) {
    const box = $('error-box');
    box.textContent = msg || 'Gagal memuat data. Coba muat ulang halaman.';
    box.hidden = false;
  }

  function hideLoader() {
    const loader = $('loader');
    loader.style.opacity = '0';
    setTimeout(() => {
      loader.style.display = 'none';
    }, 300);
  }

  function loadData() {
    const btn = $('btn-refresh');
    btn.classList.add('is-loading');
    btn.disabled = true;
    const done = () => {
      btn.classList.remove('is-loading');
      btn.disabled = false;
      hideLoader();
    };

    Api.rpc('monitoring')('getDashboardData')
      .then((res) => {
        done();
        onLoaded(res);
      })
      .catch((err) => {
        done();
        showError('Gagal memuat data: ' + err.message);
      });
  }

  // ===== Tooltip =====

  function bindBarTooltip() {
    const tip = $('tip');
    const place = (e) => {
      const pad = 14;
      const w = tip.offsetWidth,
        h = tip.offsetHeight;
      let x = e.clientX + pad,
        y = e.clientY - h - pad;
      if (x + w > window.innerWidth - 8) x = e.clientX - w - pad;
      if (y < 8) y = e.clientY + pad;
      tip.style.left = x + 'px';
      tip.style.top = y + 'px';
    };
    document.addEventListener('mouseover', (e) => {
      const seg = e.target.closest('.stackbar i[data-tip]');
      if (!seg) return;
      const [label, count, share, color] = seg.dataset.tip.split('|');
      tip.innerHTML =
        `<i class="tip__dot" style="background:${esc(color)}"></i>` +
        `<span class="tip__label">${esc(label)}</span><b>${esc(count)}</b><span class="tip__pct">${esc(share)}%</span>`;
      tip.hidden = false;
      place(e);
    });
    document.addEventListener('mousemove', (e) => {
      if (!tip.hidden) place(e);
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest && e.target.closest('.stackbar i[data-tip]')) tip.hidden = true;
    });
  }

  // ===== Inisialisasi =====

  document.addEventListener('DOMContentLoaded', () => {
    const me = Api.requireLogin('mon.*');
    $('user-name').textContent = me.nama || me.email;
    $('user-initial').textContent = (me.nama || me.email).slice(0, 2).toUpperCase();
    $('btn-logout').addEventListener('click', () => Api.logout());

    $('today').textContent = new Date().toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    document
      .querySelectorAll('.nav__item')
      .forEach((b) => b.addEventListener('click', () => switchView(b.dataset.view)));

    bindCardFilter('proses', 'proses-stats', applyProsesFilter);
    bindCardFilter('pkp', 'pkp-stats', applyPkpFilter);
    bindBarTooltip();

    bindSortHeaders('#view-proses .tbl thead', prosesTable, prosesSort);
    bindSortHeaders('#view-pkp .tbl thead', pkpTable, pkpSort);

    $('proses-search').addEventListener('input', debounce(applyProsesFilter));
    $('proses-year').addEventListener('change', onPeriodChange);
    $('proses-month').addEventListener('change', onPeriodChange);
    $('proses-kategori').addEventListener('change', applyProsesFilter);
    $('pkp-search').addEventListener('input', debounce(applyPkpFilter));

    Object.entries(STEP_VIEWS).forEach(([name, view]) => {
      const apply = () => applyStepFilter(name);
      bindCardFilter(name, name + '-stats', apply);
      bindSortHeaders(`#view-${name} .tbl thead`, view.table, view.sort);
      $(name + '-search').addEventListener('input', debounce(apply));
    });

    $('btn-refresh').addEventListener('click', loadData);

    loadData();
  });
})();
