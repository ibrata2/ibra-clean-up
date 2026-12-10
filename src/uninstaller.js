// IBRA CLEAN UP — إلغاء تثبيت البرامج من جذورها
// 1) يشغّل مُزيل البرنامج الرسمي  2) يفحص البقايا (ملفات، رجستري، اختصارات، خدمات، مهام مجدولة، تشغيل تلقائي)
// 3) يعرضها للمستخدم  4) ياخذ نسخة احتياطية (رجستري .reg، مهام XML، إعدادات الخدمات) ثم يحذف المحدد فقط
// الحماية: لا يلمس جذور النظام، ولا مجلد أو مفتاح يخص برنامج ثاني مثبت، ولا مفاتيح Microsoft/Classes/Policies
// برمجة وتطوير ابراهيم الخزرجي — IBRAPROGRAM
const path = require('path');
const fs = require('fs');
const fsp = require('fs/promises');
const os = require('os');
const { execFile } = require('child_process');

const IS_WIN = process.platform === 'win32';
const FAKE = process.env.IBRA_UNINST_FAKE || null; // للاختبار فقط
const toArr = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);

// ═════════════ سكربتات PowerShell ═════════════
const PS_HEAD = "$ErrorActionPreference='SilentlyContinue'\n[Console]::OutputEncoding=[Text.Encoding]::UTF8\n";

const PS_PROGRAMS = PS_HEAD + String.raw`
$roots=@(
 @{h='HKLM';p='SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall';arch='x64'},
 @{h='HKLM';p='SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall';arch='x86'},
 @{h='HKCU';p='Software\Microsoft\Windows\CurrentVersion\Uninstall';arch='user'})
$list=New-Object System.Collections.ArrayList
foreach($r in $roots){
  $base = if($r.h -eq 'HKLM'){[Microsoft.Win32.Registry]::LocalMachine}else{[Microsoft.Win32.Registry]::CurrentUser}
  $k=$base.OpenSubKey($r.p); if(-not $k){continue}
  foreach($n in $k.GetSubKeyNames()){
    $s=$k.OpenSubKey($n); if(-not $s){continue}
    $g={param($x) $v=$s.GetValue($x); if($v -ne $null){[string]$v}else{''}}
    $name=& $g 'DisplayName'
    if((-not $name) -or ((& $g 'SystemComponent') -eq '1') -or (& $g 'ParentKeyName') -or ((& $g 'ReleaseType') -match 'Update|Hotfix|Security')){ $s.Close(); continue }
    [void]$list.Add([ordered]@{ key=($r.h+'\'+$r.p+'\'+$n); keyName=$n; scope=$r.arch; name=$name; version=(& $g 'DisplayVersion'); publisher=(& $g 'Publisher'); location=(& $g 'InstallLocation'); uninstall=(& $g 'UninstallString'); quiet=(& $g 'QuietUninstallString'); icon=(& $g 'DisplayIcon'); size=(& $g 'EstimatedSize'); date=(& $g 'InstallDate'); msi=((& $g 'WindowsInstaller') -eq '1'); noRemove=((& $g 'NoRemove') -eq '1'); type='win32' })
    $s.Close()
  }
  $k.Close()
}
foreach($a in (Get-AppxPackage -PackageTypeFilter Main)){
  if($a.IsFramework -or $a.NonRemovable -or ([string]$a.SignatureKind -eq 'System')){continue}
  $dn=$a.Name
  try{ $m=Get-AppxPackageManifest -Package $a.PackageFullName; $d=[string]$m.Package.Properties.DisplayName; if($d -and $d -notmatch '^ms-resource'){$dn=$d} }catch{}
  $pub = ([string]$a.Publisher) -replace '^CN=([^,]+).*','$1'
  [void]$list.Add([ordered]@{ key=''; keyName=$a.PackageFullName; scope='store'; name=$dn; version=[string]$a.Version; publisher=$pub; location=[string]$a.InstallLocation; uninstall=''; quiet=''; icon=''; size=''; date=''; msi=$false; noRemove=$false; type='appx'; family=$a.PackageFamilyName; fullName=$a.PackageFullName })
}
$adm=([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
[ordered]@{ ok=$true; admin=$adm; programs=@($list) } | ConvertTo-Json -Depth 4 -Compress
`;

const PS_REG = PS_HEAD + String.raw`
$req = Get-Content -Raw -Encoding UTF8 $env:IBRA_LIST | ConvertFrom-Json
$out=@{}
foreach($r in $req){
  $hive,$sub = $r.path -split '\\',2
  $base = switch($hive){ 'HKCU'{[Microsoft.Win32.Registry]::CurrentUser} 'HKLM'{[Microsoft.Win32.Registry]::LocalMachine} 'HKU'{[Microsoft.Win32.Registry]::Users} default {$null} }
  $o=[ordered]@{exists=$false;subkeys=@();values=@{};keys=0;vals=0}
  if($base){
    $k = if($sub){$base.OpenSubKey($sub)}else{$base}
    if($k){
      $o.exists=$true
      $o.subkeys=@($k.GetSubKeyNames())
      $vals=@{}
      foreach($n in $k.GetValueNames()){ $v=$k.GetValue($n,$null,'DoNotExpandEnvironmentNames'); if($v -is [array]){$v=($v -join ' ')}; $nm= if($n -eq ''){'(default)'}else{$n}; $vals[$nm]=[string]$v }
      $o.values=$vals
      if($r.count){
        $kc=0; $vc=$k.ValueCount; $stack=New-Object System.Collections.Stack; $stack.Push($k)
        while($stack.Count -gt 0 -and $kc -lt 20000){ $c=$stack.Pop(); foreach($sn in $c.GetSubKeyNames()){ $ch=$c.OpenSubKey($sn); if($ch){ $kc++; $vc+=$ch.ValueCount; $stack.Push($ch) } } }
        $o.keys=$kc; $o.vals=$vc
      }
    }
  }
  $out[$r.path]=$o
}
$out | ConvertTo-Json -Depth 5 -Compress
`;

const PS_SHORTCUTS = PS_HEAD + String.raw`
$sh=New-Object -ComObject WScript.Shell
$req=Get-Content -Raw -Encoding UTF8 $env:IBRA_LIST | ConvertFrom-Json
$out=@{}
foreach($p in $req){ try{ $l=$sh.CreateShortcut($p); $out[$p]=[string]$l.TargetPath }catch{} }
$out | ConvertTo-Json -Compress
`;

// خدمات وبرامج ومهام غير تابعة لويندوز — القرار بأيها يخص البرنامج يصير بـ JavaScript
const PS_SYSTEM = PS_HEAD + String.raw`
$win=($env:WINDIR).ToLower()
$svc=New-Object System.Collections.ArrayList
foreach($s in (Get-CimInstance Win32_Service)){ $p=[string]$s.PathName; if($p -and -not $p.ToLower().Contains($win)){ [void]$svc.Add([ordered]@{name=$s.Name;display=$s.DisplayName;path=$p;start=$s.StartMode;state=$s.State}) } }
$tasks=New-Object System.Collections.ArrayList
foreach($t in (Get-ScheduledTask)){ if($t.TaskPath -like '\Microsoft\*'){continue}; $ex=''; foreach($a in $t.Actions){ if($a.Execute){ $ex=[Environment]::ExpandEnvironmentVariables([string]$a.Execute); break } }; [void]$tasks.Add([ordered]@{path=$t.TaskPath;name=$t.TaskName;exec=$ex}) }
$procs=New-Object System.Collections.ArrayList
foreach($p in (Get-Process)){ try{ $pp=[string]$p.Path; if($pp -and -not $pp.ToLower().StartsWith($win)){ [void]$procs.Add([ordered]@{pid=$p.Id;name=$p.ProcessName;path=$pp}) } }catch{} }
[ordered]@{services=@($svc);tasks=@($tasks);processes=@($procs)} | ConvertTo-Json -Depth 4 -Compress
`;

