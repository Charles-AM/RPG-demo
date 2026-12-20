// Create a standalone playtest file with no runtime network requests.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const images = new Map();

function embedImage(name) {
  if (!images.has(name)) {
    const mime = name.endsWith('.svg') ? 'svg+xml' : 'webp';
    const data = fs.readFileSync(path.join(__dirname, name)).toString('base64');
    images.set(name, 'data:image/' + mime + ';base64,' + data);
  }
  return images.get(name);
}

// Deferred scripts need the DOM to exist, so place their inline forms at the end.
const scripts = [];
const page = read('index.html')
  .replace(/<link rel="preload"[^>]*>/g, '')
  .replace('<link rel="stylesheet" href="style.css">', () => '<style>' + read('style.css') + '</style>')
  .replace(/art\/[\w-]+\.(?:svg|webp)/g, embedImage)
  .replace(/<script defer src="([\w.-]+)"><\/script>/g, (_, name) => {
    const source = read(name);
    assert(!/<\/script/i.test(source), 'Unexpected script end tag in ' + name);
    scripts.push('<script>' + source + '</script>');
    return '';
  })
  .replace('</body>', () => scripts.join('\n') + '\n</body>');

assert.equal(scripts.length, 2);
assert.equal(images.size, 6);
assert(!/(?:src|href)="(?!data:|#)|url\((?!data:)/.test(page), 'Unbundled resource');
const out = path.join(__dirname, 'dist', 'Filler-Arc-Survivor.html');
fs.mkdirSync(path.dirname(out), {recursive:true});
fs.writeFileSync(out, page);
console.log(out);
