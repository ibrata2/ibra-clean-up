// فحص ذاتي على ويندوز حقيقي (GitHub Actions): يفتح البرنامج، يمر على كل الأقسام، ويسجل كل خطأ.
// قراءة فقط — كل عملية حذف أو تغيير بالنظام ممنوعة هنا وتنسجل بدل ما تتنفذ.
const path = require('path'), fs = require('fs');
const OUT = process.env.SELFTEST_OUT || path.join(process.cwd(), 'selftest');
fs.mkdirSync(OUT, { recursive: true });
const log = [];
const L = (...a) => { const s = a.map((x) => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); log.push(s); console.log(s); fs.writeFileSync(path.join(OUT, 'log.txt'), log.join('\n')); };

const BLOCK = new Set(['junk:clean', 'junk:prevent', 'junk:preventUndo', 'delete:paths', 'tools:cleanmgr', 'tools:storageSense', 'admin:relaunch', 'history:clear',
  'msi:move', 'msi:delete', 'msi:restore', 'msi:purge', 'msi:exclude', 'msi:pickBackupDir', 'msi:export', 'msi:openLocation',
  'sys:hibernate', 'sys:shadowsKeepNewest', 'sys:shadowsLimit', 'sys:shadowsRestoreLimit', 'sys:winsxsCleanup', 'sys:windowsOld', 'sys:emptyRecycle', 'sys:revert',
  'un:run', 'un:remove', 'un:restore', 'un:openRecycle', 'un:openRegedit', 'update:download', 'update:install', 'update:openPage',
  'shell:openFolder', 'shell:openFile', 'shell:external', 'dialog:pickFolder']);
