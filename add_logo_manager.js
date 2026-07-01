const fs = require('fs');
const path = require('path');

const files = [
  'app/(manager)/dashboard/page.tsx',
  'app/(manager)/buku-acara/page.tsx',
  'app/(manager)/data-peserta/page.tsx',
  'app/(manager)/hasil-acara/page.tsx',
  'app/(manager)/ringkasan-pembayaran/page.tsx'
];

for (const file of files) {
  const filePath = path.join(__dirname, file);
  if (!fs.existsSync(filePath)) {
    console.log("Not found:", filePath);
    continue;
  }

  let content = fs.readFileSync(filePath, 'utf8');

  // Ensure next/image is imported
  if (!content.includes(`import Image from 'next/image'`)) {
    content = content.replace(/import React/, `import Image from 'next/image'\nimport React`);
  }

  // Add the logo in the header
  if (file.includes('dashboard')) {
    content = content.replace(
      /(\s*<button[\s\S]*?Refresh Data[\s\S]*?<\/button>\s*)(<\/div>)/,
      `$1  <Image src="/logo_gsc.png" alt="Logo" width={59} height={59} className="object-contain" />\n$2`
    );
  } else if (file.includes('buku-acara')) {
    content = content.replace(
      /<div className='flex flex-col gap-y-1\.5'>\s*<h1 className='text-\[26px\] font-bold text-\[#198182\] tracking-tight'>Buku Acara<\/h1>[\s\S]*?<\/div>/,
      `<div className='flex justify-between items-center w-full'>\n          $& \n          <Image src="/logo_gsc.png" alt="Logo" width={59} height={59} className="object-contain" />\n        </div>`
    );
  } else if (file.includes('hasil-acara')) {
    content = content.replace(
      /<div className='flex flex-col gap-y-1\.5'>\s*<h1 className='text-\[26px\] font-bold text-\[#198182\] tracking-tight'>Hasil Acara<\/h1>[\s\S]*?<\/div>/,
      `<div className='flex justify-between items-center w-full'>\n          $& \n          <Image src="/logo_gsc.png" alt="Logo" width={59} height={59} className="object-contain" />\n        </div>`
    );
  } else if (file.includes('data-peserta')) {
    content = content.replace(
      /<div className='mb-6'>\s*<h1 className='text-3xl font-bold text-\[#124747\]'>Data Peserta<\/h1>[\s\S]*?<\/div>/,
      `<div className='mb-6 flex justify-between items-center'>\n            <div>\n              <h1 className='text-3xl font-bold text-[#124747]'>Data Peserta</h1>\n              <p className='text-xs text-gray-400 mt-1'>\n                Informasi lengkap mengenai data peserta terdaftar, nomor lomba, dan aktivitas pembayaran.\n              </p>\n            </div>\n            <Image src="/logo_gsc.png" alt="Logo" width={59} height={59} className="object-contain" />\n          </div>`
    );
  } else if (file.includes('ringkasan-pembayaran')) {
    content = content.replace(
      /(<div className='flex flex-col'>\s*<h1 className='text-2xl font-bold text-\[#124747\]'>Ringkasan Tinjauan Pembayaran<\/h1>[\s\S]*?<\/div>\s*)(<\/div>)/,
      `$1  <div className="ml-auto">\n            <Image src="/logo_gsc.png" alt="Logo" width={59} height={59} className="object-contain" />\n          </div>\n$2`
    );
  }

  fs.writeFileSync(filePath, content, 'utf8');
}
console.log('Done!');
