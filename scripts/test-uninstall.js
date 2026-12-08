// اختبار محرك إلغاء التثبيت على حاسبة وهمية (بدون ويندوز)
const path = require('path'), fs = require('fs'), os = require('os'), assert = require('assert');
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ibra-un-'));
const J = (...a) => path.join(root, ...a);
const U = J('Users', 'Ibrahim'), PF = J('Program Files'), PF86 = J('Program Files (x86)'), PD = J('ProgramData');
const R = path.join(U, 'AppData', 'Roaming'), L = path.join(U, 'AppData', 'Local');
const mk = (p, size = 1000) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, Buffer.alloc(size)); };
// ملفات
mk(path.join(PF, 'Telegram Desktop', 'Telegram.exe'), 5000); mk(path.join(PF, 'Telegram Desktop', 'Updater.exe'), 800); mk(path.join(PF, 'Telegram Desktop', 'unins000.exe'), 300);
mk(path.join(R, 'Telegram Desktop', 'tdata', 'key_datas'), 9000);
mk(path.join(L, 'Telegram Desktop', 'cache.bin'), 4000);
mk(path.join(PF, 'Adobe', 'Acrobat DC', 'Acrobat', 'Acrobat.exe'), 7000); mk(path.join(PF, 'Adobe', 'Adobe Photoshop 2025', 'Photoshop.exe'), 9000);
mk(path.join(R, 'Adobe', 'Acrobat', 'prefs.dat'), 500); mk(path.join(R, 'Adobe', 'Photoshop', 'prefs.psp'), 500);
mk(path.join(PF, 'Common Files', 'Telegram', 'x.dll'), 100);
mk(path.join(PF, 'Microsoft', 'Edge', 'msedge.exe'), 100);
mk(path.join(U, 'Documents', 'Telegram Desktop', 'saved.jpg'), 2000);
mk(path.join(U, 'Documents', 'My Notes', 'a.txt'), 50);
const SM_U = path.join(R, 'Microsoft', 'Windows', 'Start Menu', 'Programs');
mk(path.join(SM_U, 'Telegram Desktop', 'Telegram.lnk'), 10); mk(path.join(SM_U, 'Telegram Desktop', 'Uninstall Telegram.lnk'), 10);
mk(path.join(SM_U, 'Photoshop.lnk'), 10);
mk(path.join(U, 'Desktop', 'Telegram.lnk'), 10);
fs.mkdirSync(path.join(U, 'Downloads'), { recursive: true });

