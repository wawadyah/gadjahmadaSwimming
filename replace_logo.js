const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(function(file) {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) { 
      results = results.concat(walk(file));
    } else { 
      if (file.endsWith('.tsx')) results.push(file);
    }
  });
  return results;
}

const files = walk('app');
const regex = /<div className='w-\d+ h-\d+ bg-gray-200 rounded-lg overflow-hidden'>\s*<Image src="\/images\/login\/logo_gsc\.png" alt="Logo" width=\{\d+\} height=\{\d+\} className="object-cover w-full h-full" \/>\s*<\/div>/g;
const replacement = <div className='w-[59px] h-[59px] bg-gray-200 rounded-lg overflow-hidden flex-shrink-0'>\n              <Image src="/images/login/logo_gsc.png" alt="Logo" width={59} height={59} className="object-cover w-full h-full" />\n            </div>;

let count = 0;
files.forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  const newContent = content.replace(regex, replacement);
  if (content !== newContent) {
    fs.writeFileSync(file, newContent, 'utf8');
    console.log('Updated ' + file);
    count++;
  }
});
console.log('Total updated: ' + count);
