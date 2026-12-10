// IBRA CLEAN UP 2.1 — البرامج: حذف من الجذور + بدء التشغيل
// برمجة وتطوير ابراهيم الخزرجي — IBRAPROGRAM
'use strict';
Object.assign(I18N.ar, {
  programs: 'البرامج', pgD: 'احذف أي برنامج من جذوره: أداة الإزالة الرسمية أولاً، وبعدها كل البقايا بالملفات والرجستري والخدمات — مع نسخة احتياطية.',
  pgInstalled: 'البرامج المثبتة', pgStartup: 'بدء التشغيل', pgSearch: 'ابحث عن برنامج...', pgSortName: 'الاسم', pgSortSize: 'الحجم', pgSortDate: 'تاريخ التثبيت',
  pgCount: (n) => `${n} برنامج`, pgStore: 'متجر', pgUninstall: 'إزالة', pgForce: 'إزالة إجبارية', pgLoading: 'جارِ قراءة البرامج المثبتة...', pgNone: 'ما لكينا برامج.',
  pgAskRun: (n) => `راح يشتغل برنامج الإزالة الرسمي لـ <b>${n}</b>. كمّل خطواته لحد ما يخلص، وبعدها نفحص البقايا.`, pgRunBtn: 'شغّل الإزالة',
  pgAskForce: (n) => `<b>${n}</b> ما عنده أداة إزالة شغّالة. نفحص بقاياه مباشرة وإنت تختار شنو ينحذف.`, pgForceBtn: 'افحص البقايا',
  pgRunning: 'أداة الإزالة شغّالة... كمّل خطواتها', pgStill: 'البرنامج بعده مثبّت — ممكن أداة الإزالة انلغت أو بعدها شغّالة.', pgScanAnyway: 'افحص البقايا هسه',
  pgScanning: 'جارِ فحص البقايا...', pgLeft: (n) => `بقايا ${n}`, pgLeftD: 'المحدد «مؤكد» يخص البرنامج أكيد. «محتمل» راجعه قبل ما تحدده.', pgNoLeft: '✨ ما بقى أي أثر للبرنامج.',
  pgHigh: 'مؤكد', pgMed: 'محتمل', pgBlocked: 'محمي', pgRemoveSel: 'احذف المحدد', pgBack: 'رجوع للبرامج', pgKill: (n) => `سكّر ${n} عملية شغّالة من البرنامج`,
  pgAskRemove: (n) => `راح تنحذف ${n} من البقايا. الرجستري والخدمات والمهام تنحفظ نسخة منها بمركز الاستعادة.`, pgDone: (d, f) => `✅ انحذف ${d}${f ? ` • ⚠️ فشل ${f}` : ''}`,
  k_folder: 'مجلد', k_shortcut: 'اختصار', k_regkey: 'مفتاح رجستري', k_regvalue: 'قيمة رجستري', k_service: 'خدمة', k_task: 'مهمة مجدولة',
  r_installDir: 'مجلد التثبيت', r_startMenuFolder: 'قائمة ابدأ', r_publisherSub: 'داخل مجلد الشركة', r_publisherOnlyThis: 'مجلد الشركة (ما بيه غيره)', r_nameMatch: 'نفس الاسم', r_docsFolder: 'بالمستندات — ممكن ملفاتك',
  r_shortcutTarget: 'يأشر على البرنامج', r_shortcutBroken: 'اختصار مكسور', r_uninstallKey: 'مفتاح الإزالة', r_appPath: 'مسار البرنامج', r_runEntry: 'تشغيل تلقائي', r_runBroken: 'تشغيل تلقائي مكسور',
  r_serviceDir: 'خدمة من مجلد البرنامج', r_serviceBroken: 'خدمة مكسورة', r_taskDir: 'مهمة من مجلد البرنامج', r_taskBroken: 'مهمة مكسورة',
  b_other: 'يخص برنامج ثاني', b_protected: 'مجلد نظام', b_outside: 'خارج الأماكن المسموحة',
  stD: 'البرامج اللي تشتغل ويا ويندوز. الإيقاف بنفس طريقة مدير المهام — ما ينحذف شي، وترجّعه بضغطة.', stOn: 'شغّال', stOff: 'موقوف', stUser: 'لك بس', stMachine: 'لكل المستخدمين',
  stBroken: 'ملفه ما موجود', stPrinter: 'طابعة — خليه شغّال', stNone: 'ما أكو برامج تشتغل ويا ويندوز.', stCount: (on, all) => `${on} شغّال من ${all}`, stNeedAdmin: 'يحتاج صلاحيات المسؤول', stCore: 'أساسي لويندوز — مقفل',
  kindStOff: 'إيقاف تشغيل تلقائي', kindStOn: 'تفعيل تشغيل تلقائي',
  pgMeasure: 'قياس الحجم الحقيقي', pgMeasuring: (d, n) => `جارِ القياس ${d}/${n}`, pgAllDrives: 'كل الأقراص', pgOpen: 'افتح الملفات', pgDetails: 'التفاصيل', pgNoDir: 'مكانه غير معروف',
  pgEst: 'تقديري', pgReal: 'حقيقي', pgDetT: 'وين البرنامج وكم ماخذ', pgTotal: 'المساحة الكلية', pgOnDrive: (d) => `على القرص ${d}`, pgFolders: 'المجلدات',
  pgDetLoading: 'جارِ حساب كل ملفات البرنامج...', pgOther: (r, sv, tk, sh) => `وياه: ${r} عنصر رجستري • ${sv} خدمة • ${tk} مهمة • ${sh} اختصار`, pgInside: 'داخل مجلد ثاني بالقائمة', pgFilesN: (n) => `${n} ملف`,
});
Object.assign(I18N.en, {
  programs: 'Programs', pgD: 'Remove any program from its roots: the official uninstaller first, then every leftover in files, registry and services — with a backup.',
  pgInstalled: 'Installed programs', pgStartup: 'Startup', pgSearch: 'Search programs...', pgSortName: 'Name', pgSortSize: 'Size', pgSortDate: 'Install date',
  pgCount: (n) => `${n} programs`, pgStore: 'Store', pgUninstall: 'Uninstall', pgForce: 'Force remove', pgLoading: 'Reading installed programs...', pgNone: 'No programs found.',
  pgAskRun: (n) => `The official uninstaller for <b>${n}</b> will run. Follow its steps until it finishes, then we scan for leftovers.`, pgRunBtn: 'Run uninstaller',
  pgAskForce: (n) => `<b>${n}</b> has no working uninstaller. We will scan its leftovers directly and you choose what to remove.`, pgForceBtn: 'Scan leftovers',
  pgRunning: 'Uninstaller running... follow its steps', pgStill: 'The program is still installed — the uninstaller may have been cancelled or is still running.', pgScanAnyway: 'Scan leftovers now',
  pgScanning: 'Scanning leftovers...', pgLeft: (n) => `Leftovers of ${n}`, pgLeftD: '"Confirmed" items surely belong to the program. Review "Possible" items before selecting them.', pgNoLeft: '✨ Nothing of the program is left.',
  pgHigh: 'Confirmed', pgMed: 'Possible', pgBlocked: 'Protected', pgRemoveSel: 'Remove selected', pgBack: 'Back to programs', pgKill: (n) => `Close ${n} running process(es) of the program`,
  pgAskRemove: (n) => `${n} leftover(s) will be removed. Registry, services and tasks are backed up in the Restore center.`, pgDone: (d, f) => `✅ Removed ${d}${f ? ` • ⚠️ ${f} failed` : ''}`,
  k_folder: 'Folder', k_shortcut: 'Shortcut', k_regkey: 'Registry key', k_regvalue: 'Registry value', k_service: 'Service', k_task: 'Scheduled task',
  r_installDir: 'Install folder', r_startMenuFolder: 'Start menu', r_publisherSub: 'Inside publisher folder', r_publisherOnlyThis: 'Publisher folder (only this)', r_nameMatch: 'Same name', r_docsFolder: 'In Documents — may be your files',
  r_shortcutTarget: 'Points to the program', r_shortcutBroken: 'Broken shortcut', r_uninstallKey: 'Uninstall key', r_appPath: 'App path', r_runEntry: 'Autostart', r_runBroken: 'Broken autostart',
  r_serviceDir: 'Service from program folder', r_serviceBroken: 'Broken service', r_taskDir: 'Task from program folder', r_taskBroken: 'Broken task',
  b_other: 'Belongs to another program', b_protected: 'System folder', b_outside: 'Outside allowed places',
  stD: 'Programs that start with Windows. Disabling works like Task Manager — nothing is deleted, and you can turn it back on with one click.', stOn: 'On', stOff: 'Off', stUser: 'Just you', stMachine: 'All users',
  stBroken: 'File missing', stPrinter: 'Printer — keep it on', stNone: 'No startup programs.', stCount: (on, all) => `${on} of ${all} on`, stNeedAdmin: 'Needs administrator', stCore: 'Core Windows — locked',
  kindStOff: 'Disabled startup item', kindStOn: 'Enabled startup item',
  pgMeasure: 'Measure real size', pgMeasuring: (d, n) => `Measuring ${d}/${n}`, pgAllDrives: 'All drives', pgOpen: 'Open files', pgDetails: 'Details', pgNoDir: 'Location unknown',
  pgEst: 'estimate', pgReal: 'real', pgDetT: 'Where it is and how much it takes', pgTotal: 'Total space', pgOnDrive: (d) => `On drive ${d}`, pgFolders: 'Folders',
  pgDetLoading: 'Measuring all program files...', pgOther: (r, sv, tk, sh) => `Also: ${r} registry items • ${sv} services • ${tk} tasks • ${sh} shortcuts`, pgInside: 'Inside another listed folder', pgFilesN: (n) => `${n} files`,
});

