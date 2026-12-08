// IBRA CLEAN UP — مكونات ويندوز الكبيرة: ملف السبات، مخزن المكونات WinSxS، نقاط الاستعادة، Windows.old، سلة المحذوفات
// كل إجراء بأدوات مايكروسوفت الرسمية (powercfg، DISM، WMI، cleanmgr) — بدون تغيير ملكية ملفات النظام
// كل تغيير ينحفظ بـ «تغييرات النظام» حتى يرجع بضغطة من مركز الاستعادة
// برمجة وتطوير ابراهيم الخزرجي — IBRAPROGRAM
const { execFile, spawn } = require('child_process');
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');

const IS_WIN = process.platform === 'win32';
const FAKE = process.env.IBRA_SYS_FAKE || null; // للاختبار فقط

const PS_INFO = String.raw`
$ErrorActionPreference='SilentlyContinue'
[Console]::OutputEncoding=[Text.Encoding]::UTF8
$r=[ordered]@{}
$h=Get-Item -Force -LiteralPath "$env:SystemDrive\hiberfil.sys"
$r.hiberSize= if($h){[int64]$h.Length}else{0}
$p=Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\Power'
$r.hiberEnabled= if($p -and $p.PSObject.Properties['HibernateEnabled']){[int]$p.HibernateEnabled}else{-1}
$r.hiberType= if($p -and $p.PSObject.Properties['HiberFileType']){[int]$p.HiberFileType}else{-1}
$vol=Get-CimInstance Win32_Volume -Filter ("DriveLetter='"+$env:SystemDrive+"'")
$used=[int64]0; $max=[int64]0; $alloc=[int64]0
foreach($s in (Get-CimInstance Win32_ShadowStorage)){ if((-not $vol) -or ($s.Volume.DeviceID -eq $vol.DeviceID)){ $used+=[int64]$s.UsedSpace; $max+=[int64]$s.MaxSpace; $alloc+=[int64]$s.AllocatedSpace } }
$r.shadowUsed=$used; $r.shadowMax=$max; $r.shadowAlloc=$alloc
$sc=@(Get-CimInstance Win32_ShadowCopy | Where-Object { (-not $vol) -or ($_.VolumeName -eq $vol.DeviceID) })
$r.shadowCount=$sc.Count
$r.shadowNewest= if($sc.Count){ ($sc | Sort-Object InstallDate | Select-Object -Last 1).InstallDate.ToString('o') }else{''}
$r.volSize= if($vol){[int64]$vol.Capacity}else{0}
$r.winOld=(Test-Path "$env:SystemDrive\Windows.old")
$r | ConvertTo-Json -Compress
`;

const PS_SHADOWS_KEEP_NEWEST = String.raw`
$ErrorActionPreference='Stop'
[Console]::OutputEncoding=[Text.Encoding]::UTF8
$vol=Get-CimInstance Win32_Volume -Filter ("DriveLetter='"+$env:SystemDrive+"'")
$all=@(Get-CimInstance Win32_ShadowCopy | Where-Object { $_.VolumeName -eq $vol.DeviceID } | Sort-Object InstallDate)
$n=0; $err=''
if($all.Count -gt 1){ foreach($s in $all[0..($all.Count-2)]){ try{ Remove-CimInstance -InputObject $s; $n++ }catch{ $err=[string]$_.Exception.Message } } }
[ordered]@{ok=$true; deleted=$n; kept=[Math]::Min(1,$all.Count); err=$err} | ConvertTo-Json -Compress
`;