const PS_OPS = "$ErrorActionPreference='Continue'\n[Console]::OutputEncoding=[Text.Encoding]::UTF8\n" + String.raw`
$ops=Get-Content -Raw -Encoding UTF8 $env:IBRA_LIST | ConvertFrom-Json
$res=New-Object System.Collections.ArrayList
foreach($o in $ops){
 $r=[ordered]@{id=$o.id;ok=$false;err='';cfg=$null}
 try{
  switch($o.type){
   'regkey' {
      $null = & reg.exe export $o.path $o.file /y 2>&1
      if($LASTEXITCODE -ne 0){ throw 'export failed' }
      $null = & reg.exe delete $o.path /f 2>&1
      if($LASTEXITCODE -ne 0){ throw 'access denied' }
      $r.ok=$true }
   'regvalue' {
      $null = & reg.exe export $o.path $o.file /y 2>&1
      if($LASTEXITCODE -ne 0){ throw 'export failed' }
      $null = & reg.exe delete $o.path /v $o.name /f 2>&1
      if($LASTEXITCODE -ne 0){ throw 'access denied' }
      $r.ok=$true }
   'service' {
      $c=Get-CimInstance Win32_Service -Filter ("Name='"+([string]$o.name).Replace("'","''")+"'")
      if($c){ $r.cfg=[ordered]@{name=$c.Name;display=$c.DisplayName;path=$c.PathName;start=$c.StartMode;desc=$c.Description} }
      $null = & sc.exe stop $o.name 2>&1
      Start-Sleep -Milliseconds 800
      $null = & sc.exe delete $o.name 2>&1
      if($LASTEXITCODE -ne 0){ throw 'access denied' }
      $r.ok=$true }
   'task' {
      Export-ScheduledTask -TaskName $o.name -TaskPath $o.path -ErrorAction Stop | Out-File -LiteralPath $o.file -Encoding Unicode
      Unregister-ScheduledTask -TaskName $o.name -TaskPath $o.path -Confirm:$false -ErrorAction Stop
      $r.ok=$true }
   'kill' { Stop-Process -Id $o.pid -Force -ErrorAction Stop; $r.ok=$true }
   'regimport' { $null = & reg.exe import $o.file 2>&1; if($LASTEXITCODE -ne 0){ throw 'import failed' }; $r.ok=$true }
   'taskimport' { $xml=Get-Content -Raw -LiteralPath $o.file; Register-ScheduledTask -Xml $xml -TaskName $o.name -TaskPath $o.path -Force -ErrorAction Stop | Out-Null; $r.ok=$true }
   'servicecreate' {
      $st = switch([string]$o.cfg.start){ 'Auto' {'Automatic'} 'Disabled' {'Disabled'} default {'Manual'} }
      New-Service -Name $o.cfg.name -BinaryPathName $o.cfg.path -DisplayName $o.cfg.display -StartupType $st -ErrorAction Stop | Out-Null
      $r.ok=$true }
   'appx' { Remove-AppxPackage -Package $o.fullName -ErrorAction Stop; $r.ok=$true }
  }
 }catch{ $r.err=[string]$_.Exception.Message }
 [void]$res.Add($r)
}
@($res) | ConvertTo-Json -Depth 4 -Compress
`;

const PS_RUN = "$ErrorActionPreference='Stop'\n[Console]::OutputEncoding=[Text.Encoding]::UTF8\n" + String.raw`
$q=Get-Content -Raw -Encoding UTF8 $env:IBRA_LIST | ConvertFrom-Json
try{
  if($q.args){ $p=Start-Process -FilePath $q.file -ArgumentList $q.args -PassThru } else { $p=Start-Process -FilePath $q.file -PassThru }
  $p.WaitForExit()
  $code=$null; try{ $code=$p.ExitCode }catch{}
  [ordered]@{ok=$true;code=$code} | ConvertTo-Json -Compress
}catch{ [ordered]@{ok=$false;err=[string]$_.Exception.Message} | ConvertTo-Json -Compress }
`;

