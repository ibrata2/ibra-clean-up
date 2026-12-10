// IBRA CLEAN UP 2.0 — الرئيسية والفحص الشامل، مكونات ويندوز، مركز الاستعادة، تبويبات المحلل
// برمجة وتطوير ابراهيم الخزرجي — IBRAPROGRAM
'use strict';
Object.assign(I18N.ar, {
  freeSpace: 'تحرير المساحة', restoreCenter: 'مركز الاستعادة', trashNote: 'الملفات بسلة المحذوفات وبعدها تاخذ مساحة.', emptyRecycle: 'تفريغ السلة', askEmptyRecycle: 'كل الملفات بسلة المحذوفات راح تنحذف نهائياً وما ترجع.',
  fullScan: 'فحص شامل', fullScanD: 'يفحص كل الأماكن اللي ممكن تفرّغ منها مساحة ويرتبها من الأكبر — وما يحذف شي بدون موافقتك.',
  fullRunning: 'جارِ الفحص الشامل...', fullResult: 'تكدر تفرّغ', fullNone: 'اضغط «فحص شامل» حتى نشوف وين تروح مساحة حاسبتك.', goTo: 'افتح', cleanSafeAll: 'نظّف الآمن كله',
  analyzeUsers: 'حلل مجلد المستخدمين', otherScans: 'تحليل مفصل:', safeOnly: 'آمن', reviewIt: 'راجعه',
  sysT: 'مكونات ويندوز الكبيرة', sysD: 'ملفات النظام نفسه — أكبر مساحة مخفية بالحاسبة. كل إجراء بأدوات مايكروسوفت الرسمية ويرجع من مركز الاستعادة.', sysAdmin: 'هذي الإجراءات تحتاج تشغيل البرنامج كمسؤول.',
  sysHiberT: 'ملف السبات (hiberfil.sys)', sysHiberD: 'ويندوز يحجز ملف بحجم كبير من الرام حتى يكدر يسوي سبات. إذا ما تستخدم السبات، إطفاؤه يفرّغ الملف كله. التصغير يخليه أصغر ويبقي التشغيل السريع.',
  hiberOff: 'إيقاف السبات', hiberNA: 'غير متاح بهذا الجهاز', hiberReduced: 'تصغير الملف', hiberOn: 'رجّع السبات', hiberIsOff: 'السبات مطفي', hiberReducedNow: 'مصغّر',
  sysShadowT: 'نقاط استعادة النظام', sysShadowD: (n) => `${n} نقطة استعادة. نحذف القديمة ونبقي آخر وحدة، أو نحدد حد أعلى للمساحة.`, keepNewest: 'خلي آخر نقطة بس', limit5: 'حدّ أعلى 5%', noShadows: 'ما أكو نقاط استعادة',
  sysWinsxsT: 'مخزن مكونات ويندوز (WinSxS)', sysWinsxsD: 'نسخ قديمة من تحديثات ويندوز. التنظيف بأداة DISM الرسمية، ياخذ من 5 لـ 30 دقيقة.', analyze: 'تحليل', cleanNow: 'تنظيف', resetBase: 'تنظيف أعمق (ما تكدر ترجع لتحديثات قديمة)', sizeUnknown: 'يحدده ويندوز',
  sysWorking: 'شغّال... لا تسكر البرنامج', dismReport: 'تقرير ويندوز', freedNow: (s) => `✅ تم — تفرّغت ${s}`, freedZero: '✅ تم. المساحة المحررة تبين بعد إعادة تشغيل الحاسبة بعض الأحيان.',
  askHiberOff: 'إيقاف السبات يحذف ملف hiberfil.sys ويوقف خيار «السبات» والتشغيل السريع. تكدر ترجعه بأي وقت من مركز الاستعادة.',
  askKeep: 'راح تنحذف كل نقاط الاستعادة القديمة وتبقى آخر وحدة بس. هذا ما يرجع.', askWinsxs: 'راح يشتغل تنظيف DISM الرسمي. الحاسبة تبقى تشتغل عادي بس ممكن تصير أبطأ شوية لحد ما يخلص.',
  askWinOld: 'راح تنحذف نسخة ويندوز القديمة بأداة تنظيف ويندوز الرسمية. بعدها ما تكدر ترجع للإصدار السابق.', useCleanmgr: 'حذف عبر أداة ويندوز الرسمية',
  installerCard: 'مخلفات تثبيت البرامج (Windows Installer)', installerCardD: 'ملفات MSI و MSP يتيمة داخل C:\\Windows\\Installer.', back: 'رجوع',
  rcHistory: 'سجل العمليات', rcMsi: 'نسخ مخلفات التثبيت', rcUn: 'نسخ حذف البرامج', rcSys: 'تغييرات النظام', revert: 'رجّعه', noChanges: 'ما أكو تغييرات على النظام.',
  rcD: 'كل عملية سواها البرنامج وكل نسخة احتياطية بمكان واحد.', unRestore: 'استعادة الرجستري والمهام والخدمات', unFilesTrash: 'الملفات بسلة المحذوفات', openRecycle: 'افتح السلة',
  kindUnRun: 'إلغاء تثبيت برنامج', kindUnClean: 'حذف بقايا برنامج',
  ch_hibernate: (v) => v === 'off' ? 'السبات مطفي' : 'ملف السبات مصغّر', ch_shadowlimit: (v) => `حد نقاط الاستعادة ${v}`,
  tabFolders: 'المجلدات', tabLarge: 'الملفات الكبيرة', tabTypes: 'أنواع الملفات', tabSmart: 'اقتراحات',
});
Object.assign(I18N.en, {
  freeSpace: 'Free up space', restoreCenter: 'Restore center', trashNote: 'Files in the Recycle Bin still take space.', emptyRecycle: 'Empty Recycle Bin', askEmptyRecycle: 'Everything in the Recycle Bin will be deleted permanently.',
  fullScan: 'Full scan', fullScanD: 'Checks every place you can free space from and ranks them by size — nothing is deleted without your approval.',
  fullRunning: 'Running full scan...', fullResult: 'You can free', fullNone: 'Press "Full scan" to see where your disk space goes.', goTo: 'Open', cleanSafeAll: 'Clean all safe items',
  analyzeUsers: 'Analyze Users folder', otherScans: 'Detailed analysis:', safeOnly: 'Safe', reviewIt: 'Review',
  sysT: 'Large Windows components', sysD: 'System files themselves — the biggest hidden space on a PC. Every action uses official Microsoft tools and can be undone from the Restore center.', sysAdmin: 'These actions need the app running as administrator.',
  sysHiberT: 'Hibernation file (hiberfil.sys)', sysHiberD: 'Windows reserves a large file sized from your RAM for hibernation. Turning it off frees it all; reducing keeps Fast Startup.',
  hiberOff: 'Turn off hibernation', hiberNA: 'Not available on this PC', hiberReduced: 'Reduce file', hiberOn: 'Turn hibernation back on', hiberIsOff: 'Hibernation is off', hiberReducedNow: 'Reduced',
  sysShadowT: 'System restore points', sysShadowD: (n) => `${n} restore point(s). Delete old ones and keep the newest, or set a size limit.`, keepNewest: 'Keep newest only', limit5: 'Limit to 5%', noShadows: 'No restore points',
  sysWinsxsT: 'Component store (WinSxS)', sysWinsxsD: 'Old copies of Windows updates. Cleaned with the official DISM tool; takes 5–30 minutes.', analyze: 'Analyze', cleanNow: 'Clean', resetBase: 'Deeper cleanup (cannot roll back old updates)', sizeUnknown: 'Measured by Windows',
  sysWorking: 'Working... keep the app open', dismReport: 'Windows report', freedNow: (s) => `✅ Done — freed ${s}`, freedZero: '✅ Done. Freed space sometimes shows only after a restart.',
  askHiberOff: 'Turning hibernation off deletes hiberfil.sys and disables Hibernate and Fast Startup. You can turn it back on any time from the Restore center.',
  askKeep: 'All old restore points will be deleted and only the newest kept. This cannot be undone.', askWinsxs: 'The official DISM cleanup will run. The PC stays usable but may be a bit slower until it finishes.',
  askWinOld: 'The previous Windows installation will be deleted with the official Windows cleanup tool. You will not be able to roll back.', useCleanmgr: 'Delete with the official Windows tool',
  installerCard: 'Installer leftovers (Windows Installer)', installerCardD: 'Orphaned MSI and MSP files in C:\\Windows\\Installer.', back: 'Back',
  rcHistory: 'Activity log', rcMsi: 'Installer backups', rcUn: 'Uninstall backups', rcSys: 'System changes', revert: 'Undo', noChanges: 'No system changes.',
  rcD: 'Every operation and every backup in one place.', unRestore: 'Restore registry, tasks and services', unFilesTrash: 'Files are in the Recycle Bin', openRecycle: 'Open Recycle Bin',
  kindUnRun: 'Uninstalled a program', kindUnClean: 'Removed program leftovers',
  ch_hibernate: (v) => v === 'off' ? 'Hibernation off' : 'Hibernation file reduced', ch_shadowlimit: (v) => `Restore point limit ${v}`,
  tabFolders: 'Folders', tabLarge: 'Large files', tabTypes: 'File types', tabSmart: 'Suggestions',
});