S.pg = { meas: {}, drive: 'all', mprog: null, tab: 'list', list: null, loading: false, q: '', sort: 'name', icons: {}, step: null, prog: null, scan: null, sel: new Set(), kill: true };

async function loadPrograms(force) {
  if (S.pg.loading || (S.pg.list && !force)) return;
  S.pg.loading = true;
  const r = await api.unList();
  S.pg.loading = false;
  S.pg.list = r.programs || [];
  S.pg.err = r.ok ? '' : r.error;
  if (S.view === 'programs') renderPrograms();
  const ids = S.pg.list.filter((p) => p.type !== 'appx' && !S.pg.icons[p.id]).map((p) => p.id);
  for (let i = 0; i < ids.length; i += 60) {
    Object.assign(S.pg.icons, await api.unIcons(ids.slice(i, i + 60)));
    $$('#v-programs img[data-ico]').forEach((im) => { const u = S.pg.icons[im.dataset.ico]; if (u && im.dataset.has !== '1') { im.src = u; im.style.opacity = 1; im.dataset.has = '1'; } });
  }
}

const pgDrive = (p) => { const d = (p.dirs || [])[0] || p.location || ''; const m = /^([a-z]):/i.exec(d); return m ? m[1].toUpperCase() + ':' : ''; };
const pgSize = (p) => { const m = S.pg.meas[p.id]; return m ? { v: m.size, real: true } : { v: p.sizeBytes || 0, real: false }; };
const pgDate = (d) => { const s = String(d || ''); return /^\d{8}$/.test(s) ? `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6)}` : ''; };
const PG_FALLBACK = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#d4af37" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 12h8M12 8v8"/></svg>');