module.exports = function registerSystem({ ipcMain, send, readJSON, writeJSON, addHistory, ENV }) {
  const SYS = ENV.SYS;
  const fake = FAKE ? JSON.parse(fs.readFileSync(FAKE, 'utf8')) : null;
  const saveFake = () => { if (FAKE) fs.writeFileSync(FAKE, JSON.stringify(fake, null, 1)); };

  function run(cmd, args, timeout = 120000) {
    return new Promise((resolve) => {
      execFile(cmd, args, { windowsHide: true, timeout, maxBuffer: 32 * 1024 * 1024 }, (err, stdout, stderr) =>
        resolve({ ok: !err, code: err ? (err.code ?? 1) : 0, out: String(stdout || ''), err: String(stderr || '') }));
    });
  }
  function ps(script, timeout) {
    const enc = Buffer.from(script, 'utf16le').toString('base64');
    return run('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', enc], timeout).then((r) => {
      const t = r.out.trim(); const i = t.indexOf('{');
      try { return i >= 0 ? JSON.parse(t.slice(i)) : null; } catch { return null; }
    });
  }
  async function freeC() { try { const s = await fsp.statfs(IS_WIN ? SYS + '\\' : '/'); return s.bavail * s.bsize; } catch { return null; } }
  if (fake) { /* eslint-disable-line */ }

  // ───── سجل تغييرات النظام (للرجوع) ─────
  function recordChange(c) {
    const s = readJSON('settings.json', {});
    const list = (s.sysChanges || []).filter((x) => x.id !== c.id);
    list.unshift({ ...c, at: Date.now() });
    writeJSON('settings.json', { ...s, sysChanges: list.slice(0, 100) });
  }
  function clearChange(id) {
    const s = readJSON('settings.json', {});
    writeJSON('settings.json', { ...s, sysChanges: (s.sysChanges || []).filter((x) => x.id !== id) });
  }

  async function info() {
    if (fake) return { ok: true, ...fake.info };
    if (!IS_WIN) return { ok: false };
    const r = await ps(PS_INFO, 60000);
    return r ? { ok: true, ...r } : { ok: false };
  }

  // ───── ملف السبات ─────
  async function hibernate(mode) {
    const before = await freeC();
    let r;
    if (fake) { fake.info.hiberEnabled = mode === 'off' ? 0 : 1; fake.info.hiberSize = mode === 'off' ? 0 : mode === 'reduced' ? Math.round(fake.info.fullHiber / 2) : fake.info.fullHiber; saveFake(); r = { ok: true }; }
    else if (mode === 'off') r = await run('powercfg.exe', ['/hibernate', 'off']);
    else if (mode === 'reduced') { await run('powercfg.exe', ['/hibernate', 'on']); r = await run('powercfg.exe', ['/h', '/type', 'reduced']); }
    else { await run('powercfg.exe', ['/hibernate', 'on']); r = await run('powercfg.exe', ['/h', '/type', 'full']); }
    if (!r.ok) return { ok: false, error: (r.err || r.out).trim() || 'powercfg failed' };
    const after = await freeC();
    const freed = before != null && after != null ? Math.max(0, after - before) : 0;
    if (mode === 'on') clearChange('hibernate');
    else recordChange({ id: 'hibernate', kind: 'hibernate', value: mode, revert: 'on' });
    addHistory({ kind: 'sys-hibernate', mode, freed });
    return { ok: true, freed };
  }

  // ───── نقاط الاستعادة ─────
  async function shadowsKeepNewest() {
    const before = await freeC();
    let r;
    if (fake) { const n = Math.max(0, fake.info.shadowCount - 1); fake.info.shadowCount = Math.min(1, fake.info.shadowCount); fake.info.shadowUsed = Math.round(fake.info.shadowUsed / (n + 1)); saveFake(); r = { ok: true, deleted: n }; }
    else r = await ps(PS_SHADOWS_KEEP_NEWEST, 600000);
    if (!r || !r.ok) return { ok: false, error: (r && r.err) || 'failed' };
    const after = await freeC();
    const freed = before != null && after != null ? Math.max(0, after - before) : 0;
    addHistory({ kind: 'sys-shadows', count: r.deleted, freed });
    return { ok: true, deleted: r.deleted, freed, err: r.err };
  }
  async function shadowsLimit(pct) {
    const p = Math.max(2, Math.min(50, Number(pct) || 5));
    const prev = (await info()).shadowMax;
    let r;
    if (fake) { fake.info.shadowMax = Math.round(fake.info.volSize * p / 100); saveFake(); r = { ok: true }; }
    else r = await run('vssadmin.exe', ['resize', 'shadowstorage', `/for=${SYS}`, `/on=${SYS}`, `/maxsize=${p}%`]);
    if (!r.ok) return { ok: false, error: (r.out || r.err).trim().split(/\r?\n/).slice(-2).join(' ') };
    recordChange({ id: 'shadowlimit', kind: 'shadowlimit', value: p + '%', prevBytes: prev, revert: prev });
    addHistory({ kind: 'sys-shadowlimit', mode: p + '%' });
    return { ok: true };
  }
  async function shadowsRestoreLimit(bytes) {
    const r = fake ? { ok: true } : await run('vssadmin.exe', ['resize', 'shadowstorage', `/for=${SYS}`, `/on=${SYS}`, bytes && bytes > 0 && bytes < 9e18 ? `/maxsize=${Math.round(bytes / 1048576)}MB` : '/maxsize=UNBOUNDED']);
    if (fake) { fake.info.shadowMax = bytes; saveFake(); }
    if (r.ok) clearChange('shadowlimit');
    return { ok: r.ok, error: r.ok ? '' : (r.out || r.err).trim() };
  }

  // ───── مخزن المكونات WinSxS (DISM) ─────
  let dismProc = null;
  function dism(args, stage) {
    return new Promise((resolve) => {
      if (fake) {
        let i = 0;
        const t = setInterval(() => { i += 25; send('sys:progress', { stage, pct: i }); if (i >= 100) { clearInterval(t); if (stage === 'cleanup') { fake.freeAfterDism = true; saveFake(); } resolve({ ok: true, code: 0, text: fake.dismText || '' }); } }, 60);
        return;
      }
      const p = spawn('dism.exe', args, { windowsHide: true });
      dismProc = p;
      let text = '';
      const onData = (d) => {
        const s = d.toString('utf8');
        text += s;
        const m = s.match(/(\d{1,3}(?:[.,]\d)?)\s?%/g);
        if (m) send('sys:progress', { stage, pct: parseFloat(m[m.length - 1].replace(',', '.')) });
      };
      p.stdout.on('data', onData); p.stderr.on('data', onData);
      p.on('close', (code) => { dismProc = null; resolve({ ok: code === 0, code, text }); });
      p.on('error', (e) => { dismProc = null; resolve({ ok: false, code: -1, text: String(e.message) }); });
    });
  }
  // نعرض تقرير DISM نفسه بلغة ويندوز، بدون أسطر التقدم
  const tidy = (t) => String(t || '').split(/\r\n|\r|\n/).map((l) => l.replace(/\[[=\s\d.,%]*\]/g, '').trimEnd()).filter((l) => l.trim() && !/^Deployment Image Servicing|^Copyright|^Version:|^Image Version/i.test(l.trim())).join('\n');
  async function winsxsAnalyze() {
    const r = await dism(['/Online', '/Cleanup-Image', '/AnalyzeComponentStore'], 'analyze');
    return { ok: r.ok, report: tidy(r.text), code: r.code };
  }
  async function winsxsCleanup(resetBase) {
    const before = await freeC();
    const args = ['/Online', '/Cleanup-Image', '/StartComponentCleanup'];
    if (resetBase) args.push('/ResetBase');
    const r = await dism(args, 'cleanup');
    const after = await freeC();
    const freed = before != null && after != null ? Math.max(0, after - before) : 0;
    addHistory({ kind: 'sys-winsxs', mode: resetBase ? 'resetbase' : 'cleanup', freed, failed: r.ok ? 0 : 1 });
    return { ok: r.ok, freed, report: tidy(r.text), code: r.code };
  }

  // ───── Windows.old عبر أداة تنظيف ويندوز الرسمية ─────
  async function windowsOld() {
    if (fake) { fake.info.winOld = false; saveFake(); return { ok: true, freed: 0 }; }
    const before = await freeC();
    // أمان: نمسح رقم 0777 من كل فئات أداة التنظيف أولاً، حتى أداة ويندوز تحذف Windows.old بس وما تلمس شي ثاني (مثل مجلد التنزيلات)
    const root = 'HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Explorer\\VolumeCaches';
    const clear = await ps(`$n=0; Get-ChildItem 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Explorer\\VolumeCaches' | ForEach-Object { if ($null -ne (Get-ItemProperty -Path $_.PSPath -Name StateFlags0777 -ErrorAction SilentlyContinue)) { Remove-ItemProperty -Path $_.PSPath -Name StateFlags0777 -ErrorAction Stop; $n++ } }; @{ok=$true; cleared=$n} | ConvertTo-Json -Compress`, 60000);
    if (!clear || !clear.ok) return { ok: false, error: 'admin' };
    const key = root + '\\Previous Installations';
    const set = await run('reg.exe', ['add', key, '/v', 'StateFlags0777', '/t', 'REG_DWORD', '/d', '2', '/f']);
    if (!set.ok) return { ok: false, error: 'admin' };
    await run('cleanmgr.exe', ['/sagerun:777'], 3 * 3600000);
    await run('reg.exe', ['delete', key, '/v', 'StateFlags0777', '/f']);
    const after = await freeC();
    const freed = before != null && after != null ? Math.max(0, after - before) : 0;
    addHistory({ kind: 'sys-winold', freed });
    return { ok: true, freed, stillThere: fs.existsSync(SYS + '\\Windows.old') };
  }

  async function emptyRecycle() {
    const before = await freeC();
    if (!fake && IS_WIN) await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', 'Clear-RecycleBin -Force -ErrorAction SilentlyContinue']);
    const after = await freeC();
    const freed = before != null && after != null ? Math.max(0, after - before) : 0;
    addHistory({ kind: 'sys-recycle', freed });
    return { ok: true, freed };
  }

  ipcMain.handle('sys:info', () => info());
  ipcMain.handle('sys:hibernate', (_e, mode) => hibernate(mode));
  ipcMain.handle('sys:shadowsKeepNewest', () => shadowsKeepNewest());
  ipcMain.handle('sys:shadowsLimit', (_e, pct) => shadowsLimit(pct));
  ipcMain.handle('sys:shadowsRestoreLimit', (_e, bytes) => shadowsRestoreLimit(bytes));
  ipcMain.handle('sys:winsxsAnalyze', () => winsxsAnalyze());
  ipcMain.handle('sys:winsxsCleanup', (_e, resetBase) => winsxsCleanup(!!resetBase));
  ipcMain.handle('sys:cancel', () => { try { dismProc && dismProc.kill(); } catch { } return true; });
  ipcMain.handle('sys:windowsOld', () => windowsOld());
  ipcMain.handle('sys:emptyRecycle', () => emptyRecycle());
  ipcMain.handle('sys:changes', () => readJSON('settings.json', {}).sysChanges || []);
  ipcMain.handle('sys:revert', async (_e, id) => {
    const c = (readJSON('settings.json', {}).sysChanges || []).find((x) => x.id === id);
    if (!c) return { ok: false };
    if (c.kind === 'hibernate') return hibernate('on');
    if (c.kind === 'shadowlimit') return shadowsRestoreLimit(c.prevBytes);
    return { ok: false };
  });
};