S.sys = { info: null, busy: null, prog: null, report: null };
S.full = { running: false, done: false };

// ═════════════ الرئيسية: الفحص الشامل ═════════════
function fullItems() {
  const items = [];
  if (S.defs) {
    for (const g of S.defs.groups) {
      const cats = S.defs.categories.filter((c) => c.group === g.id && S.junk[c.id] && S.junk[c.id].size && c.special !== 'recyclebin' && c.special !== 'windows-old');
      const size = cats.reduce((a, c) => a + S.junk[c.id].size, 0);
      if (size) items.push({ label: g[S.lang], size, safe: cats.every((c) => c.risk === 'safe'), go: 'clean', sub: cats.slice(0, 4).map((c) => c[S.lang]).join('، ') });
    }
    const rb = S.junk.recycle; if (rb && rb.size) items.push({ label: S.lang === 'ar' ? 'سلة المحذوفات' : 'Recycle Bin', size: rb.size, safe: false, go: 'clean' });
    const wo = S.junk['windows-old']; if (wo && wo.size) items.push({ label: 'Windows.old', size: wo.size, safe: false, go: 'clean' });
  }
  const si = S.sys.info;
  if (si && si.ok) {
    if (si.hiberEnabled === 1 && si.hiberSize) items.push({ label: t('sysHiberT'), size: si.hiberSize, safe: true, go: 'clean' });
    if (si.shadowCount > 1 && si.shadowUsed) items.push({ label: t('sysShadowT'), size: si.shadowUsed, safe: false, go: 'clean' });
  }
  if (S.msi && S.msi.res && S.msi.res.totals && S.msi.res.totals.recoverable) items.push({ label: t('installerCard'), size: S.msi.res.totals.recoverable, safe: false, go: 'installer' });
  return items.sort((a, b) => b.size - a.size);
}