function pgListHTML() {
  if (!S.pg.list) return `<div class="card row" style="padding:22px"><span class="spin"></span><b>${t('pgLoading')}</b></div>`;
  const q = S.pg.q.trim().toLowerCase();
  const drives = [...new Set(S.pg.list.map(pgDrive).filter(Boolean))].sort();
  let list = S.pg.list.filter((p) => (!q || (p.name + ' ' + (p.publisher || '')).toLowerCase().includes(q)) && (S.pg.drive === 'all' || pgDrive(p) === S.pg.drive));
  if (S.pg.sort === 'size') list = [...list].sort((a, b) => pgSize(b).v - pgSize(a).v);
  else if (S.pg.sort === 'date') list = [...list].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  return `<div class="row wrap" style="margin-bottom:12px">
      <input type="text" id="pgSearch" placeholder="${t('pgSearch')}" value="${esc(S.pg.q)}" style="flex:1;min-width:200px">
      <select id="pgSort">${['name', 'size', 'date'].map((k) => `<option value="${k}" ${S.pg.sort === k ? 'selected' : ''}>${t('pgSort' + k[0].toUpperCase() + k.slice(1))}</option>`).join('')}</select>
      <select id="pgDrive"><option value="all">${t('pgAllDrives')}</option>${drives.map((d) => `<option value="${esc(d)}" ${S.pg.drive === d ? 'selected' : ''}>${esc(d)}</option>`).join('')}</select>
      ${S.pg.mprog && S.pg.mprog.done < S.pg.mprog.total ? `<span class="row dim" style="gap:6px"><span class="spin"></span>${t('pgMeasuring', S.pg.mprog.done, S.pg.mprog.total)}</span>` : `<button class="btn sm primary" data-pg="measure">${icon('drive')}${t('pgMeasure')}</button>`}
      <button class="btn sm" data-pg="reload">${icon('refresh')}</button>
      <span class="dim">${t('pgCount', list.length)}</span></div>
    ${S.pg.err ? `<div class="card" style="color:var(--review)">⚠️ ${esc(S.pg.err)}</div>` : ''}
    <div class="card" style="padding:6px"><div class="list" id="pgRows">${list.map((p) => `<div class="li" style="grid-template-columns:34px minmax(0,1fr) 46px 96px 86px auto;cursor:default">
      <img data-ico="${esc(p.id)}" data-has="${S.pg.icons[p.id] ? 1 : 0}" src="${S.pg.icons[p.id] || PG_FALLBACK}" style="width:28px;height:28px;object-fit:contain;opacity:${S.pg.icons[p.id] ? 1 : .55}" alt="">
      <div style="min-width:0"><div class="nm"><bdi>${esc(p.name)}</bdi> ${p.type === 'appx' ? `<span class="chip safe" style="font-size:10px">${t('pgStore')}</span>` : ''}</div><div class="pth">${esc([p.publisher, p.version].filter(Boolean).join(' • '))}</div></div>
      <div style="text-align:center">${pgDrive(p) ? `<span class="chip admin ltr" style="font-size:11px">${esc(pgDrive(p))}</span>` : ''}</div>
      <div class="sz" title="${pgSize(p).real ? t('pgReal') : t('pgEst')}">${pgSize(p).v ? `${fmt(pgSize(p).v)}${pgSize(p).real ? '' : ` <span class="dim" style="font-size:10px;font-weight:400">~</span>`}` : ''}</div>
      <div class="dim ltr" style="font-size:12px;text-align:center">${pgDate(p.date)}</div>
      <div class="row" style="gap:6px;justify-content:flex-end">${p.dirs && p.dirs.length ? `<button class="btn sm ghost" data-pgopen="${esc(p.id)}" title="${t('pgOpen')}">${icon('folder')}</button>` : ''}<button class="btn sm" data-pgdet="${esc(p.id)}">${t('pgDetails')}</button>${p.canUninstall ? `<button class="btn sm danger" data-pgun="${esc(p.id)}">${icon('trash')}${t('pgUninstall')}</button>` : `<button class="btn sm" data-pgforce="${esc(p.id)}">${t('pgForce')}</button>`}</div>
    </div>`).join('') || `<div class="empty">${t('pgNone')}</div>`}</div></div>`;
}