const progs = [
  { key: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\{53F49750-6209-4FBF-9CA8-7A333C87D1ED}_is1', keyName: '{53F49750-6209-4FBF-9CA8-7A333C87D1ED}_is1', scope: 'user', name: 'Telegram Desktop version 5.8.3', version: '5.8.3', publisher: 'Telegram FZ-LLC', location: path.join(PF, 'Telegram Desktop') + path.sep, uninstall: '"' + path.join(PF, 'Telegram Desktop', 'unins000.exe') + '"', quiet: '"' + path.join(PF, 'Telegram Desktop', 'unins000.exe') + '" /SILENT', icon: path.join(PF, 'Telegram Desktop', 'Telegram.exe') + ',0', size: '120000', date: '20251001', msi: false, type: 'win32' },
  { key: 'HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\{AC76BA86-1033-FFFF-7760-BC15014EA700}', keyName: '{AC76BA86-1033-FFFF-7760-BC15014EA700}', scope: 'x64', name: 'Adobe Acrobat (64-bit)', version: '25.001', publisher: 'Adobe', location: path.join(PF, 'Adobe', 'Acrobat DC'), uninstall: 'MsiExec.exe /I{AC76BA86-1033-FFFF-7760-BC15014EA700}', icon: '', size: '900000', msi: true, type: 'win32' },
  { key: 'HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\PHSP_26_0', keyName: 'PHSP_26_0', scope: 'x64', name: 'Adobe Photoshop 2025', version: '26.0', publisher: 'Adobe Inc.', location: path.join(PF, 'Adobe', 'Adobe Photoshop 2025'), uninstall: '"' + path.join(PF86, 'Common Files', 'Adobe', 'Uninstaller.exe') + '" --uninstall=1', size: '4000000', type: 'win32' },
  { key: 'HKLM\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\BadApp', keyName: 'BadApp', scope: 'x86', name: 'Bad Registered App', version: '1.0', publisher: 'Nobody', location: PF, uninstall: '', type: 'win32' },
  { key: '', keyName: '5319275A.WhatsAppDesktop_2.24.1.0_x64__cv1g1gvanyjgm', scope: 'store', name: 'WhatsApp', version: '2.24.1.0', publisher: 'WhatsApp Inc.', location: J('Program Files', 'WindowsApps', 'x'), type: 'appx', family: '5319275A.WhatsAppDesktop_cv1g1gvanyjgm', fullName: '5319275A.WhatsAppDesktop_2.24.1.0_x64__cv1g1gvanyjgm' },
];
const reg = (values = {}, subkeys = {}) => ({ values, subkeys });
const fake = {
  admin: true,
  programs: progs,
  registry: { values: {}, subkeys: {
    HKCU: reg({}, { Software: reg({}, {
      'Telegram Desktop': reg({ lang: 'ar' }, { Settings: reg({ a: '1', b: '2' }) }),
      'Telegram FZ-LLC': reg({}, { 'Telegram Desktop': reg({ x: '1' }) }),
      Adobe: reg({}, { Acrobat: reg({ v: '1' }), Photoshop: reg({ v: '2' }) }),
      Microsoft: reg({}, { Windows: reg({}, { CurrentVersion: reg({}, {
        Uninstall: reg({}, { [progs[0].keyName]: reg({ DisplayName: progs[0].name }) }),
        Run: reg({ Telegram: '"' + path.join(PF, 'Telegram Desktop', 'Telegram.exe') + '" -autostart', OneDrive: '"C:\\OneDrive.exe" /background' }),
        'App Paths': reg({}, { 'Telegram.exe': reg({ '(default)': path.join(PF, 'Telegram Desktop', 'Telegram.exe') }) }),
      }) }) }),
      Classes: reg({}, { tg: reg({ '(default)': 'URL:Telegram' }) }),
    }) }),
    HKLM: reg({}, { SOFTWARE: reg({}, {
      Adobe: reg({}, { 'Adobe Acrobat': reg({}), 'Photoshop': reg({}) }),
      Microsoft: reg({}, { Windows: reg({}, { CurrentVersion: reg({}, { Uninstall: reg({}, { [progs[1].keyName]: reg({}), PHSP_26_0: reg({}) }), Run: reg({}), 'App Paths': reg({}) }) }) }),
      WOW6432Node: reg({}, { Microsoft: reg({}, { Windows: reg({}, { CurrentVersion: reg({}, { Uninstall: reg({}, { BadApp: reg({}) }), Run: reg({}) }) }) }) }),
    }) }),
  } },
  shortcuts: {
    [path.join(SM_U, 'Telegram Desktop', 'Telegram.lnk')]: path.join(PF, 'Telegram Desktop', 'Telegram.exe'),
    [path.join(SM_U, 'Telegram Desktop', 'Uninstall Telegram.lnk')]: path.join(PF, 'Telegram Desktop', 'unins000.exe'),
    [path.join(SM_U, 'Photoshop.lnk')]: path.join(PF, 'Adobe', 'Adobe Photoshop 2025', 'Photoshop.exe'),
    [path.join(U, 'Desktop', 'Telegram.lnk')]: path.join(PF, 'Telegram Desktop', 'Telegram.exe'),
  },
  services: [{ name: 'AdobeARMservice', display: 'Adobe Acrobat Update Service', path: '"' + path.join(PF86, 'Common Files', 'Adobe', 'ARM', 'armsvc.exe') + '"', start: 'Auto', state: 'Running' }],
  tasks: [{ path: '\\', name: 'Telegram Updater', exec: path.join(PF, 'Telegram Desktop', 'Updater.exe') }, { path: '\\', name: 'Adobe Acrobat Update Task', exec: path.join(PF86, 'Common Files', 'Adobe', 'ARM', 'AdobeARM.exe') }],
  processes: [{ pid: 4242, name: 'Telegram', path: path.join(PF, 'Telegram Desktop', 'Telegram.exe') }],
  // المُزيل الوهمي يحذف الملفات الرئيسية بس ويخلي البقايا
  uninstallDeletes: { [progs[0].keyName]: [path.join(PF, 'Telegram Desktop', 'Telegram.exe'), path.join(PF, 'Telegram Desktop', 'unins000.exe')] },
};
const fakeFile = path.join(root, 'fake.json'); fs.writeFileSync(fakeFile, JSON.stringify(fake));
Object.assign(process.env, { IBRA_UNINST_FAKE: fakeFile, ProgramFiles: PF, 'ProgramFiles(x86)': PF86, PUBLIC: J('Users', 'Public') });

const handlers = {}; const hist = []; const trash = [];
const ENV = { U, L, R, T: path.join(L, 'Temp'), W: J('Windows'), P: PD, SYS: root, USERS: J('Users') };
const protectedRoots = () => new Set([root, J('Users'), U, path.join(U, 'AppData'), L, R, J('Windows'), PD, PF, PF86, path.join(U, 'Documents'), path.join(U, 'Desktop'), path.join(U, 'Downloads')].map((p) => path.resolve(p).toLowerCase()));
const api = require('../src/uninstaller.js')({
  ipcMain: { handle: (n, f) => { handlers[n] = f; } }, send: () => {}, readJSON: (f, d) => d, writeJSON: () => {}, addHistory: (e) => hist.push(e), ENV,
  shell: { trashItem: async (p) => { trash.push(p); fs.rmSync(p, { recursive: true, force: true }); } },
  app: { getPath: () => path.join(root, 'userData'), getFileIcon: async () => ({ isEmpty: () => true }) }, protectedRoots, getWin: () => null,
});
const call = (n, a) => handlers[n]({}, a);
const rel = (p) => p.startsWith(root) ? p.slice(root.length) : p;

(async () => {
  // مطابقة الأسماء
  assert.equal(api.cleanName('Telegram Desktop version 5.8.3'), 'Telegram Desktop');
  assert.equal(api.cleanName('Adobe Acrobat (64-bit)'), 'Adobe Acrobat');
  assert.deepEqual(api.uninstallCommand(progs[1]), { file: 'msiexec.exe', args: '/x {AC76BA86-1033-FFFF-7760-BC15014EA700}' });
  const uc = api.uninstallCommand(progs[0], true); assert(uc.file.endsWith('unins000.exe') && uc.args === '/SILENT');
  assert.equal(api.safeRegPath('HKCU\\Software\\Microsoft'), 'protected');
  assert.equal(api.safeRegPath('HKCU\\Software\\Classes\\tg'), 'protected');
  assert.equal(api.safeRegPath('HKCU\\Software\\Telegram Desktop'), null);
  assert.equal(api.safeRegPath('HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\X'), null);
  console.log('✓ تنظيف الأسماء وأوامر الإزالة وحماية الرجستري');

  const list = await call('un:list');
  assert.equal(list.programs.length, 5);
  const tg = list.programs.find((p) => p.name.startsWith('Telegram'));
  console.log('✓ قائمة البرامج:', list.programs.map((p) => p.name).join(' | '));

  // تشغيل المُزيل الرسمي (وهمي)
  const run = await call('un:run', { id: tg.id });
  assert.equal(run.ok, true);
  assert.equal(await call('un:exists', tg.id), false);
  console.log('✓ المُزيل الرسمي اشتغل ومفتاح الإزالة انشال');

  // فحص البقايا
  const scan = await call('un:scan', tg.id);
  assert.equal(scan.ok, true);
  for (const it of scan.items) console.log('  ', it.confidence.padEnd(6), it.kind.padEnd(8), rel(it.path) + (it.name ? ' → ' + it.name : ''), it.reason, it.blocked ? 'BLOCKED:' + it.blocked : '', it.selected ? '☑' : '☐');
  const has = (kind, sub, name) => scan.items.find((x) => x.kind === kind && rel(x.path).includes(sub) && (!name || x.name === name));
  assert(has('folder', path.join('Program Files', 'Telegram Desktop')), 'install dir leftover');
  assert(has('folder', path.join('Roaming', 'Telegram Desktop')), 'roaming');
  assert(has('folder', path.join('Local', 'Telegram Desktop')), 'local');
  assert.equal(has('folder', path.join('Documents', 'Telegram Desktop')).confidence, 'medium', 'docs only medium');
  assert(!scan.items.some((x) => rel(x.path).includes('Common Files')), 'common files untouched');
  assert(!scan.items.some((x) => rel(x.path).includes('Adobe')), 'adobe untouched');
  assert(!scan.items.some((x) => rel(x.path).includes('My Notes')));
  assert(has('shortcut', 'Desktop' + path.sep + 'Telegram.lnk'));
  assert(has('folder', path.join('Programs', 'Telegram Desktop')), 'start menu folder');
  assert(has('regkey', 'HKCU\\Software\\Telegram Desktop'));
  assert(has('regkey', 'HKCU\\Software\\Telegram FZ-LLC\\Telegram Desktop'));
  assert(has('regkey', 'App Paths\\Telegram.exe'));
  assert(has('regvalue', '\\Run', 'Telegram'));
  assert(!scan.items.some((x) => x.kind === 'regvalue' && x.name === 'OneDrive'));
  assert(!scan.items.some((x) => /Classes/.test(x.path)));
  assert(has('task', '\\', 'Telegram Updater'));
  assert(!scan.items.some((x) => x.kind === 'service'), 'adobe service untouched');
  assert(!scan.items.some((x) => x.kind === 'task' && /Adobe/.test(x.name)), 'adobe task untouched');
  assert.equal(scan.processes.length, 1);
  assert(!scan.items.some((x) => rel(x.path) === path.sep + 'Program Files'), 'PF root never');
  console.log('✓ البقايا صحيحة، وأدوبي ومجلدات النظام ما انلمست');

  // الحذف (سلة المحذوفات) مع إغلاق البرنامج الشغال
  const ids = scan.items.filter((x) => x.selected).map((x) => x.id);
  const rm = await call('un:remove', { ids, mode: 'trash', kill: [4242] });
  assert.equal(rm.failed, 0, JSON.stringify(rm.failures));
  const f2 = JSON.parse(fs.readFileSync(fakeFile, 'utf8'));
  assert(!f2.registry.subkeys.HKCU.subkeys.Software.subkeys['Telegram Desktop']);
  assert(f2.registry.subkeys.HKCU.subkeys.Software.subkeys.Adobe, 'adobe reg kept');
  assert.equal(f2.processes.length, 0);
  assert(!fs.existsSync(path.join(R, 'Telegram Desktop')));
  assert(fs.existsSync(path.join(PF, 'Adobe', 'Adobe Photoshop 2025', 'Photoshop.exe')));
  assert(fs.existsSync(path.join(U, 'Documents', 'Telegram Desktop')), 'medium not deleted');
  console.log(`✓ انحذف ${rm.done} عنصر (${rm.freed} بايت) — فوتوشوب والمستندات سالمة`);

  // الاستعادة
  const b = await call('un:backups');
  assert.equal(b.sessions.length, 1);
  const rs = await call('un:restore', b.sessions[0].session);
  assert.equal(rs.failed, 0);
  const f3 = JSON.parse(fs.readFileSync(fakeFile, 'utf8'));
  assert(f3.registry.subkeys.HKCU.subkeys.Software.subkeys['Telegram Desktop'].subkeys.Settings.values.b === '2');
  assert.equal(f3.registry.subkeys.HKCU.subkeys.Software.subkeys.Microsoft.subkeys.Windows.subkeys.CurrentVersion.subkeys.Run.values.Telegram.includes('Telegram.exe'), true);
  assert(f3.tasks.some((t) => t.name === 'Telegram Updater'));
  console.log(`✓ الاستعادة: رجع ${rs.restored} (رجستري + مهام)، والملفات بسلة المحذوفات: ${rs.filesInTrash}`);

  // برنامج متجر + فحص أكروبات (ناشر مشترك ويا فوتوشوب)
  const ac = list.programs.find((p) => p.name.startsWith('Adobe Acrobat'));
  const s2 = await call('un:scan', ac.id);
  for (const it of s2.items) console.log('  ', it.confidence.padEnd(6), it.kind.padEnd(8), rel(it.path) + (it.name ? ' → ' + it.name : ''), it.reason, it.blocked ? 'BLOCKED:' + it.blocked : '');
  assert(!s2.items.some((x) => x.kind === 'folder' && rel(x.path) === path.join(path.sep + 'Program Files', 'Adobe')), 'adobe parent folder must not be offered');
  assert(!s2.items.some((x) => /Photoshop/i.test(x.path)), 'photoshop never offered');
  assert(s2.items.some((x) => x.kind === 'folder' && rel(x.path) === path.join(path.sep + 'Users', 'Ibrahim', 'AppData', 'Roaming', 'Adobe', 'Acrobat')), 'acrobat roaming');
  assert(s2.items.some((x) => x.kind === 'regkey' && x.path === 'HKCU\\Software\\Adobe\\Acrobat'), 'acrobat hkcu');
  assert(s2.items.some((x) => x.kind === 'regkey' && x.path === 'HKLM\\SOFTWARE\\Adobe\\Adobe Acrobat'), 'acrobat hklm');
  const at = s2.items.find((x) => x.kind === 'task' && x.name === 'Adobe Acrobat Update Task');
  assert(at && at.confidence === 'medium' && !at.selected, 'acrobat task medium, not preselected');
  const as = s2.items.find((x) => x.kind === 'service' && x.name === 'AdobeARMservice');
  assert(as && as.confidence === 'medium' && !as.selected, 'acrobat service medium');
  console.log('✓ أكروبات: لكف بقاياه داخل مجلدات Adobe، وما يقترح مجلد Adobe الأب ولا أي شي يخص فوتوشوب');
  const wa = list.programs.find((p) => p.type === 'appx');
  assert.equal((await call('un:run', { id: wa.id })).ok, true);
  console.log('✓ حذف تطبيق متجر');
  console.log('سجل:', hist.map((h) => h.kind).join(', '));
  fs.rmSync(root, { recursive: true, force: true });
  console.log('\nكل اختبارات إلغاء التثبيت نجحت ✅');
})().catch((e) => { console.error('❌', e); process.exit(1); });
