const fs = require('fs');
const path = require('path');

function walk(dir, callback) {
  if (!fs.existsSync(dir)) return;
  const list = fs.readdirSync(dir);
  list.forEach(function(file) {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      walk(file, callback);
    } else {
      callback(file);
    }
  });
}

const targetDirs = [
  path.join(__dirname, 'app', 'admin'),
  path.join(__dirname, 'app', 'superadmin'),
  path.join(__dirname, 'app', 'wasit')
];

targetDirs.forEach(dir => {
  walk(dir, function(filePath) {
    if (filePath.endsWith('.tsx')) {
      let content = fs.readFileSync(filePath, 'utf8');
      if (content.includes('"/images/login/logo_gsc.png"')) {
        content = content.replace(/"\/images\/login\/logo_gsc\.png"/g, '"/logo_gsc.png"');
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Updated ${filePath}`);
      }
    }
  });
});

console.log("Done updating logo sources!");