function pgItemLine(it) {
  const what = it.kind === 'regvalue' ? `${it.path}\\${it.name}` : it.kind === 'service' ? `${it.display || it.name} (${it.name})` : it.kind === 'task' ? `${it.path}${it.name}` : it.path;
  const meta = [t('k_' + it.kind), t('r_' + it.reason), it.size ? fmt(it.size) : '', it.keys || it.vals ? `${(it.keys || 0) + (it.vals || 0)} ${S.lang === 'ar' ? 'عنصر' : 'items'}` : ''].filter(Boolean).join(' • ');
  return `<label class="li" style="grid-template-columns:24px minmax(0,1fr) auto;${it.blocked ? 'opacity:.55;cursor:not-allowed' : ''}">
    <input type="checkbox" class="cb" data-pgsel="${it.id}" ${S.pg.sel.has(it.id) ? 'checked' : ''} ${it.blocked ? 'disabled' : ''}>
    <div style="min-width:0"><div class="pth" style="color:var(--text);font-size:12.5px" title="${esc(what)}">${esc(what)}</div><div class="dim" style="font-size:11.5px">${esc(meta)}</div></div>
    <span class="chip ${it.blocked ? 'admin' : it.confidence === 'high' ? 'safe' : 'review'}">${it.blocked ? t('b_' + (String(it.blocked).startsWith('other') ? 'other' : it.blocked)) : it.confidence === 'high' ? t('pgHigh') : t('pgMed')}</span></label>`;
}

