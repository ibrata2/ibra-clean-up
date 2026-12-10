// IBRA CLEAN UP — البرامج اللي تشتغل ويا ويندوز (بدء التشغيل)
// الإيقاف بنفس طريقة مدير المهام (StartupApproved) — ما ينحذف أي شي، والتشغيل يرجّعه مثل ما جان
// برمجة وتطوير ابراهيم الخزرجي — IBRAPROGRAM
const { execFile } = require('child_process');
const fs = require('fs');

const IS_WIN = process.platform === 'win32';
const FAKE = process.env.IBRA_STARTUP_FAKE || null; // للاختبار فقط

const PS_LIST = String.raw`
$ErrorActionPreference='SilentlyContinue'
[Console]::OutputEncoding=[Text.Encoding]::UTF8
$AP='\Software\Microsoft\Windows\CurrentVersion\Explorer\StartupApproved\'
function St($hive,$sub,$name){ $k=Get-ItemProperty -LiteralPath ($hive+':'+$AP+$sub); if($k -and $k.PSObject.Properties[$name]){ $b=[byte[]]$k.$name; if($b.Length -gt 0){ return (($b[0] -band 1) -eq 0) } }; return $true }
function Exe($cmd){ $c=[string]$cmd; $c=[Environment]::ExpandEnvironmentVariables($c.Trim()); if($c.StartsWith('"')){ $i=$c.IndexOf('"',1); if($i -gt 0){ return $c.Substring(1,$i-1) } }; $m=[regex]::Match($c,'^(.+?\.(exe|bat|cmd|com|lnk|vbs|ps1))(\s|$)','IgnoreCase'); if($m.Success){ return $m.Groups[1].Value }; return ($c -split ' ')[0] }
function Info($f){ $o=@{exists=$false; company=''; desc=''}; if($f -and (Test-Path -LiteralPath $f)){ $o.exists=$true; $v=(Get-Item -LiteralPath $f).VersionInfo; if($v){ $o.company=[string]$v.CompanyName; $o.desc=[string]$v.FileDescription } }; return $o }
$out=@()
$runs=@(@{hive='HKCU'; key='HKCU:\Software\Microsoft\Windows\CurrentVersion\Run'; sub='Run'; scope='user'},
        @{hive='HKLM'; key='HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run'; sub='Run'; scope='machine'},
        @{hive='HKLM'; key='HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Run'; sub='Run32'; scope='machine'})
foreach($r in $runs){
  $k=Get-Item -LiteralPath $r.key
  if(-not $k){ continue }
  foreach($n in $k.GetValueNames()){
    if(-not $n){ continue }
    $cmd=[string]$k.GetValue($n); $f=Exe $cmd; $i=Info $f
    $out+=[ordered]@{ source='run'; hive=$r.hive; sub=$r.sub; scope=$r.scope; location=$r.key.Replace(':',''); name=$n; command=$cmd; file=$f; exists=$i.exists; company=$i.company; desc=$i.desc; enabled=(St $r.hive $r.sub $n) }
  }
}
$sh=New-Object -ComObject WScript.Shell
$folders=@(@{hive='HKCU'; dir=[Environment]::GetFolderPath('Startup'); scope='user'}, @{hive='HKLM'; dir=[Environment]::GetFolderPath('CommonStartup'); scope='machine'})
foreach($d in $folders){
  if(-not $d.dir -or -not (Test-Path -LiteralPath $d.dir)){ continue }
  foreach($f in Get-ChildItem -LiteralPath $d.dir -File -Force){
    if($f.Name -ieq 'desktop.ini'){ continue }
    $t=$f.FullName; $ag=''
    if($f.Extension -ieq '.lnk'){ $l=$sh.CreateShortcut($f.FullName); if($l.TargetPath){ $t=$l.TargetPath; $ag=$l.Arguments } }
    $i=Info $t
    $out+=[ordered]@{ source='folder'; hive=$d.hive; sub='StartupFolder'; scope=$d.scope; location=$d.dir; name=$f.Name; command=($t+' '+$ag).Trim(); file=$t; exists=$i.exists; company=$i.company; desc=$i.desc; enabled=(St $d.hive 'StartupFolder' $f.Name); path=$f.FullName }
  }
}
@{ ok=$true; items=@($out) } | ConvertTo-Json -Depth 4 -Compress
`;

