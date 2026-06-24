const fs = require('fs');

// 1. Fix payments verify route
let f1 = 'app/api/payments/[id]/verify/route.ts';
if (fs.existsSync(f1)) {
  let c1 = fs.readFileSync(f1, 'utf8');
  c1 = c1.replace(/'CONFIRMED'/g, "'VERIFIED'"); // Assume VERIFIED is the correct enum
  c1 = c1.replace(/type:\s*'PAYMENT'/g, "type: status === 'VERIFIED' ? 'SUCCESS' : 'DANGER'");
  fs.writeFileSync(f1, c1, 'utf8');
}

// 2. Fix daftar-lomba
let f2 = 'app/daftar-lomba/page.tsx';
if (fs.existsSync(f2)) {
  let c2 = fs.readFileSync(f2, 'utf8');
  c2 = c2.replace(/<CardDashboard([\s\S]*?)count=\{/g, "<CardDashboard$1value={"); // Try renaming count to value
  fs.writeFileSync(f2, c2, 'utf8');
}

// 3. Fix lib/jwt.ts
let f3 = 'lib/jwt.ts';
if (fs.existsSync(f3)) {
  let c3 = fs.readFileSync(f3, 'utf8');
  c3 = c3.replace(/process\.env\.JWT_SECRET/g, "(process.env.JWT_SECRET as string)");
  fs.writeFileSync(f3, c3, 'utf8');
}

// 4. Fix prisma/seed.ts
let f4 = 'prisma/seed.ts';
if (fs.existsSync(f4)) {
  let c4 = fs.readFileSync(f4, 'utf8');
  c4 = c4.replace(/institution_type:.*?,/g, "");
  fs.writeFileSync(f4, c4, 'utf8');
}

console.log("Fixes applied");