function pgDetailsHTML() {
  const p = S.pg.target, d = S.pg.det;
  const top = `<div class="card row wrap" style="gap:14px"><img src="${S.pg.icons[p.id] || PG_FALLBACK}" style="width:40px;height:40px;object-fit:contain" alt="">
    <div class="grow" style="min-width:0"><h2 style="margin:0"><bdi>${esc(p.name)}</bdi></h2><div class="dim">${esc([p.publisher, p.version, pgDate(p.date)].filter(Boolean).join(' • '))}</div></div>
    ${p.canUninstall ? `<button class="btn danger" data-pgun="${esc(p.id)}">${icon('trash')}${t('pgUninstall')}</button>` : `<button class="btn" data-pgforce="${esc(p.id)}">${t('pgForce')}</button>`}</div>`;
  if (!d) return top + `<div class="card row" style="padding:22px;margin-top:12px"><span class="spin"></span><b>${t('pgDetLoading')}</b></div>`;
  if (!d.ok) return top + `<div class="card" style="color:var(--review);margin-top:12px">⚠️ ${esc(d.error || '')}</div>`;
  const dv = Object.entries(d.drives).sort((a, b) => b[1] - a[1]);
  return top + `<div class="sp"></div><div class="grid g3">
      <div class="card"><div class="muted">${t('pgTotal')}</div><div class="ltr" style="font-size:28px;font-weight:800;color:var(--gold2);text-align:start">${fmt(d.total)}</div><div class="dim" style="font-size:12px">${t('pgOther', d.reg, d.services, d.tasks, d.shortcuts)}</div></div>
      ${dv.map(([k, v]) => `<div class="card"><div class="muted">${t('pgOnDrive', `<b class="ltr">${esc(k)}</b>`)}</div><div class="ltr" style="font-size:22px;font-weight:800;text-align:start">${fmt(v)}</div><div class="pbar" style="margin-top:8px"><i style="width:${d.total ? Math.max(3, v / d.total * 100) : 0}%"></i></div></div>`).join('')}
    </div>
    <div class="group-title"><span>${t('pgFolders')} (${d.folders.length})</span><span class="line"></span></div>
    <div class="card" style="padding:6px"><div class="list">${d.folders.map((f) => `<div class="li" style="grid-template-columns:46px minmax(0,1fr) 90px auto;cursor:default;${f.counted ? '' : 'opacity:.6'}">
      <span class="chip admin ltr" style="font-size:11px;justify-self:center">${esc(f.drive)}</span>
      <div style="min-width:0"><div class="pth" style="color:var(--text);font-size:12.5px" title="${esc(f.path)}">${esc(f.path)}</div><div class="dim" style="font-size:11.5px">${esc([t('r_' + f.reason), t('pgFilesN', f.files), f.counted ? '' : t('pgInside')].filter(Boolean).join(' • '))}</div></div>
      <div class="sz">${fmt(f.size)}</div>
      <button class="btn sm ghost" data-act="open" data-path="${esc(f.path)}">${icon('folder')}${t('pgOpen')}</button></div>`).join('') || `<div class="empty">${t('pgNoDir')}</div>`}</div></div>`;
}