async function fullScan() {
  if (S.full.running) return;
  S.full = { running: true, done: false };
  renderHome();
  const tasks = [scanJunk(), api.sysInfo().then((r) => { S.sys.info = r; })];
  if (S.isAdmin) tasks.push(api.msiScan().then((r) => { if (r && r.ok) S.msi.res = r; }));
  await Promise.allSettled(tasks);
  await refreshDrives();
  S.full = { running: false, done: true };
  if (S.view === 'home') renderHome();
}

renderHome = async function renderHome() {
  const el = $('#v-home');
  const c = S.drives.find((d) => /^[cC]:/.test(d.drive) || d.drive === '/') || S.drives[0];
  const drives = S.drives.map((d) => {
    const pct = d.used / d.total * 100;
    return `<div class="card drive"><div class="row">${icon('drive', 'style="width:22px;height:22px;color:var(--gold)"')}<b class="ltr">${esc(d.drive)}</b><span class="grow"></span><span class="muted">${pct.toFixed(0)}% ${t('used')}</span></div>
      <div class="bar"><i class="${pct > 88 ? 'hot' : ''}" style="width:${pct}%"></i></div>
      <div class="row"><span class="big ltr">${fmt(d.free)}</span><span class="muted">${t('free')} ${t('of')} <span class="ltr">${fmt(d.total)}</span></span></div></div>`;
  }).join('');
  const items = S.full.done ? fullItems() : [];
  const tot = items.reduce((a, b) => a + b.size, 0);
  const safeTot = items.filter((i) => i.safe && i.go === 'clean').reduce((a, b) => a + b.size, 0);
  const result = S.full.running
    ? `<div class="card row" style="padding:22px"><span class="spin"></span><b>${t('fullRunning')}</b></div>`
    : S.full.done
      ? `<div class="card">
          <div class="row wrap"><div class="grow"><div class="muted">${t('fullResult')}</div><div class="ltr" style="font-size:30px;font-weight:800;color:var(--gold2);text-align:start">${fmt(tot)}</div></div>
          ${safeTot ? `<button class="btn primary big" data-act="clean-safe-all">${icon('clean')}${t('cleanSafeAll')} <span class="ltr">(${fmt(safeTot)})</span></button>` : ''}</div>
          <div class="list" style="margin-top:12px">${items.map((i) => `<div class="li" style="grid-template-columns:minmax(0,1fr) 110px 90px 150px;cursor:default">
            <div class="grow"><div class="nm">${esc(i.label)}</div>${i.sub ? `<div class="dim" style="font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(i.sub)}</div>` : ''}</div>
            <div><div class="pbar"><i style="width:${Math.max(2, i.size / items[0].size * 100)}%"></i></div></div>
            <div class="sz">${fmt(i.size)}</div>
            <div class="row" style="gap:6px;justify-content:flex-end"><span class="chip ${i.safe ? 'safe' : 'review'}">${i.safe ? t('safeOnly') : t('reviewIt')}</span><button class="btn sm" data-nav="${i.go}">${t('goTo')}</button></div></div>`).join('') || '<div class="empty">✨</div>'}</div></div>`
      : `<div class="card muted" style="padding:18px">${t('fullNone')}</div>`;
  el.innerHTML = `
    <div class="card hero">
      <img class="ico" src="../../build/icon.png" alt="">
      <div class="grow">
        <h1>${t('heroT')}</h1>
        <p class="lead" style="margin:4px 0 14px">${t('fullScanD')}</p>
        <div class="row wrap">
          <button class="btn primary big" data-act="full-scan" ${S.full.running ? 'disabled' : ''}>${icon('scan')}${t('fullScan')}</button>
          <span class="dim" style="margin-inline-start:8px">${t('otherScans')}</span>
          <button class="btn" data-act="scan-users">${t('analyzeUsers')}</button>
          <button class="btn" data-act="scan-pick">${t('scanPick')}</button>
        </div>
      </div>
      ${c ? `<div style="text-align:center;min-width:150px"><div class="muted">${t('free')}</div><div class="ltr" style="font-size:26px;font-weight:800">${fmt(c.free)}</div><div class="dim ltr" style="font-size:12px">${esc(c.drive)} • ${(c.used / c.total * 100).toFixed(0)}%</div></div>` : ''}
    </div>
    <div class="sp"></div>
    ${result}
    <div id="storeSlot"></div>
    <div class="sp"></div>
    <h2>${t('drives')}</h2>
    <div class="grid g3">${drives}</div>`;
  if (typeof placeStoreSlider === 'function') placeStoreSlider();
};