function runPS(script, list, timeout = 300000) {
  return new Promise((resolve) => {
    let listFile = null;
    const env = { ...process.env };
    if (list !== undefined) {
      listFile = path.join(os.tmpdir(), `ibra-un-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}.json`);
      fs.writeFileSync(listFile, JSON.stringify(list), 'utf8');
      env.IBRA_LIST = listFile;
    }
    const enc = Buffer.from(script, 'utf16le').toString('base64');
    execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', enc],
      { windowsHide: true, timeout, maxBuffer: 64 * 1024 * 1024, env }, (err, stdout, stderr) => {
        if (listFile) fs.rm(listFile, { force: true }, () => {});
        const txt = String(stdout || '').trim();
        const start = txt.search(/[[{]/);
        if (start < 0) return resolve({ ok: false, error: (err && err.message) || String(stderr || 'no output') });
        try { resolve({ ok: true, data: JSON.parse(txt.slice(start)) }); }
        catch (e) { resolve({ ok: false, error: 'JSON: ' + e.message }); }
      });
  });
}

// ═════════════ مطابقة الأسماء ═════════════
const GENERIC = new Set(['microsoft', 'windows', 'google', 'update', 'updater', 'common', 'commonfiles', 'shared', 'intel', 'nvidia', 'amd', 'realtek', 'packages', 'temp', 'tmp', 'cache', 'programs', 'program', 'programfiles', 'apps', 'app', 'application', 'applications', 'software', 'system', 'setup', 'installer', 'install', 'data', 'user', 'users', 'local', 'roaming', 'locallow', 'tools', 'tool', 'driver', 'drivers', 'runtime', 'redistributable', 'service', 'services', 'helper', 'launcher', 'client', 'desktop', 'studio', 'player', 'free', 'pro', 'plus', 'edition', 'bit', 'version', 'the', 'inc', 'llc', 'ltd', 'corp', 'corporation', 'company', 'team', 'games', 'game', 'documents', 'downloads', 'music', 'videos', 'pictures', 'startmenu', 'start', 'menu', 'publisher', 'unknown', 'default', 'classes', 'policies', 'wow6432node', 'clients', 'registeredapplications', 'odbc', 'mozilla', 'apple', 'adobe', 'oracle', 'java', 'python', 'node', 'nodejs', 'git', 'logs', 'log', 'crashdumps', 'crashpad', 'config', 'settings', 'plugins', 'extensions', 'manager', 'browser', 'center', 'centre', 'suite', 'tray', 'agent']);
const DENY_DIR_NAMES = new Set(['commonfiles', 'windowsapps', 'microsoft', 'windowsdefender', 'windowsdefenderadvancedthreatprotection', 'windowsnt', 'windowsmail', 'windowsmediaplayer', 'windowsphotoviewer', 'windowsportabledevices', 'windowssecurity', 'windowssidebar', 'internetexplorer', 'modifiablewindowsapps', 'referenceassemblies', 'msbuild', 'dotnet', 'packages', 'installer', 'temp', 'microsoftshared', 'windowspowershell', 'uninstallinformation', 'microsoftnet', 'microsoftsdks', 'packagecache', 'regid1991060com.microsoft', 'ssh', 'nuget', 'npmcache', 'npm']);
const DENY_REG_SUB = new Set(['microsoft', 'classes', 'policies', 'wow6432node', 'clients', 'registeredapplications', 'odbc', 'intel', 'description', 'hardware', 'system', 'setup', 'appdatalow', 'appeventsanddefaults', 'keyboardlayout', 'environment', 'console', 'controlpanel', 'printers', 'network', 'volatileenvironment', 'eventlabels', 'partner', 'oem', 'defaultusers']);

const norm = (s) => String(s || '').toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}]+/gu, '');
function cleanName(s) {
  return String(s || '')
    .replace(/\(.*?\)|\[.*?\]/g, ' ')
    .replace(/\b(v(ersion)?\s*)?\d+([._]\d+)+[\w-]*/gi, ' ')
    .replace(/\b(x64|x86|64-bit|32-bit|64 bit|32 bit|amd64|win64|win32|arm64|for windows|remove only)\b/gi, ' ')
    .replace(/\s+[-–—|:]\s*$/, '')
    .replace(/\s+/g, ' ').trim();
}
const cleanPublisher = (s) => String(s || '').replace(/,?\s*\b(inc|ltd|llc|gmbh|corp|corporation|co|company|limited|software|technologies|technology|s\.?a\.?|b\.?v\.?|ag)\b\.?/gi, ' ').replace(/\s+/g, ' ').trim();
const isGuid = (s) => /^\{?[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\}?$/i.test(String(s || ''));

function exeFromCommand(cmd) {
  const s = String(cmd || '').trim();
  if (!s) return '';
  if (s.startsWith('"')) { const e = s.indexOf('"', 1); return e > 0 ? s.slice(1, e) : s.slice(1); }
  const m = /^(.*?\.(exe|cmd|bat|com))(\s|$)/i.exec(s);
  return m ? m[1] : s.split(/\s+/)[0];
}
function iconPath(icon) { const s = String(icon || '').trim().replace(/^"|"$/g, ''); return s.replace(/,\s*-?\d+$/, '').replace(/^"|"$/g, ''); }

function buildTerms(p) {
  const strong = new Set(), weak = new Set(), pub = new Set(), sub = new Set();
  const add = (set, s) => { const n = norm(s); if (n.length >= 3 && !GENERIC.has(n)) set.add(n); };
  const addPub = (s) => { const n = norm(s); if (n.length >= 3 && n !== 'microsoft' && n !== 'windows' && n !== 'microsoftcorporation') pub.add(n); };
  const cn = cleanName(p.name);
  add(strong, cn);
  add(strong, p.name);
  const words = cn.split(/\s+/).filter(Boolean);
  if (words.length >= 2) add(weak, words.slice(0, 2).join(''));
  if (words.length >= 3) add(weak, words.slice(0, 3).join(''));
  if (words[0] && norm(words[0]).length >= 5) add(weak, words[0]);
  if (p.keyName && !isGuid(p.keyName) && p.type !== 'appx') add(strong, cleanName(String(p.keyName).replace(/_is1$/i, '')));
  for (const d of installDirs(p)) add(strong, path.win32.basename(d));
  const pc = cleanPublisher(p.publisher);
  if (pc) addPub(pc);
  if (p.publisher) addPub(p.publisher);
  const pw = pc ? pc.split(/\s+/)[0] : '';
  if (pw && norm(pw).length >= 4) addPub(pw);
  // اسم البرنامج بدون اسم الناشر (Adobe Acrobat ← Acrobat) — يستخدم داخل مجلد/مفتاح الناشر فقط
  for (const w of [pc, pw].filter(Boolean)) {
    if (cn.toLowerCase().startsWith(w.toLowerCase() + ' ')) { const rest = norm(cn.slice(w.length)); if (rest.length >= 4 && !GENERIC.has(rest)) sub.add(rest); }
  }
  for (const s of strong) weak.delete(s);
  return { strong, weak, pub, sub };
}
// للمهام والخدمات: اسم يبدأ باسم البرنامج (مثل "Adobe Acrobat Update Task") = محتمل فقط
function matchPrefix(name, terms) {
  const m = matchName(name, terms);
  if (m) return m;
  const n = norm(name);
  for (const s of terms.strong) if (s.length >= 6 && n.startsWith(s)) return 'medium';
  return null;
}
function matchName(name, terms, inPublisher) {
  const n = norm(name);
  if (!n || n.length < 3) return null;
  if (terms.strong.has(n)) return 'high';
  if (inPublisher && terms.sub.has(n)) return 'high';
  if (terms.weak.has(n)) return 'medium';
  for (const s of terms.strong) if (s.length >= 6 && n.startsWith(s) && /^[0-9]*$/.test(n.slice(s.length))) return 'medium';
  return null;
}

// مجلدات التثبيت المعروفة للبرنامج
function installDirs(p) {
  const out = new Set();
  const addDir = (d) => {
    if (!d) return;
    d = String(d).trim().replace(/^"|"$/g, '').replace(/[\\/]+$/, '');
    if (d.length > 3) out.add(d);
  };
  addDir(p.location);
  if (p.type !== 'appx') {
    const ex = exeFromCommand(p.uninstall);
    if (ex && !/msiexec/i.test(ex) && /[\\/]/.test(ex)) addDir(path.win32.dirname(ex));
    const ic = iconPath(p.icon);
    if (ic && /\.(exe|ico|dll)$/i.test(ic) && /[\\/]/.test(ic)) addDir(path.win32.dirname(ic));
  }
  return [...out];
}

const winLow = (p) => String(p || '').replace(/\//g, '\\').replace(/\\+$/, '').toLowerCase();
const under = (child, parent) => { const c = winLow(child), p = winLow(parent); return c === p || c.startsWith(p + '\\'); };

module.exports = function registerUninstaller({ ipcMain, send, readJSON, writeJSON, addHistory, ENV, shell, app, protectedRoots, getWin }) {
  const env = (k, d) => process.env[k] || d;
  const SYS = ENV.SYS + (IS_WIN ? '\\' : '/');
  const P = {
    PF: env('ProgramFiles', path.join(SYS, 'Program Files')),
    PF86: env('ProgramFiles(x86)', path.join(SYS, 'Program Files (x86)')),
    PD: ENV.P,
    R: ENV.R, L: ENV.L, LL: path.join(ENV.U, 'AppData', 'LocalLow'), LP: path.join(ENV.L, 'Programs'),
    DOCS: path.join(ENV.U, 'Documents'),
    SM_U: path.join(ENV.R, 'Microsoft', 'Windows', 'Start Menu', 'Programs'),
    SM_C: path.join(ENV.P, 'Microsoft', 'Windows', 'Start Menu', 'Programs'),
    DESK_U: path.join(ENV.U, 'Desktop'),
    DESK_C: path.join(env('PUBLIC', path.join(SYS, 'Users', 'Public')), 'Desktop'),
  };
  const P_JOIN = IS_WIN ? path.win32.join : path.join;
  const BASES = [
    { dir: P.PF, kind: 'pf' }, { dir: P.PF86, kind: 'pf' }, { dir: P.PD, kind: 'pd' }, { dir: P.R, kind: 'appdata' },
    { dir: P.L, kind: 'appdata' }, { dir: P.LL, kind: 'appdata' }, { dir: P.LP, kind: 'appdata' }, { dir: P.DOCS, kind: 'docs' },
  ];
  const backupRoot = () => path.join(app.getPath('userData'), 'uninstall-backups');
  const stamp = () => { const d = new Date(); const z = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}`; };
  let programsCache = [];
  let lastScan = null;

  // ───── مزوّدات (حقيقي = PowerShell، وهمي = ملف JSON للاختبار) ─────
  const fake = FAKE ? JSON.parse(fs.readFileSync(FAKE, 'utf8')) : null;
  const saveFake = () => { if (FAKE) fs.writeFileSync(FAKE, JSON.stringify(fake, null, 1)); };
  function fakeNode(p, create) {
    const parts = p.split('\\');
    let n = fake.registry;
    for (const part of parts) {
      const k = Object.keys(n.subkeys || (n.subkeys = {})).find((x) => x.toLowerCase() === part.toLowerCase());
      if (!k) { if (!create) return null; n.subkeys[part] = { values: {}, subkeys: {} }; n = n.subkeys[part]; }
      else n = n.subkeys[k];
    }
    return n;
  }
  function fakeCount(n) { let k = 0, v = Object.keys(n.values || {}).length; for (const c of Object.values(n.subkeys || {})) { k++; const r = fakeCount(c); k += r.k; v += r.v; } return { k, v }; }

  const provider = {
    async programs() {
      if (fake) return { ok: true, admin: fake.admin !== false, programs: JSON.parse(JSON.stringify(fake.programs || [])) };
      if (!IS_WIN) return { ok: false, error: 'Windows only', programs: [] };
      const r = await runPS(PS_PROGRAMS, undefined, 180000);
      if (!r.ok) return { ok: false, error: r.error, programs: [] };
      return { ok: true, admin: !!r.data.admin, programs: toArr(r.data.programs) };
    },
    async reg(reqs) {
      if (fake) {
        const out = {};
        for (const q of reqs) {
          const n = fakeNode(q.path, false);
          if (!n) { out[q.path] = { exists: false, subkeys: [], values: {} }; continue; }
          const c = q.count ? fakeCount(n) : { k: 0, v: 0 };
          out[q.path] = { exists: true, subkeys: Object.keys(n.subkeys || {}), values: { ...(n.values || {}) }, keys: c.k, vals: c.v };
        }
        return out;
      }
      if (!IS_WIN) return {};
      const r = await runPS(PS_REG, reqs);
      const out = r.ok && r.data ? r.data : {};
      for (const k of Object.keys(out)) out[k].subkeys = toArr(out[k].subkeys);
      return out;
    },
    async shortcuts(list) {
      if (fake) { const o = {}; for (const p of list) if (fake.shortcuts && fake.shortcuts[p] != null) o[p] = fake.shortcuts[p]; return o; }
      if (!IS_WIN || !list.length) return {};
      const r = await runPS(PS_SHORTCUTS, list);
      return r.ok && r.data ? r.data : {};
    },
    async system() {
      if (fake) return { services: toArr(fake.services), tasks: toArr(fake.tasks), processes: toArr(fake.processes) };
      if (!IS_WIN) return { services: [], tasks: [], processes: [] };
      const r = await runPS(PS_SYSTEM, undefined, 180000);
      if (!r.ok) return { services: [], tasks: [], processes: [], error: r.error };
      return { services: toArr(r.data.services), tasks: toArr(r.data.tasks), processes: toArr(r.data.processes) };
    },
    async ops(list) {
      if (fake) {
        return list.map((o) => {
          const r = { id: o.id, ok: true, err: '', cfg: null };
          if (o.type === 'regkey') {
            const parent = fakeNode(o.path.split('\\').slice(0, -1).join('\\'), false); const name = o.path.split('\\').pop();
            const key = parent && Object.keys(parent.subkeys || {}).find((x) => x.toLowerCase() === name.toLowerCase());
            if (!key) { r.ok = false; r.err = 'missing'; return r; }
            fs.writeFileSync(o.file, JSON.stringify({ path: o.path, node: parent.subkeys[key] }));
            delete parent.subkeys[key];
          } else if (o.type === 'regvalue') {
            const n = fakeNode(o.path, false); if (!n) { r.ok = false; r.err = 'missing'; return r; }
            fs.writeFileSync(o.file, JSON.stringify({ path: o.path, value: { [o.name]: n.values[o.name] } }));
            delete n.values[o.name];
          } else if (o.type === 'service') {
            const s = fake.services.find((x) => x.name === o.name); r.cfg = s; fake.services = fake.services.filter((x) => x.name !== o.name);
          } else if (o.type === 'task') {
            const t = fake.tasks.find((x) => x.name === o.name && x.path === o.path); fs.writeFileSync(o.file, JSON.stringify(t)); fake.tasks = fake.tasks.filter((x) => x !== t);
          } else if (o.type === 'kill') {
            fake.processes = fake.processes.filter((x) => x.pid !== o.pid);
          } else if (o.type === 'regimport') {
            const d = JSON.parse(fs.readFileSync(o.file, 'utf8'));
            if (d.node) { const parentPath = d.path.split('\\').slice(0, -1).join('\\'); const parent = fakeNode(parentPath, true); parent.subkeys[d.path.split('\\').pop()] = d.node; }
            else { const n = fakeNode(d.path, true); Object.assign(n.values, d.value); }
          } else if (o.type === 'taskimport') {
            fake.tasks.push(JSON.parse(fs.readFileSync(o.file, 'utf8')));
          } else if (o.type === 'servicecreate') {
            fake.services.push(o.cfg);
          } else if (o.type === 'appx') {
            fake.programs = fake.programs.filter((p) => p.fullName !== o.fullName);
          }
          return r;
        }).map((r) => { saveFake(); return r; });
      }
      if (!IS_WIN) return list.map((o) => ({ id: o.id, ok: false, err: 'Windows only' }));
      const r = await runPS(PS_OPS, list, 600000);
      if (!r.ok) return list.map((o) => ({ id: o.id, ok: false, err: r.error }));
      return toArr(r.data);
    },
    async run(file, args) {
      if (fake) {
        // مُزيل وهمي: يشيل البرنامج من القائمة والرجستري، ويخلي بقايا متعمدة
        const p = fake.programs.find((x) => exeFromCommand(x.uninstall).toLowerCase() === String(file).toLowerCase() || (x.msi && String(args).includes(x.keyName)));
        if (p) {
          fake.programs = fake.programs.filter((x) => x !== p);
          if (p.key) { const parent = fakeNode(p.key.split('\\').slice(0, -1).join('\\'), false); if (parent) for (const k of Object.keys(parent.subkeys)) if (k.toLowerCase() === p.keyName.toLowerCase()) delete parent.subkeys[k]; }
          for (const f of toArr(fake.uninstallDeletes && fake.uninstallDeletes[p.keyName])) fs.rmSync(f, { recursive: true, force: true });
          saveFake();
        }
        return { ok: true, code: 0 };
      }
      const r = await runPS(PS_RUN, { file, args }, 4 * 3600000);
      return r.ok ? r.data : { ok: false, err: r.error };
    },
  };

  // ═════════════ قائمة البرامج ═════════════
  async function listPrograms() {
    const r = await provider.programs();
    const seen = new Set();
    const list = [];
    for (const p of r.programs) {
      const id = (p.type === 'appx' ? 'appx:' + p.fullName : p.key).toLowerCase();
      const dup = (norm(p.name) + '|' + (p.version || '')).toLowerCase();
      if (seen.has(dup) && p.type !== 'appx') continue;
      seen.add(dup);
      const sizeKB = parseInt(p.size, 10);
      list.push({ ...p, id, sizeBytes: Number.isFinite(sizeKB) ? sizeKB * 1024 : 0, dirs: installDirs(p), canUninstall: p.type === 'appx' || !!(p.uninstall || p.quiet || p.msi) });
    }
    list.sort((a, b) => a.name.localeCompare(b.name));
    programsCache = list;
    return { ok: r.ok, error: r.error, admin: r.admin, programs: list };
  }

  async function icons(ids) {
    const out = {};
    for (const id of ids.slice(0, 60)) {
      const p = programsCache.find((x) => x.id === id);
      if (!p || p.type === 'appx') continue;
      let f = iconPath(p.icon);
      if (!f || !fs.existsSync(f)) { const ex = exeFromCommand(p.uninstall); f = ex && fs.existsSync(ex) && !/msiexec/i.test(ex) ? ex : ''; }
      if (!f) continue;
      try {
        // ملفات .ico و .png نقرأها مباشرة (getFileIcon يرجع أيقونة ملف عامة لها)
        if (/\.(ico|png)$/i.test(f)) { const ni = require('electron').nativeImage.createFromPath(f); if (!ni.isEmpty()) { out[id] = ni.resize({ width: 32, height: 32, quality: 'best' }).toDataURL(); continue; } }
        const img = await app.getFileIcon(f, { size: 'normal' }); if (!img.isEmpty()) out[id] = img.toDataURL();
      } catch { }
    }
    return out;
  }

  // ═════════════ تشغيل المُزيل الرسمي ═════════════
  function uninstallCommand(p, quiet) {
    if (p.type === 'appx') return { appx: true };
    const code = (/\{[0-9A-F-]{36}\}/i.exec(p.uninstall || '') || [])[0] || (isGuid(p.keyName) ? p.keyName : null);
    if (p.msi || /msiexec/i.test(p.uninstall || '')) {
      if (code) return { file: 'msiexec.exe', args: `/x ${code}${quiet ? ' /qb' : ''}` };
    }
    const cmd = (quiet && p.quiet) ? p.quiet : (p.uninstall || p.quiet);
    if (!cmd) return null;
    const file = exeFromCommand(cmd);
    let args = String(cmd).trim();
    args = args.startsWith('"') ? args.slice(file.length + 2) : args.slice(file.length);
    return { file, args: args.trim() };
  }

  async function runUninstall(id, quiet) {
    const p = programsCache.find((x) => x.id === id);
    if (!p) return { ok: false, error: 'notFound' };
    const c = uninstallCommand(p, quiet);
    if (!c) return { ok: false, error: 'noUninstaller' };
    addHistory({ kind: 'un-run', count: 1, sample: [p.name] });
    if (c.appx) { const r = await provider.ops([{ id: 1, type: 'appx', fullName: p.fullName }]); return r[0] && r[0].ok ? { ok: true, code: 0 } : { ok: false, error: (r[0] && r[0].err) || 'appx failed' }; }
    return provider.run(c.file, c.args);
  }

  async function stillInstalled(id) {
    const p = programsCache.find((x) => x.id === id);
    if (!p) return false;
    if (p.type === 'appx') { const r = await provider.programs(); return r.programs.some((x) => x.fullName === p.fullName); }
    const r = await provider.reg([{ path: p.key }]);
    return !!(r[p.key] && r[p.key].exists);
  }

  // ═════════════ فحص البقايا ═════════════
  async function dirInfo(dir) {
    let size = 0, files = 0;
    const walk = async (d, depth) => {
      let ents; try { ents = await fsp.readdir(d, { withFileTypes: true }); } catch { return; }
      for (const e of ents) {
        const f = path.join(d, e.name);
        try {
          const st = await fsp.lstat(f);
          if (st.isSymbolicLink()) continue;
          if (st.isDirectory()) { if (depth < 40) await walk(f, depth + 1); }
          else { size += st.size; files++; }
        } catch { }
        if (files > 200000) return;
      }
    };
    await walk(dir, 0);
    return { size, files };
  }

  function safeFsPath(p, otherDirs) {
    const pl = winLow(p);
    const roots = protectedRoots();
    if (roots.has(pl) || roots.has(path.resolve(p).toLowerCase())) return 'protected';
    if (under(p, ENV.W)) return 'protected';
    for (const b of BASES) if (winLow(b.dir) === pl) return 'protected';
    for (const s of [P.SM_U, P.SM_C, P.DESK_U, P.DESK_C]) if (winLow(s) === pl) return 'protected';
    if (DENY_DIR_NAMES.has(norm(path.basename(p.replace(/\\/g, '/'))))) return 'protected';
    // لا نحذف مجلد يحتوي أو يخص برنامج ثاني
    for (const o of otherDirs) if (under(o.dir, p) || under(p, o.dir)) return 'other:' + o.name;
    // لازم يكون داخل أحد الأماكن المعروفة (مو بأي مكان عشوائي)
    const okBase = [...BASES.map((b) => b.dir), P.SM_U, P.SM_C, P.DESK_U, P.DESK_C].some((b) => under(p, b) && winLow(b) !== pl);
    return okBase ? null : 'outside';
  }
  function safeRegPath(p) {
    const parts = p.split('\\');
    if (parts.length < 3) return 'protected';
    const sub = parts.slice(1).map((x) => norm(x));
    // HKCU\Software\X  أو  HKLM\SOFTWARE\X  أو  HKLM\SOFTWARE\WOW6432Node\X (والأعمق)
    if (sub[0] !== 'software') return 'protected';
    const rest = sub[1] === 'wow6432node' ? sub.slice(2) : sub.slice(1);
    if (!rest.length) return 'protected';
    if (DENY_REG_SUB.has(rest[0])) {
      // مسموح فقط: مفتاح الإزالة نفسه، و Run، و App Paths
      const s = sub.join('\\');
      if (/^software\\(wow6432node\\)?microsoft\\windows\\currentversion\\(uninstall|run|runonce|apppaths)\\.+/.test(s) || /^software\\(wow6432node\\)?microsoft\\windows\\currentversion\\(run|runonce)$/.test(s)) return null;
      return 'protected';
    }
    return null;
  }

  async function scanLeftovers(id, opts = {}) {
    const p = programsCache.find((x) => x.id === id) || (lastScan && lastScan.program.id === id && lastScan.program);
    if (!p) return { ok: false, error: 'notFound' };
    progress('scan', 0, 6);
    const terms = buildTerms(p);
    const myDirs = installDirs(p).filter((d) => fs.existsSync(d) || true);
    const others = otherDirs(p);
    const items = [];
    const seen = new Set();
    const add = (it) => {
      const k = it.kind + '|' + String(it.path).toLowerCase() + '|' + (it.name || '').toLowerCase();
      if (seen.has(k)) return; seen.add(k);
      it.id = items.length + 1;
      it.selected = it.confidence === 'high' && !it.blocked;
      items.push(it);
    };
    const addFolder = async (dir, confidence, reason) => {
      if (!fs.existsSync(dir)) return;
      const bad = safeFsPath(dir, others);
      if (bad === 'protected' || bad === 'outside') return;
      const info = await dirInfo(dir);
      add({ kind: 'folder', path: dir, size: info.size, files: info.files, confidence, reason, blocked: bad ? bad.slice(6) : null, admin: needsAdminPath(dir) });
    };

    // 1) مجلدات التثبيت المعروفة
    for (const d of myDirs) await addFolder(d, 'high', 'installDir');
    progress('scan', 1, 6);

    // 2) مجلدات بأسماء البرنامج/الناشر بالأماكن المعروفة
    for (const b of BASES) {
      let ents = [];
      try { ents = await fsp.readdir(b.dir, { withFileTypes: true }); } catch { continue; }
      for (const e of ents) {
        if (!e.isDirectory()) continue;
        const full = P_JOIN(b.dir, e.name);
        const m = matchName(e.name, terms);
        if (m) { if (b.kind === 'docs' && m !== 'high') continue; await addFolder(full, b.kind === 'docs' ? 'medium' : m, b.kind === 'docs' ? 'docsFolder' : 'nameMatch'); continue; }
        if (terms.pub.has(norm(e.name))) {
          let kids = [];
          try { kids = (await fsp.readdir(full, { withFileTypes: true })).filter((k) => k.isDirectory()); } catch { }
          const mine = kids.filter((k) => matchName(k.name, terms, true));
          for (const k of mine) await addFolder(P_JOIN(full, k.name), matchName(k.name, terms, true), 'publisherSub');
          if (mine.length && mine.length === kids.length) await addFolder(full, 'medium', 'publisherOnlyThis');
        }
      }
    }
    progress('scan', 2, 6);

    // 3) الاختصارات (قائمة ابدأ وسطح المكتب)
    const lnks = [];
    const smDirs = [];
    const walkLnk = async (d, depth, isStart) => {
      let ents = []; try { ents = await fsp.readdir(d, { withFileTypes: true }); } catch { return; }
      for (const e of ents) {
        const f = P_JOIN(d, e.name);
        if (e.isDirectory() && depth < 3) { if (isStart) smDirs.push(f); await walkLnk(f, depth + 1, isStart); }
        else if (/\.(lnk|url)$/i.test(e.name)) lnks.push(f);
      }
    };
    await walkLnk(P.SM_U, 0, true); await walkLnk(P.SM_C, 0, true); await walkLnk(P.DESK_U, 3, false); await walkLnk(P.DESK_C, 3, false);
    const targets = await provider.shortcuts(lnks);
    for (const l of lnks) {
      const t = targets[l] || '';
      const inMine = t && myDirs.some((d) => under(t, d));
      const nm = matchName(path.basename(l.replace(/\\/g, '/')).replace(/\.(lnk|url)$/i, ''), terms);
      const inOther = t && others.some((o) => under(t, o.dir));
      if (inMine) add({ kind: 'shortcut', path: l, target: t, confidence: 'high', reason: 'shortcutTarget', admin: needsAdminPath(l) });
      else if (nm && !inOther) add({ kind: 'shortcut', path: l, target: t, confidence: t && !fs.existsSync(t) ? 'high' : 'medium', reason: t && !fs.existsSync(t) ? 'shortcutBroken' : 'nameMatch', admin: needsAdminPath(l) });
    }
    for (const d of smDirs) { const m = matchName(path.basename(d.replace(/\\/g, '/')), terms); if (m) await addFolder(d, m, 'startMenuFolder'); }
    progress('scan', 3, 6);

    // 4) الرجستري
    const hives = ['HKCU\\Software', 'HKLM\\SOFTWARE', 'HKLM\\SOFTWARE\\WOW6432Node'];
    const runKeys = ['HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run', 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\RunOnce', 'HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Run', 'HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\RunOnce', 'HKLM\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Run'];
    const appPaths = ['HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\App Paths', 'HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths'];
    const r1 = await provider.reg([...hives, ...runKeys, ...appPaths].map((x) => ({ path: x })));
    const regCands = [];
    const pubKeys = [];
    for (const h of hives) {
      const n = r1[h]; if (!n || !n.exists) continue;
      for (const s of n.subkeys) {
        const m = matchName(s, terms);
        if (m) regCands.push({ path: h + '\\' + s, confidence: m, reason: 'nameMatch' });
        else if (terms.pub.has(norm(s))) pubKeys.push(h + '\\' + s);
      }
    }
    if (p.key) regCands.push({ path: p.key, confidence: 'high', reason: 'uninstallKey' });
    const appPathKeys = [];
    for (const a of appPaths) { const n = r1[a]; if (n && n.exists) for (const s of n.subkeys) appPathKeys.push(a + '\\' + s); }
    const r2 = await provider.reg([...pubKeys.map((x) => ({ path: x })), ...appPathKeys.map((x) => ({ path: x }))]);
    for (const pk of pubKeys) {
      const n = r2[pk]; if (!n || !n.exists) continue;
      const mine = n.subkeys.filter((s) => matchName(s, terms, true));
      for (const s of mine) regCands.push({ path: pk + '\\' + s, confidence: matchName(s, terms, true), reason: 'publisherSub' });
      if (mine.length && mine.length === n.subkeys.length) regCands.push({ path: pk, confidence: 'medium', reason: 'publisherOnlyThis' });
    }
    for (const ak of appPathKeys) {
      const n = r2[ak]; if (!n || !n.exists) continue;
      const v = n.values['(default)'] || n.values.Path || '';
      if (v && myDirs.some((d) => under(String(v).replace(/^"|"$/g, ''), d))) regCands.push({ path: ak, confidence: 'high', reason: 'appPath' });
    }
    // تفاصيل كل مفتاح (عدد المفاتيح والقيم بداخله)
    const r3 = await provider.reg(regCands.map((c) => ({ path: c.path, count: true })));
    for (const c of regCands) {
      const n = r3[c.path]; if (!n || !n.exists) continue;
      if (safeRegPath(c.path)) continue;
      add({ kind: 'regkey', path: c.path, keys: n.keys || 0, vals: (n.vals || 0), confidence: c.confidence, reason: c.reason, admin: /^HKLM/i.test(c.path) });
    }
    for (const rk of runKeys) {
      const n = r1[rk]; if (!n || !n.exists) continue;
      for (const [name, data] of Object.entries(n.values)) {
        const ex = exeFromCommand(data);
        const inMine = ex && myDirs.some((d) => under(ex, d));
        const nm = matchName(name, terms);
        if (inMine || (nm === 'high' && ex && !fs.existsSync(ex))) add({ kind: 'regvalue', path: rk, name, data, confidence: 'high', reason: inMine ? 'runEntry' : 'runBroken', admin: /^HKLM/i.test(rk) });
        else if (nm) add({ kind: 'regvalue', path: rk, name, data, confidence: 'medium', reason: 'runEntry', admin: /^HKLM/i.test(rk) });
      }
    }
    progress('scan', 4, 6);

    // 5) الخدمات والمهام المجدولة والبرامج الشغالة
    const sys = await provider.system();
    for (const s of sys.services) {
      const ex = exeFromCommand(s.path);
      const inMine = ex && myDirs.some((d) => under(ex, d));
      const nm = matchName(s.name, terms) || matchName(s.display, terms) || matchPrefix(s.display, terms);
      if (inMine || (nm === 'high' && ex && !fs.existsSync(ex))) add({ kind: 'service', path: s.path, name: s.name, display: s.display, state: s.state, confidence: 'high', reason: inMine ? 'serviceDir' : 'serviceBroken', admin: true });
      else if (nm) add({ kind: 'service', path: s.path, name: s.name, display: s.display, state: s.state, confidence: 'medium', reason: 'nameMatch', admin: true });
    }
    for (const t of sys.tasks) {
      const inMine = t.exec && myDirs.some((d) => under(t.exec, d));
      const nm = matchPrefix(t.name, terms);
      const broken = t.exec && /[\\/]/.test(t.exec) && !fs.existsSync(t.exec);
      if (inMine || (nm === 'high' && broken)) add({ kind: 'task', path: t.path, name: t.name, exec: t.exec, confidence: 'high', reason: inMine ? 'taskDir' : 'taskBroken', admin: true });
      else if (nm) add({ kind: 'task', path: t.path, name: t.name, exec: t.exec, confidence: 'medium', reason: 'nameMatch', admin: true });
    }
    const procs = sys.processes.filter((x) => x.path && myDirs.some((d) => under(x.path, d)));
    progress('scan', 6, 6);

    const order = { service: 0, task: 1, regvalue: 2, regkey: 3, shortcut: 4, folder: 5 };
    items.sort((a, b) => (a.confidence === b.confidence ? 0 : a.confidence === 'high' ? -1 : 1) || order[a.kind] - order[b.kind]);
    items.forEach((it, i) => { it.id = i + 1; });
    lastScan = { program: p, items, processes: procs, at: Date.now(), stillInstalled: await stillInstalled(p.id) };
    progress('done', 1, 1);
    return { ok: true, ...lastScan };
  }

  // مجلدات البرامج الثانية المثبتة — نتجاهل التسجيلات الخاطئة اللي مجلدها جذر عام مثل Program Files
  function otherDirs(p) {
    const roots = protectedRoots();
    const generic = new Set([...BASES.map((b) => winLow(b.dir)), winLow(P.SM_U), winLow(P.SM_C), winLow(P.DESK_U), winLow(P.DESK_C), winLow(ENV.U), winLow(SYS)]);
    return programsCache.filter((x) => x.id !== p.id)
      .flatMap((x) => x.dirs.map((d) => ({ dir: d, name: x.name })))
      .filter((o) => o.dir && o.dir.length > 3 && !generic.has(winLow(o.dir)) && !roots.has(winLow(o.dir)) && !DENY_DIR_NAMES.has(norm(path.win32.basename(o.dir))));
  }
  function needsAdminPath(p) { return [P.PF, P.PF86, P.PD, P.SM_C, P.DESK_C].some((b) => under(p, b)); }
  const progress = (stage, done, total, extra) => send('un:progress', { stage, done, total, ...extra });

  // ═════════════ الحذف مع نسخة احتياطية ═════════════
  async function removeLeftovers(ids, mode, killPids) {
    if (!lastScan) return { ok: false, error: 'noScan' };
    const pick = lastScan.items.filter((x) => ids.includes(x.id) && !x.blocked);
    if (!pick.length && !(killPids && killPids.length)) return { ok: false, error: 'nothing' };
    const session = path.join(backupRoot(), stamp());
    fs.mkdirSync(session, { recursive: true });
    const man = { app: 'IBRA CLEAN UP', type: 'uninstall-backup', version: 1, created: new Date().toISOString(), program: { name: lastScan.program.name, version: lastScan.program.version, publisher: lastScan.program.publisher }, mode, entries: [] };
    const res = { done: 0, failed: 0, freed: 0, failures: [], session };
    const ops = [];
    let n = 0;
    for (const pid of killPids || []) ops.push({ id: 'k' + pid, type: 'kill', pid });
    for (const it of pick) {
      n++;
      if (it.kind === 'service') ops.push({ id: it.id, type: 'service', name: it.name });
      else if (it.kind === 'task') ops.push({ id: it.id, type: 'task', name: it.name, path: it.path, file: path.join(session, `task-${n}.xml`) });
      else if (it.kind === 'regvalue') { if (safeRegPath(it.path)) continue; ops.push({ id: it.id, type: 'regvalue', path: it.path, name: it.name, file: path.join(session, `reg-${n}.reg`) }); }
      else if (it.kind === 'regkey') { if (safeRegPath(it.path)) continue; ops.push({ id: it.id, type: 'regkey', path: it.path, file: path.join(session, `reg-${n}.reg`) }); }
    }
    progress('remove', 0, pick.length);
    const opRes = ops.length ? await provider.ops(ops) : [];
    for (const o of ops) {
      const r = opRes.find((x) => String(x.id) === String(o.id)) || { ok: false, err: 'no result' };
      if (o.type === 'kill') continue;
      const it = pick.find((x) => x.id === o.id);
      const e = { kind: it.kind, path: it.path, name: it.name || '', ok: !!r.ok, err: r.err || '', file: o.file ? path.basename(o.file) : '', cfg: r.cfg || null, taskPath: it.kind === 'task' ? it.path : '' };
      man.entries.push(e);
      if (r.ok) res.done++; else { res.failed++; res.failures.push({ path: it.name ? it.path + ' → ' + it.name : it.path, error: r.err }); }
    }
    // الملفات والمجلدات والاختصارات
    let i = 0;
    for (const it of pick.filter((x) => x.kind === 'folder' || x.kind === 'shortcut')) {
      i++; progress('remove', i, pick.length, { file: path.basename(it.path.replace(/\\/g, '/')) });
      const bad = safeFsPath(it.path, otherDirs(lastScan.program));
      if (bad === 'protected' || bad === 'outside' || (bad && bad.startsWith('other:'))) { res.failed++; res.failures.push({ path: it.path, error: 'protected' }); continue; }
      try {
        if (mode === 'trash') await shell.trashItem(it.path);
        else await fsp.rm(it.path, { recursive: true, force: true, maxRetries: 2 });
        res.done++; res.freed += it.size || 0;
        man.entries.push({ kind: it.kind, path: it.path, ok: true, size: it.size || 0, where: mode });
      } catch (e) {
        res.failed++; res.failures.push({ path: it.path, error: e.code || e.message });
        man.entries.push({ kind: it.kind, path: it.path, ok: false, err: e.code || e.message });
      }
    }
    fs.writeFileSync(path.join(session, 'manifest.json'), JSON.stringify(man, null, 1), 'utf8');
    addHistory({ kind: 'un-clean', mode, count: res.done, failed: res.failed, freed: res.freed, sample: [lastScan.program.name, ...pick.slice(0, 6).map((x) => x.name ? x.path + '\\' + x.name : x.path)] });
    progress('done', 1, 1);
    // تحديث القائمة
    const gone = new Set(pick.map((x) => x.id));
    lastScan.items = lastScan.items.filter((x) => !gone.has(x.id) || res.failures.some((f) => f.path === x.path));
    return { ok: true, ...res };
  }

  async function listBackups() {
    const root = backupRoot();
    let dirs = [];
    try { dirs = await fsp.readdir(root, { withFileTypes: true }); } catch { return { root, sessions: [] }; }
    const out = [];
    for (const d of dirs) {
      if (!d.isDirectory()) continue;
      try {
        const m = JSON.parse(fs.readFileSync(path.join(root, d.name, 'manifest.json'), 'utf8'));
        out.push({ session: path.join(root, d.name), name: d.name, created: m.created, program: m.program, mode: m.mode, entries: m.entries, restored: !!m.restored });
      } catch { }
    }
    out.sort((a, b) => b.name.localeCompare(a.name));
    return { root, sessions: out };
  }

  async function restore(session) {
    const mf = path.join(session, 'manifest.json');
    const m = JSON.parse(fs.readFileSync(mf, 'utf8'));
    const ops = [];
    let n = 0;
    for (const e of m.entries) {
      if (!e.ok) continue;
      n++;
      if ((e.kind === 'regkey' || e.kind === 'regvalue') && e.file) ops.push({ id: n, type: 'regimport', file: path.join(session, e.file) });
      else if (e.kind === 'task' && e.file) ops.push({ id: n, type: 'taskimport', file: path.join(session, e.file), name: e.name, path: e.taskPath || '\\' });
      else if (e.kind === 'service' && e.cfg) ops.push({ id: n, type: 'servicecreate', cfg: e.cfg });
    }
    const r = ops.length ? await provider.ops(ops) : [];
    const ok = r.filter((x) => x.ok).length;
    const files = m.entries.filter((e) => e.ok && (e.kind === 'folder' || e.kind === 'shortcut'));
    m.restored = new Date().toISOString();
    fs.writeFileSync(mf, JSON.stringify(m, null, 1), 'utf8');
    addHistory({ kind: 'un-restore', count: ok, failed: r.length - ok, sample: [m.program && m.program.name] });
    return { ok: true, restored: ok, failed: r.length - ok, failures: r.filter((x) => !x.ok).map((x) => x.err), files: files.length, filesInTrash: m.mode === 'trash' };
  }

  // ═════════════ IPC ═════════════
  // ═════════════ قياس الحجم الحقيقي والقرص (قراءة فقط) ═════════════
  const driveOf = (d) => { const m = /^([a-z]):/i.exec(String(d || '')); return m ? m[1].toUpperCase() + ':' : (String(d || '').startsWith('/') ? '/' : ''); };
  const topOnly = (dirs) => { const ds = [...new Set(dirs)].sort((a, b) => a.length - b.length); return ds.filter((d, i) => !ds.slice(0, i).some((p) => under(d, p))); };
  let measureToken = 0;
  async function measure(ids) {
    const my = ++measureToken;
    const r = await listPrograms(); const map = new Map((r.programs || []).map((p) => [p.id, p]));
    let done = 0;
    for (const id of ids) {
      if (my !== measureToken) return { ok: false, cancelled: true };
      const p = map.get(id); done++;
      if (!p) continue;
      // ما نحسب مجلدات ويندوز أو الجذور العامة (بعض البرامج أيقونتها داخل System32)
      const winDir = process.env.SystemRoot || path.join(SYS, 'Windows');
      const roots = [SYS, P.PF, P.PF86, P.PD, ENV.USERS].filter(Boolean).map(winLow);
      const dirs = topOnly((p.dirs || []).filter((d) => !under(d, winDir) && !roots.includes(winLow(d)) && !/^[a-z]:\\?$/i.test(d)).filter((d) => { try { return fs.statSync(d).isDirectory(); } catch { return false; } }));
      let size = 0, files = 0; const drives = {};
      for (const d of dirs) { const info = await dirInfo(d); size += info.size; files += info.files; const dv = driveOf(d); drives[dv] = (drives[dv] || 0) + info.size; }
      send('un:measured', { id, size, files, drives, dirs, done, total: ids.length });
    }
    return { ok: true };
  }
  async function details(id) {
    const sc = await scanLeftovers(id);
    if (!sc.ok) return sc;
    const folders = (sc.items || []).filter((x) => x.kind === 'folder');
    const tops = new Set(topOnly(folders.map((f) => f.path)).map(winLow));
    const list = folders.map((f) => ({ path: f.path, size: f.size || 0, files: f.files || 0, drive: driveOf(f.path), reason: f.reason, confidence: f.confidence, blocked: f.blocked, counted: tops.has(winLow(f.path)) }));
    const drives = {}; let total = 0;
    for (const f of list) if (f.counted) { total += f.size; drives[f.drive] = (drives[f.drive] || 0) + f.size; }
    const other = (sc.items || []).filter((x) => x.kind !== 'folder');
    const count = (k) => other.filter((x) => x.kind === k).length;
    return { ok: true, folders: list.sort((a, b) => b.size - a.size), total, drives, reg: count('regkey') + count('regvalue'), services: count('service'), tasks: count('task'), shortcuts: count('shortcut') };
  }
  ipcMain.handle('un:measure', (_e, ids) => measure(ids || []).catch((e) => ({ ok: false, error: String(e.message || e) })));
  ipcMain.handle('un:details', (_e, id) => details(id).catch((e) => ({ ok: false, error: String(e.message || e) })));
  ipcMain.handle('un:list', () => listPrograms().catch((e) => ({ ok: false, error: String(e.message || e), programs: [] })));
  ipcMain.handle('un:icons', (_e, ids) => icons(ids || []));
  ipcMain.handle('un:run', (_e, { id, quiet }) => runUninstall(id, quiet).catch((e) => ({ ok: false, error: String(e.message || e) })));
  ipcMain.handle('un:exists', (_e, id) => stillInstalled(id).catch(() => true));
  ipcMain.handle('un:scan', (_e, id) => scanLeftovers(id).catch((e) => ({ ok: false, error: String(e.message || e) })));
  ipcMain.handle('un:remove', (_e, { ids, mode, kill }) => removeLeftovers(ids || [], mode === 'permanent' ? 'permanent' : 'trash', kill || []).catch((e) => ({ ok: false, error: String(e.message || e) })));
  ipcMain.handle('un:backups', () => listBackups());
  ipcMain.handle('un:restore', (_e, session) => restore(session).catch((e) => ({ ok: false, error: String(e.message || e) })));
  ipcMain.handle('un:openRecycle', () => { if (IS_WIN) shell.openExternal('shell:RecycleBinFolder').catch(() => {}); return true; });
  ipcMain.handle('un:openRegedit', (_e, key) => {
    if (!IS_WIN) return false;
    // regedit يفتح على آخر مفتاح محفوظ بهذا المكان
    const full = String(key).replace(/^HKCU/, 'HKEY_CURRENT_USER').replace(/^HKLM/, 'HKEY_LOCAL_MACHINE');
    execFile('reg.exe', ['add', 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Applets\\Regedit', '/v', 'LastKey', '/t', 'REG_SZ', '/d', 'Computer\\' + full, '/f'], { windowsHide: true }, () => {
      shell.openPath('regedit.exe');
    });
    return true;
  });

  return { buildTerms, matchName, cleanName, uninstallCommand, exeFromCommand, safeRegPath };
};