function pgWizardHTML() {
  const p = S.pg.target;
  const head = `<div class="row" style="margin-bottom:12px"><button class="btn sm ghost" data-pg="back">${S.lang === 'ar' ? '→' : '←'} ${t('pgBack')}</button></div>`;
  if (S.pg.step === 'details') return head + pgDetailsHTML();
  if (S.pg.step === 'running') return head + `<div class="card row" style="padding:22px"><span class="spin"></span><b>${t('pgRunning')}</b></div>`;
  if (S.pg.step === 'scanning') return head + `<div class="card" style="padding:22px"><div class="row"><span class="spin"></span><b>${t('pgScanning')}</b></div>${S.pg.prog ? `<div class="pbar" style="margin-top:10px;height:8px"><i style="width:${Math.max(4, S.pg.prog.done / Math.max(1, S.pg.prog.total) * 100)}%"></i></div>` : ''}</div>`;
  if (S.pg.step === 'still') return head + `<div class="card"><p>⚠️ ${t('pgStill')}</p><div class="row"><button class="btn primary" data-pg="scan">${t('pgScanAnyway')}</button></div></div>`;
  const sc = S.pg.scan;
  if (!sc) return head;
  if (!sc.ok) return head + `<div class="card" style="color:var(--review)">⚠️ ${esc(sc.error || '')}</div>`;
  const items = sc.items || [];
  const selSize = items.filter((x) => S.pg.sel.has(x.id)).reduce((a, b) => a + (b.size || 0), 0);
  const group = (conf) => items.filter((x) => (x.confidence === conf) && !x.blocked);
  const blocked = items.filter((x) => x.blocked);
  const sect = (title, arr) => arr.length ? `<div class="group-title"><span>${title} (${arr.length})</span><span class="line"></span></div><div class="card" style="padding:6px"><div class="list">${arr.map(pgItemLine).join('')}</div></div>` : '';
  return head + `<h2 style="margin:0 0 4px">${esc(t('pgLeft', p.name))}</h2><p class="muted" style="margin:0 0 12px">${t('pgLeftD')}</p>
    ${items.length ? '' : `<div class="card empty">${t('pgNoLeft')}</div>`}
    ${sc.processes && sc.processes.length ? `<label class="card row" style="cursor:pointer"><input type="checkbox" class="cb" id="pgKill" ${S.pg.kill ? 'checked' : ''}><span>${t('pgKill', sc.processes.length)} <span class="dim ltr">(${esc(sc.processes.map((x) => x.name).join(', '))})</span></span></label>` : ''}
    ${sect(t('pgHigh'), group('high'))}${sect(t('pgMed'), group('medium'))}${sect(t('pgBlocked'), blocked)}
    ${items.length ? `<div class="sticky-bar row" style="margin-top:14px"><b class="ltr">${S.pg.sel.size}</b><span class="muted">${t('selected')}</span>${selSize ? `<span class="ltr gold">${fmt(selSize)}</span>` : ''}<span class="grow"></span>
      <select id="pgMode"><option value="trash" ${S.pg.mode !== 'permanent' ? 'selected' : ''}>${t('modeTrash')}</option><option value="permanent" ${S.pg.mode === 'permanent' ? 'selected' : ''}>${t('modePerm')}</option></select>
      <button class="btn danger" data-pg="remove" ${S.pg.sel.size || (S.pg.kill && sc.processes && sc.processes.length) ? '' : 'disabled'}>${icon('trash')}${t('pgRemoveSel')}</button></div>` : ''}`;
}