// ═════════════ تحرير المساحة: بطاقات مكونات ويندوز + مخلفات التثبيت ═════════════
api.onSysProgress((p) => { S.sys.prog = p; const b = $('#sysBar'); if (b) b.style.width = Math.max(3, p.pct) + '%'; const tx = $('#sysPct'); if (tx) tx.textContent = Math.round(p.pct) + '%'; });

function sysPanelHTML() {
  const si = S.sys.info;
  const busy = S.sys.busy;
  const working = (k) => busy === k ? `<div class="row" style="margin-top:10px"><span class="spin"></span><span class="grow">${t('sysWorking')}</span>${k === 'winsxs' ? `<span class="ltr" id="sysPct">${S.sys.prog ? Math.round(S.sys.prog.pct) + '%' : ''}</span>` : ''}</div>${k === 'winsxs' ? `<div class="pbar" style="margin-top:6px;height:8px"><i id="sysBar" style="width:${S.sys.prog ? Math.max(3, S.sys.prog.pct) : 3}%"></i></div>` : ''}` : '';
  const dis = busy || !S.isAdmin ? 'disabled' : '';
  const card = (title, desc, size, actions, extra = '') => `<div class="card" style="display:flex;flex-direction:column;gap:8px">
    <div class="row"><b class="grow">${title}</b><span class="ltr" style="font-size:18px;font-weight:800;color:var(--gold2)">${size}</span></div>
    <div class="muted" style="font-size:13px;line-height:1.7">${desc}</div>
    <div class="row wrap" style="margin-top:auto">${actions}</div>${extra}</div>`;
  if (!si) return `<div class="card row"><span class="spin"></span><span>${t('loading')}</span></div>`;
  const hiber = si.hiberEnabled == null || si.hiberEnabled < 0
    ? card(t('sysHiberT'), t('sysHiberD'), '—', `<span class="chip review">${t('hiberNA')}</span>`)
    : si.hiberEnabled === 0
    ? card(t('sysHiberT'), t('sysHiberD'), '0 B', `<span class="chip safe">${t('hiberIsOff')}</span><button class="btn sm" data-sys="hiber-on" ${dis}>${t('hiberOn')}</button>`, working('hiber'))
    : card(t('sysHiberT'), t('sysHiberD'), fmt(si.hiberSize || 0), `<button class="btn sm danger" data-sys="hiber-off" ${dis}>${t('hiberOff')}</button>${si.hiberType === 1 ? `<span class="chip safe">${t('hiberReducedNow')}</span>` : `<button class="btn sm" data-sys="hiber-reduced" ${dis}>${t('hiberReduced')}</button>`}`, working('hiber'));
  const shadow = card(t('sysShadowT'), si.shadowCount ? t('sysShadowD', si.shadowCount) : t('noShadows'), fmt(si.shadowUsed || 0),
    si.shadowCount ? `<button class="btn sm danger" data-sys="shadow-keep" ${dis || (si.shadowCount < 2 ? 'disabled' : '')}>${t('keepNewest')}</button><button class="btn sm" data-sys="shadow-limit" ${dis}>${t('limit5')}</button>` : '', working('shadow'));
  const winsxs = card(t('sysWinsxsT'), t('sysWinsxsD'), `<span style="font-size:13px;font-weight:600" class="muted">${t('sizeUnknown')}</span>`,
    busy === 'winsxs' ? `<button class="btn sm danger" data-sys="cancel">${t('cancel')}</button>` : `<button class="btn sm" data-sys="winsxs-analyze" ${dis}>${t('analyze')}</button><button class="btn sm primary" data-sys="winsxs-clean" ${dis}>${t('cleanNow')}</button>
     <label class="row dim" style="gap:6px;font-size:12px"><input type="checkbox" class="cb" id="resetBase" ${S.sys.resetBase ? 'checked' : ''}>${t('resetBase')}</label>`,
    working('winsxs') + (S.sys.report ? `<details style="margin-top:8px"><summary class="link">${t('dismReport')}</summary><pre class="pathbox" style="white-space:pre-wrap;max-height:240px;overflow:auto;direction:ltr">${esc(S.sys.report)}</pre></details>` : ''));
  const msiR = S.msi && S.msi.res;
  const inst = card(t('installerCard'), t('installerCardD'), msiR && msiR.totals ? fmt(msiR.totals.recoverable) : '—', `<button class="btn sm" data-nav="installer">${t('goTo')}</button>`);
  return `<div class="group-title"><span>${t('sysT')}</span><span class="line"></span></div>
    <p class="muted" style="margin:-4px 0 12px">${t('sysD')}${S.isAdmin ? '' : ' <b style="color:var(--review)">' + t('sysAdmin') + '</b>'}</p>
    <div class="grid g2">${hiber}${shadow}${winsxs}${inst}</div>`;
}

