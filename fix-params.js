const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      if (file.endsWith('.ts') || file.endsWith('.tsx')) {
        results.push(file);
      }
    }
  });
  return results;
}

const files = walk('./app/api');

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let modified = false;

  // Replace { params }: { params: { id: string } } with { params }: { params: Promise<{ id: string }> }
  if (content.includes('params: { id: string }')) {
    content = content.replace(/params:\s*\{\s*id:\s*string\s*\}/g, 'params: Promise<{ id: string }>');
    modified = true;
  }

  // Find all instances where params.id is used without await
  // This is a naive replacement but should work for this specific case:
  if (content.includes('params.id')) {
    // If it's Next.js 15+, we need to await params.
    // Instead of complex AST, we can just insert `const { id } = await params;` at the top of the function
    // and replace `params.id` with `id`.
    // Actually, let's just do a simple string replace for `await params` if we know the structure
    console.log(`Manual check needed for params.id in ${file}`);
  }

  if (modified) {
    fs.writeFileSync(file, content, 'utf8');
    console.log(`Fixed types in ${file}`);
  }
});