async function startupHTML() {
  if (!S.pg.st) { S.pg.st = await api.stList(); }
  const r = S.pg.st;
  if (!r.ok) return `<div class="card" style="color:var(--review)">⚠️ ${esc(r.error || '')}</div>`;
  const on = r.items.filter((x) => x.enabled).length;
  const printer = /print|printer|hp |hewlett|canon|epson|brother|xerox|kyocera|ricoh|samsung print|طابع/i;
  return `<p class="muted" style="margin:0 0 12px">${t('stD')} <b class="ltr">${t('stCount', on, r.items.length)}</b></p>
    <div class="card" style="padding:6px"><div class="list">${r.items.map((x) => {
      const isPr = printer.test(`${x.name} ${x.company} ${x.desc}`);
      const core = /^(SecurityHealth|WindowsDefender|RtkAudUService|ctfmon)$/i.test(x.name) || (/^Microsoft/i.test(x.company || '') && /\\windows\\system32\\/i.test(x.file || ''));
      const locked = core || (x.hive === 'HKLM' && !S.isAdmin);
      return `<div class="li" style="grid-template-columns:minmax(0,1fr) auto auto;cursor:default;${x.enabled ? '' : 'opacity:.7'}">
        <div style="min-width:0"><div class="nm"><bdi>${esc(x.desc || x.name.replace(/\.lnk$/i, ''))}</bdi> ${x.desc && x.desc !== x.name ? `<span class="dim" style="font-weight:400;font-size:12px">(${esc(x.name)})</span>` : ''}</div>
          <div class="pth" title="${esc(x.command)}">${esc(x.command)}</div>
          <div class="row" style="gap:6px;margin-top:3px">${x.company ? `<span class="dim" style="font-size:11.5px">${esc(x.company)}</span>` : ''}<span class="chip admin" style="font-size:10px">${x.scope === 'user' ? t('stUser') : t('stMachine')}</span>${x.broken ? `<span class="chip review" style="font-size:10px">${t('stBroken')}</span>` : ''}${isPr ? `<span class="chip safe" style="font-size:10px">${t('stPrinter')}</span>` : ''}${core ? `<span class="chip safe" style="font-size:10px">${t('stCore')}</span>` : ''}</div></div>
        <span class="chip ${x.enabled ? 'safe' : 'admin'}">${x.enabled ? t('stOn') : t('stOff')}</span>
        <button class="btn sm ${x.enabled ? '' : 'primary'}" data-stset="${esc(x.id)}" data-en="${x.enabled ? 0 : 1}" ${locked ? `disabled title="${t('stNeedAdmin')}"` : ''}>${icon('power')}${x.enabled ? t('stOff') : t('stOn')}</button></div>`;
    }).join('') || `<div class="empty">${t('stNone')}</div>`}</div></div>`;
}

async function renderPrograms() {
  const el = $('#v-programs');
  const tabs = `<div class="tabs" style="margin-bottom:14px">${[['list', 'pgInstalled'], ['startup', 'pgStartup']].map(([k, l]) => `<div class="tab ${S.pg.tab === k ? 'on' : ''}" data-pgtab="${k}">${t(l)}</div>`).join('')}</div>`;
  let body;
  if (S.pg.tab === 'startup') body = await startupHTML();
  else if (S.pg.step) body = pgWizardHTML();
  else { body = pgListHTML(); loadPrograms(); }
  const focus = document.activeElement && document.activeElement.id === 'pgSearch' ? document.activeElement.selectionStart : null;
  el.innerHTML = `<h1>${t('programs')}</h1><p class="lead">${t('pgD')}</p>${tabs}${body}`;
  if (focus != null) { const s = $('#pgSearch'); s.focus(); s.setSelectionRange(focus, focus); }
}

let pgMeasTimer = null;
api.onUnMeasured((m) => {
  S.pg.meas[m.id] = m; S.pg.mprog = { done: m.done, total: m.total };
  if (S.view === 'programs' && !S.pg.step && S.pg.tab === 'list' && !pgMeasTimer) pgMeasTimer = setTimeout(() => { pgMeasTimer = null; if (document.activeElement && document.activeElement.id === 'pgSearch') return; renderPrograms(); }, m.done >= m.total ? 0 : 700);
});
api.onUnProgress((p) => { if (S.pg.step === 'scanning') { S.pg.prog = p; if (S.view === 'programs') renderPrograms(); } });

async function pgScan() {
  S.pg.step = 'scanning'; S.pg.prog = null; renderPrograms();
  const r = await api.unScan(S.pg.target.id);
  S.pg.scan = r; S.pg.step = 'result';
  S.pg.sel = new Set((r.items || []).filter((x) => x.selected).map((x) => x.id));
  renderPrograms();
}

async function pgUninstall(id, force) {
  const p = S.pg.list.find((x) => x.id === id); if (!p) return;
  const ok = await ask({ title: esc(p.name), body: force ? t('pgAskForce', esc(p.name)) : t('pgAskRun', esc(p.name)), ok: force ? t('pgForceBtn') : t('pgRunBtn'), danger: !force });
  if (!ok) return;
  S.pg.target = p; S.pg.scan = null;
  if (force) return pgScan();
  S.pg.step = 'running'; renderPrograms();
  const r = await api.unRun({ id, quiet: false });
  if (!r || r.ok === false) toast('⚠️ ' + esc((r && (r.error || r.err)) || ''), 6000);
  const still = await api.unExists(id);
  if (still) { S.pg.step = 'still'; return renderPrograms(); }
  S.pg.list = S.pg.list.filter((x) => x.id !== id);
  return pgScan();
}