const _renderClean = renderClean;
renderClean = async function renderClean() {
  await _renderClean();
  if (!S.sys.info && !S.sys.loading) { S.sys.loading = true; api.sysInfo().then((r) => { S.sys.info = r; S.sys.loading = false; if (S.view === 'clean') renderClean(); }); }
  const el = $('#v-clean');
  const head = el.querySelector('.row');
  if (head) { const d = document.createElement('div'); d.id = 'sysPanel'; d.innerHTML = sysPanelHTML(); head.after(d); }
  const h1 = el.querySelector('h1'); if (h1) h1.textContent = t('freeSpace');
};

async function sysAction(a) {
  const done = async (r, key) => {
    S.sys.busy = null; S.sys.prog = null;
    if (!r || !r.ok) toast('⚠️ ' + esc((r && (r.error || r.report)) || 'failed').slice(0, 300), 7000);
    else toast(r.freed ? t('freedNow', `<b class="ltr gold">${fmt(r.freed)}</b>`) : t('freedZero'), 7000);
    S.sys.info = await api.sysInfo(); await refreshDrives();
    if (S.view === 'clean') renderClean(); else if (S.view === 'restore') renderRestore();
  };
  if (a === 'hiber-off') { if (!(await ask({ title: t('sysHiberT'), body: t('askHiberOff'), ok: t('hiberOff'), danger: true }))) return; S.sys.busy = 'hiber'; renderClean(); return done(await api.sysHibernate('off')); }
  if (a === 'hiber-reduced') { S.sys.busy = 'hiber'; renderClean(); return done(await api.sysHibernate('reduced')); }
  if (a === 'hiber-on') { S.sys.busy = 'hiber'; renderClean(); return done(await api.sysHibernate('on')); }
  if (a === 'shadow-keep') { if (!(await ask({ title: t('sysShadowT'), body: t('askKeep'), ok: t('keepNewest'), danger: true }))) return; S.sys.busy = 'shadow'; renderClean(); return done(await api.sysShadowsKeepNewest()); }
  if (a === 'shadow-limit') { S.sys.busy = 'shadow'; renderClean(); return done(await api.sysShadowsLimit(5)); }
  if (a === 'winsxs-analyze') { S.sys.busy = 'winsxs'; S.sys.prog = { pct: 0 }; renderClean(); const r = await api.sysWinsxsAnalyze(); S.sys.report = r.report; S.sys.busy = null; renderClean(); return; }
  if (a === 'winsxs-clean') { if (!(await ask({ title: t('sysWinsxsT'), body: t('askWinsxs'), ok: t('cleanNow') }))) return; S.sys.busy = 'winsxs'; S.sys.prog = { pct: 0 }; renderClean(); const r = await api.sysWinsxsCleanup(!!S.sys.resetBase); S.sys.report = r.report; return done(r); }
  if (a === 'cancel') { await api.sysCancel(); return; }
}