const { app, ipcMain } = require('electron');
const orig = ipcMain.handle.bind(ipcMain);
ipcMain.handle = (ch, fn) => orig(ch, async (e, ...args) => {
  if (BLOCK.has(ch)) { L('BLOCKED', ch, args); return { ok: false, error: 'selftest-blocked', blocked: true, deleted: 0, failed: 0, failures: [], done: [], sessions: [] }; }
  const t0 = Date.now();
  try {
    const r = await fn(e, ...args);
    let s = ''; try { s = JSON.stringify(r); } catch { s = String(r); }
    L('IPC', ch, (Date.now() - t0) + 'ms', s.length > 700 ? s.slice(0, 700) + '…(' + s.length + ')' : s);
    return r;
  } catch (err) { L('IPC-ERROR', ch, String(err && err.stack || err)); throw err; }
});
process.on('uncaughtException', (e) => L('MAIN-UNCAUGHT', String(e.stack || e)));
process.on('unhandledRejection', (e) => L('MAIN-REJECTION', String(e && e.stack || e)));
require('../src/main.js');

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
app.on('browser-window-created', (_e, win) => {
  win.webContents.on('console-message', (_e2, lvl, msg, line, src) => L('CONSOLE', lvl, msg, (src || '').split('/').pop() + ':' + line));
  win.webContents.on('render-process-gone', (_e2, d) => L('RENDER-GONE', d));
  win.webContents.once('did-finish-load', async () => {
    const js = (c) => win.webContents.executeJavaScript(`(async()=>{try{return await (async()=>{${c}})()}catch(e){return 'JS-ERROR '+(e&&e.stack||e)}})()`);
    let n = 0;
    const shot = async (name) => { await wait(900); const img = await win.webContents.capturePage(); fs.writeFileSync(path.join(OUT, String(++n).padStart(2, '0') + '-' + name + '.png'), img.toPNG()); };
    const step = async (name, code, ms = 1500) => { L('STEP', name); const r = await js(code); if (r !== undefined) L('RESULT', name, r); await wait(ms); await shot(name); };
    const until = async (cond, max) => { const t = Date.now(); while (Date.now() - t < max) { if (await js(`return !!(${cond})`) === true) return true; await wait(1000); } L('TIMEOUT', cond); return false; };
    try {
      await js(`window.addEventListener('error', (e) => console.error('WINDOW-ERROR', e.message, e.filename, e.lineno)); window.addEventListener('unhandledrejection', (e) => console.error('REJECTION', String(e.reason && e.reason.stack || e.reason)));`);
      await wait(4000);
      L('STATE', await js(`return JSON.stringify({lang:S.lang, admin:S.isAdmin, view:S.view, drives:S.drives, theme:document.documentElement.dataset.theme})`));
      await shot('home');
      await step('full-scan', `fullScan(); return 'started'`, 1000);
      await until(`S.full && S.full.done`, 240000); await shot('full-scan-done');
      L('FULL', await js(`return JSON.stringify(fullItems().map(i=>[i.label,i.size,i.safe]))`));
      await step('clean', `go('clean'); return 'ok'`, 4000);
      await until(`S.sys.info`, 60000);
      L('SYSINFO', await js(`return JSON.stringify(S.sys.info)`));
      await step('sys-panel', `document.querySelector('#sysPanel') && document.querySelector('#sysPanel').scrollIntoView(); return !!document.querySelector('#sysPanel')`);
      await step('hiber-off-click', `const b=document.querySelector('[data-sys="hiber-off"]'); if(!b) return 'no button'; if(b.disabled) return 'disabled'; b.click(); return 'clicked'`, 1200);
      await step('hiber-off-confirm', `const b=document.querySelector('#modal.on [data-a=yes], #modal [data-a=yes]'); if(!b) return 'no modal'; b.click(); return 'yes'`, 3000);
      await step('winsxs-analyze', `const b=document.querySelector('[data-sys="winsxs-analyze"]'); if(!b) return 'no button'; if(b.disabled) return 'disabled'; b.click(); return 'clicked'`, 2000);
      await until(`!S.sys.busy`, 600000); await shot('winsxs-report');
      L('DISM', await js(`return S.sys.report`));
      await step('installer', `go('installer'); return 'ok'`, 2000);
      await step('installer-scan', `const b=document.querySelector('[data-mact=scan]'); if(!b) return 'no button'; b.click(); return 'clicked'`, 2000);
      await until(`S.msi && (S.msi.res || S.msi.err)`, 300000); await shot('installer-result');
      await step('analyzer', `go('analyzer'); return 'ok'`);
      await step('large', `go('large'); return 'ok'`);
      await step('types', `go('types'); return 'ok'`);
      await step('smart', `go('smart'); return 'ok'`);
      for (const tb of ['history', 'sys', 'msi', 'un']) await step('restore-' + tb, `go('restore'); S.rc.tab='${tb}'; await renderRestore(); return 'ok'`);
      await step('programs', `go('programs'); return 'ok'`, 1000);
      await until(`S.pg.list`, 120000); await wait(3000); await shot('programs-list');
      L('PROGRAMS', await js(`return S.pg.list.length + ' ' + JSON.stringify(S.pg.list.slice(0,8).map(p=>[p.name,p.type,p.sizeBytes,p.canUninstall]))`));
      L('ICONS', await js(`return Object.keys(S.pg.icons).length`));
      await step('programs-measure', `document.querySelector('[data-pg=measure]').click(); return 'clicked'`, 1000);
      await until(`S.pg.mprog && S.pg.mprog.done >= S.pg.mprog.total`, 600000); await wait(1500); await shot('programs-measured');
      L('MEASURED', await js(`return JSON.stringify(Object.entries(S.pg.meas).sort((a,b)=>b[1].size-a[1].size).slice(0,10).map(([k,v])=>[S.pg.list.find(p=>p.id===k).name, v.size, v.drives]))`));
      await step('programs-details', `const p=S.pg.list.find(x=>/chrome/i.test(x.name))||S.pg.list[0]; document.querySelector('[data-pgdet="'+CSS.escape(p.id)+'"]').click(); return p.name`, 1000);
      await until(`S.pg.det`, 180000); await wait(800); await shot('programs-details');
      L('DETAILS', await js(`return JSON.stringify({total:S.pg.det.total, drives:S.pg.det.drives, folders:(S.pg.det.folders||[]).map(f=>[f.path,f.size,f.counted])})`));
      await js(`document.querySelector('[data-pg=back]').click()`); await wait(800);
      await step('programs-force-scan', `const p=S.pg.list.find(x=>/7-zip/i.test(x.name))||S.pg.list[0]; S.pg.target=p; await pgScan(); return p.name+' items='+(S.pg.scan.items||[]).length+' ok='+S.pg.scan.ok+' '+(S.pg.scan.error||'')`, 1500);
      L('LEFTOVERS', await js(`return JSON.stringify((S.pg.scan.items||[]).slice(0,25).map(x=>[x.kind,x.confidence,x.reason,x.blocked||'',x.path,x.name||'']))`));
      await step('startup', `S.pg.step=null; S.pg.tab='startup'; S.pg.st=null; await renderPrograms(); return JSON.stringify(S.pg.st).slice(0,1500)`, 1500);
      // تجربة الإيقاف والتشغيل فعلياً (جهاز GitHub مؤقت) — يرجع مثل ما جان
      L('ST-TOGGLE', await js(`const r0=await api.stList(); const it=r0.items.find(x=>x.enabled && !/SecurityHealth/i.test(x.name)); if(!it) return 'no item'; const a=await api.stSet({id:it.id,enable:false}); const r1=await api.stList(); const off=r1.items.find(x=>x.id===it.id).enabled; const b=await api.stSet({id:it.id,enable:true}); const r2=await api.stList(); const on=r2.items.find(x=>x.id===it.id).enabled; return JSON.stringify({name:it.name,a,b,afterOff:off,afterOn:on})`));
      await step('startup-toggle-blocked', `const b=document.querySelector('[data-stset]'); if(!b) return 'none'; b.click(); return 'clicked'`, 2000);
      await step('settings', `go('settings'); return 'ok'`, 2500);
      L('SETTINGS-TEXT', await js(`return document.querySelector('#v-settings').innerText.slice(0,1500)`));
      for (const th of ['glass-white-red', 'glass-white', 'glass-clear', 'dark', 'light', 'system', 'glass-red'])
        await step('theme-' + th, `const b=document.querySelector('[data-theme-pick="${th}"]'); if(!b) return 'missing'; b.click(); await new Promise(r=>setTimeout(r,600)); return document.documentElement.dataset.theme`, 800);
      await step('lang-en', `document.querySelector('[data-lang-pick=en]').click(); return 'ok'`);
      await step('lang-ar', `document.querySelector('[data-lang-pick=ar]').click(); return 'ok'`);
      await step('update-check', `const b=document.querySelector('[data-uact=check]'); if(!b) return 'missing'; b.click(); return 'clicked'`, 6000);
      await step('installer-backup-dir', `go('settings'); return document.querySelector('#v-settings').innerText.includes('Installer') || document.querySelector('#v-settings').innerText.includes('التثبيت')`);
      await step('about', `go('about'); return 'ok'`);
      L('UNLIST-COUNT', await js(`const r = await api.unList(); return Array.isArray(r) ? r.length : JSON.stringify(r).slice(0,500)`));
    } catch (e) { L('SELFTEST-ERROR', String(e.stack || e)); }
    L('DONE');
    app.quit();
  });
});