document.addEventListener('click', async (e) => {
  const g = (s) => e.target.closest(s);
  let el;
  if ((el = g('[data-pgtab]'))) { S.pg.tab = el.dataset.pgtab; if (S.pg.tab === 'startup') S.pg.st = null; return renderPrograms(); }
  if ((el = g('[data-pgopen]'))) { const p = S.pg.list.find((x) => x.id === el.dataset.pgopen); if (p && p.dirs[0]) api.openFolder(p.dirs[0]); return; }
  if ((el = g('[data-pgdet]'))) {
    const p = S.pg.list.find((x) => x.id === el.dataset.pgdet); if (!p) return;
    S.pg.target = p; S.pg.det = null; S.pg.step = 'details'; renderPrograms();
    const r = await api.unDetails(p.id);
    if (S.pg.step === 'details' && S.pg.target === p) { S.pg.det = r; if (r.ok) S.pg.meas[p.id] = { size: r.total, drives: r.drives }; renderPrograms(); }
    return;
  }
  if ((el = g('[data-pgun]'))) return pgUninstall(el.dataset.pgun, false);
  if ((el = g('[data-pgforce]'))) return pgUninstall(el.dataset.pgforce, true);
  if ((el = g('[data-stset]'))) {
    el.disabled = true;
    const r = await api.stSet({ id: el.dataset.stset, enable: el.dataset.en === '1' });
    if (!r.ok) toast('⚠️ ' + esc(r.admin && !S.isAdmin ? t('stNeedAdmin') : r.error || ''), 5000);
    S.pg.st = null; return renderPrograms();
  }
  if ((el = g('[data-pg]'))) {
    const a = el.dataset.pg;
    if (a === 'measure') { const ids = S.pg.list.filter((p) => p.dirs && p.dirs.length).map((p) => p.id); S.pg.mprog = { done: 0, total: ids.length }; S.pg.sort = 'size'; renderPrograms(); api.unMeasure(ids); return; }
    if (a === 'reload') { S.pg.list = null; renderPrograms(); return loadPrograms(true); }
    if (a === 'back') { const wasDet = S.pg.step === 'details'; S.pg.step = null; S.pg.scan = null; S.pg.det = null; if (!wasDet) S.pg.list = null; return renderPrograms(); }
    if (a === 'scan') return pgScan();
    if (a === 'remove') {
      const sc = S.pg.scan; const ids = [...S.pg.sel];
      const kill = S.pg.kill && sc.processes ? sc.processes.map((x) => x.pid) : [];
      if (!(await ask({ title: esc(S.pg.target.name), body: t('pgAskRemove', ids.length), ok: t('pgRemoveSel'), danger: true }))) return;
      busy(true, t('deleting'));
      const r = await api.unRemove({ ids, mode: S.pg.mode === 'permanent' ? 'permanent' : 'trash', kill });
      busy(false);
      if (!r.ok) return toast('⚠️ ' + esc(r.error || ''), 6000);
      toast(t('pgDone', r.done, r.failed) + (r.freed ? ` • <b class="ltr gold">${fmt(r.freed)}</b>` : '') + (S.pg.mode !== 'permanent' && r.freed ? `<br>${t('trashNote')} <button class="btn sm" data-act="empty-recycle">${t('emptyRecycle')}</button>` : ''), 9000);
      S.pg.kill = false;
      return pgScan();
    }
  }
});
document.addEventListener('change', (e) => {
  const tg = e.target;
  if (tg.dataset && tg.dataset.pgsel) { const id = +tg.dataset.pgsel; tg.checked ? S.pg.sel.add(id) : S.pg.sel.delete(id); return renderPrograms(); }
  if (tg.id === 'pgKill') { S.pg.kill = tg.checked; return renderPrograms(); }
  if (tg.id === 'pgMode') { S.pg.mode = tg.value; return; }
  if (tg.id === 'pgSort') { S.pg.sort = tg.value; return renderPrograms(); }
  if (tg.id === 'pgDrive') { S.pg.drive = tg.value; return renderPrograms(); }
});
document.addEventListener('input', (e) => { if (e.target.id === 'pgSearch') { S.pg.q = e.target.value; renderPrograms(); } });