async function sysWindowsOld() {
  if (!(await ask({ title: 'Windows.old', body: t('askWinOld'), ok: t('useCleanmgr'), danger: true }))) return;
  busy(true, 'Windows.old...');
  const r = await api.sysWindowsOld();
  busy(false);
  toast(r.ok ? (r.freed ? t('freedNow', `<b class="ltr gold">${fmt(r.freed)}</b>`) : t('freedZero')) : '⚠️ ' + esc(r.error || ''), 7000);
  await scanJunk(['windows-old']); await refreshDrives();
}

// ═════════════ تبويبات محلل المساحة ═════════════
function analyzerTabs(view) {
  const tabs = [['analyzer', 'tabFolders'], ['large', 'tabLarge'], ['types', 'tabTypes'], ['smart', 'tabSmart']];
  return `<div class="tabs" style="margin-bottom:16px">${tabs.map(([v, k]) => `<div class="tab ${view === v ? 'on' : ''}" data-nav="${v}">${t(k)}</div>`).join('')}</div>`;
}
for (const [name, view] of [['renderAnalyzer', 'analyzer'], ['renderLarge', 'large'], ['renderTypes', 'types'], ['renderSmart', 'smart']]) {
  const orig = window[name];
  window[name] = async function () {
    await orig.apply(this, arguments);
    const el = $('#v-' + view);
    if (el && !el.querySelector(':scope > .tabs.atabs')) { const d = document.createElement('div'); d.innerHTML = analyzerTabs(view); d.firstChild.classList.add('atabs'); el.prepend(d.firstChild); }
  };
}
// إعادة الربط لأن go() يستدعي الأسماء العامة
renderAnalyzer = window.renderAnalyzer; renderLarge = window.renderLarge; renderTypes = window.renderTypes; renderSmart = window.renderSmart;

const _renderInstaller = renderInstaller;
renderInstaller = async function () {
  await _renderInstaller();
  const el = $('#v-installer');
  if (el && !el.querySelector('.backbar')) { const d = document.createElement('div'); d.className = 'backbar'; d.style.marginBottom = '10px'; d.innerHTML = `<button class="btn sm ghost" data-nav="clean">${S.lang === 'ar' ? '→' : '←'} ${t('freeSpace')}</button>`; el.prepend(d); }
};