// يكتب قيمة StartupApproved مثل مدير المهام: 02 = شغّال، 03 + وقت الإيقاف = موقوف
const PS_SET = String.raw`
$ErrorActionPreference='Stop'
[Console]::OutputEncoding=[Text.Encoding]::UTF8
$o=[Environment]::GetEnvironmentVariable('IBRA_ST') | ConvertFrom-Json
try{
  $p=$o.hive+':\Software\Microsoft\Windows\CurrentVersion\Explorer\StartupApproved\'+$o.sub
  if(-not (Test-Path -LiteralPath $p)){ New-Item -Path $p -Force | Out-Null }
  if($o.enable){ $b=[byte[]](2,0,0,0,0,0,0,0,0,0,0,0) } else { $t=[BitConverter]::GetBytes([DateTime]::UtcNow.ToFileTimeUtc()); $b=[byte[]](@(3,0,0,0)+$t) }
  Set-ItemProperty -LiteralPath $p -Name $o.name -Value $b -Type Binary
  @{ok=$true} | ConvertTo-Json -Compress
}catch{ @{ok=$false; error=[string]$_.Exception.Message} | ConvertTo-Json -Compress }
`;

module.exports = function startup({ ipcMain, addHistory }) {
  function run(cmd, args, env, timeout = 120000) {
    return new Promise((resolve) => {
      execFile(cmd, args, { windowsHide: true, timeout, maxBuffer: 16 * 1024 * 1024, env: { ...process.env, ...env } }, (err, stdout) => resolve({ ok: !err, out: String(stdout || '') }));
    });
  }
  async function ps(script, env) {
    const enc = Buffer.from(script, 'utf16le').toString('base64');
    const r = await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', enc], env);
    const t = r.out.trim(); const i = t.indexOf('{');
    try { return i >= 0 ? JSON.parse(t.slice(i)) : null; } catch { return null; }
  }
  const fakeRead = () => JSON.parse(fs.readFileSync(FAKE, 'utf8'));
  const idOf = (x) => [x.hive, x.sub, x.location, x.name].join('|').toLowerCase();

  async function list() {
    let r;
    if (FAKE) r = { ok: true, items: fakeRead().items };
    else if (!IS_WIN) return { ok: false, error: 'Windows only', items: [] };
    else r = await ps(PS_LIST);
    if (!r || !r.ok) return { ok: false, error: 'list failed', items: [] };
    const items = (Array.isArray(r.items) ? r.items : r.items ? [r.items] : []).map((x) => ({ ...x, id: idOf(x), broken: !x.exists && !!x.file }));
    items.sort((a, b) => (b.enabled - a.enabled) || a.name.localeCompare(b.name));
    return { ok: true, items };
  }

  async function set(id, enable) {
    const all = await list();
    const it = all.items.find((x) => x.id === id);
    if (!it) return { ok: false, error: 'notFound' };
    let r;
    if (FAKE) { const f = fakeRead(); const x = f.items.find((y) => idOf(y) === id); x.enabled = !!enable; fs.writeFileSync(FAKE, JSON.stringify(f)); r = { ok: true }; }
    else r = await ps(PS_SET, { IBRA_ST: JSON.stringify({ hive: it.hive, sub: it.sub, name: it.name, enable: !!enable }) });
    if (!r || !r.ok) return { ok: false, error: (r && r.error) || 'failed', admin: it.hive === 'HKLM' };
    addHistory({ kind: enable ? 'st-on' : 'st-off', count: 1, sample: [it.name] });
    return { ok: true };
  }

  ipcMain.handle('st:list', () => list().catch((e) => ({ ok: false, error: String(e.message || e), items: [] })));
  ipcMain.handle('st:set', (_e, { id, enable }) => set(id, enable).catch((e) => ({ ok: false, error: String(e.message || e) })));
};
