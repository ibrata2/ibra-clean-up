// يضع أيقونة البرنامج ومعلومات الإصدار داخل ملف exe (بدون الحاجة لـ wine)
const path = require('path');
const fs = require('fs');

exports.default = async function afterPack(ctx) {
  if (ctx.electronPlatformName !== 'win32') return;
  const ResEdit = await import('resedit');
  const { NtExecutable, NtExecutableResource, Resource, Data } = ResEdit.default || ResEdit;
  const pkg = require('../package.json');
  const exePath = path.join(ctx.appOutDir, `${ctx.packager.appInfo.productFilename}.exe`);
  const exe = NtExecutable.from(fs.readFileSync(exePath), { ignoreCert: true });
  const res = NtExecutableResource.from(exe);

  const ico = Data.IconFile.from(fs.readFileSync(path.join(__dirname, '..', 'build', 'icon.ico')));
  const groups = Resource.IconGroupEntry.fromEntries(res.entries);
  const groupId = groups.length ? groups[0].id : 1;
  const lang = groups.length ? groups[0].lang : 1033;
  Resource.IconGroupEntry.replaceIconsForResource(res.entries, groupId, lang, ico.icons.map((i) => i.data));

  const vi = Resource.VersionInfo.fromEntries(res.entries)[0] || Resource.VersionInfo.createEmpty();
  const [a, b, c] = pkg.version.split('.').map(Number);
  vi.setFileVersion(a, b, c, 0, 1033);
  vi.setProductVersion(a, b, c, 0, 1033);
  vi.setStringValues({ lang: 1033, codepage: 1200 }, {
    FileDescription: 'IBRA CLEAN UP',
    ProductName: 'IBRA CLEAN UP',
    CompanyName: 'IBRAPROGRAM',
    LegalCopyright: '© IBRAPROGRAM - Ibrahim Al-Khazraji',
    OriginalFilename: 'IBRA CLEAN UP.exe',
    InternalName: 'ibra-clean-up',
  });
  vi.outputToResourceEntries(res.entries);

  // يشتغل كمسؤول دائماً (السبات، نقاط الاستعادة، DISM، مخلفات التثبيت تحتاج صلاحيات)
  const man = res.entries.find((e) => e.type === 24);
  if (man) {
    const xml = Buffer.from(man.bin).toString('utf8').replace(/\0+$/, '');
    const fixed = /requestedExecutionLevel/.test(xml)
      ? xml.replace(/level="[^"]*"/, 'level="requireAdministrator"')
      : xml.replace('</assembly>', '<trustInfo xmlns="urn:schemas-microsoft-com:asm.v3"><security><requestedPrivileges><requestedExecutionLevel level="requireAdministrator" uiAccess="false"/></requestedPrivileges></security></trustInfo></assembly>');
    const nb = Buffer.from(fixed, 'utf8');
    man.bin = nb.buffer.slice(nb.byteOffset, nb.byteOffset + nb.length); // نسخة مستقلة (مو مخزن Buffer المشترك)
    if (!/^\s*(<\?xml|<assembly)/.test(Buffer.from(man.bin).toString('utf8')) || !/requireAdministrator/.test(Buffer.from(man.bin).toString('utf8'))) throw new Error('manifest check failed');
    console.log('  • IBRA: manifest → requireAdministrator');
  }
  res.outputResource(exe);
  fs.writeFileSync(exePath, Buffer.from(exe.generate()));
  console.log('  • IBRA: icon + version info set on', path.basename(exePath));
};