// ═════════════ مركز الاستعادة ═════════════
S.rc = { tab: 'history' };
async function renderRestore() {
  const el = $('#v-restore');
  const tabs = [['history', 'rcHistory'], ['sys', 'rcSys'], ['msi', 'rcMsi'], ['un', 'rcUn']];
  let body = '';
  if (S.rc.tab === 'history') {
    await renderHistory();
    body = $('#v-history').innerHTML;
  } else if (S.rc.tab === 'sys') {
    const ch = await api.sysChanges();
    body = ch.length ? `<div class="card"><div class="list">${ch.map((c) => `<div class="li" style="grid-template-columns:minmax(0,1fr) auto auto;cursor:default"><div class="nm">${esc(t('ch_' + c.kind, c.value))}</div><span class="dim ltr" style="font-size:12px">${new Date(c.at).toLocaleString('en-GB')}</span><button class="btn sm" data-revert="${esc(c.id)}" ${S.isAdmin ? '' : 'disabled'}>${icon('restore')}${t('revert')}</button></div>`).join('')}</div></div>` : `<div class="empty">${t('noChanges')}</div>`;
  } else if (S.rc.tab === 'msi') {
    body = await backupsHTML();
  } else {
    const b = await api.unBackups();
    body = b.sessions.length ? b.sessions.map((s) => `<div class="card" style="margin-bottom:12px"><div class="row wrap"><div class="grow"><b>${esc(s.program ? s.program.name : s.name)}</b> <span class="muted ltr">${esc(s.name)}</span><div class="dim" style="font-size:12px">${s.entries.filter((e) => e.ok).length} ${t('selected')}${s.restored ? ' • ✓ ' + t('restore') : ''}</div></div>
      <button class="btn sm" data-unrestore="${esc(s.session)}" ${S.isAdmin ? '' : 'disabled'}>${icon('restore')}${t('unRestore')}</button>${s.mode === 'trash' ? `<button class="btn sm ghost" data-act="open-recycle">${t('openRecycle')}</button>` : ''}</div></div>`).join('') : `<div class="empty">${t('bkNone')}</div>`;
  }
  el.innerHTML = `<h1>${t('restoreCenter')}</h1><p class="lead">${t('rcD')}</p>
    <div class="tabs" style="margin-bottom:14px">${tabs.map(([k, l]) => `<div class="tab ${S.rc.tab === k ? 'on' : ''}" data-rctab="${k}">${t(l)}</div>`).join('')}</div>
    <div id="rcBody">${body}</div>`;
  const h1 = el.querySelector('#rcBody h1'); if (h1) h1.parentElement.remove();
}

document.addEventListener('click', async (e) => {
  const g = (s) => e.target.closest(s);
  let el;
  if ((el = g('[data-act="full-scan"]'))) return fullScan();
  if ((el = g('[data-act="clean-safe-all"]'))) {
    await ensureDefs();
    S.junkChecked.clear(); S.subChecked.clear();
    S.defs.categories.forEach((c) => { if (c.risk === 'safe' && S.junk[c.id] && S.junk[c.id].size) S.junkChecked.add(c.id); });
    S.cleanMode = 'permanent';
    go('clean');
    return cleanSelected();
  }
  if ((el = g('[data-act="empty-recycle"]'))) { $('#toast').classList.remove('on'); if (!(await ask({ title: t('emptyRecycle'), body: t('askEmptyRecycle'), ok: t('emptyRecycle'), danger: true }))) return; const r = await api.sysEmptyRecycle(); await refreshDrives(); return toast(r.freed ? t('freedNow', `<b class="ltr gold">${fmt(r.freed)}</b>`) : t('freedZero')); }
  if ((el = g('[data-act="open-recycle"]'))) return api.unOpenRecycle();
  if ((el = g('[data-sys]'))) return sysAction(el.dataset.sys);
  if ((el = g('[data-rctab]'))) { S.rc.tab = el.dataset.rctab; return renderRestore(); }
  if ((el = g('[data-revert]'))) { const r = await api.sysRevert(el.dataset.revert); toast(r.ok ? '✅' : '⚠️ ' + esc(r.error || ''), 4000); S.sys.info = null; return renderRestore(); }
  if ((el = g('[data-unrestore]'))) { const r = await api.unRestore(el.dataset.unrestore); toast(r.ok ? `✅ ${r.restored}${r.failed ? ` • ⚠️ ${r.failed}` : ''}${r.filesInTrash && r.files ? '<br>' + t('unFilesTrash') : ''}` : '⚠️ ' + esc(r.error || ''), 6000); return renderRestore(); }
  // أحداث مركز الاستعادة لتبويب نسخ مخلفات التثبيت (نفس أزرار قسم المخلفات)
  if (S.view === 'restore' && (g('[data-mrestore]') || g('[data-mpurge]') || g('[data-mopen]') || g('[data-mact="pickdir"]'))) { S.view = 'installer'; setTimeout(() => { S.view = 'restore'; renderRestore(); }, 1500); }
});
document.addEventListener('change', (e) => { if (e.target.id === 'resetBase') S.sys.resetBase = e.target.checked; });
