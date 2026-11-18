const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const local = fs.readFileSync(path.join(__dirname, '../public/assets/pxpush-local.js'), 'utf8');
const setup = local.slice(0, local.indexOf(' const nativeFetch=')) + '\n})();';
function open(url, page = '', navigate = null) {
 const location = new URL(url), changes = [];
 const context = {
  URL, location,
  history: { state: null, replaceState: (...args) => changes.push(args[2]), pushState: (...args) => changes.push(args[2]) },
  document: {
   currentScript: { src: new URL('assets/pxpush-local.js', url).href, dataset: { page } },
   createElement: () => ({}), head: { appendChild() {} }
  }
 };
 vm.runInNewContext(setup, context);
 if(navigate) context.history[navigate.method]({}, '', navigate.url);
 return changes;
}
const preview = 'http://127.0.0.1:51420/api/projects/project-id/raw/';
// Reopening a preview must request an existing HTML file, never its unserved directory.
assert.deepEqual(open(preview + 'index.html?edit=1#footer'), []);
for (const page of ['about', 'journal', 'start', 'terms', 'privacy']) {
 assert.deepEqual(open(preview + 'pxpush-' + page + '.html', page), []);
}
// Keep canonical routes for the standalone server and keep file URLs untouched.
assert.deepEqual(open('http://127.0.0.1:8123/index.html?edit=1#footer'), ['/?edit=1#footer']);
assert.deepEqual(open('http://127.0.0.1:8123/pxpush-start.html?plan=Film', 'start'), ['/start?plan=Film']);
assert.deepEqual(open('file:///C:/project/index.html'), []);
// The client router must accept each actual entry filename after URL preservation.
const bundle = fs.readFileSync(path.join(__dirname, '../public/_nuxt/OS4hgONa.js'), 'utf8');
for (const [name, route, file] of [
 ['index','/','index.html'], ['about','/about','pxpush-about.html'],
 ['journal','/journal','pxpush-journal.html'], ['start','/start','pxpush-start.html'],
 ['terms','/terms','pxpush-terms.html'], ['privacy','/privacy','pxpush-privacy.html']
]) assert.ok(bundle.includes(`name:"${name}",path:"${route}",alias:"/${file}",`));
assert.ok(local.includes("if(route==='start')mountForm();"));
// Startup routing and later navigation keep a reloadable HTML address.
for (const method of ['replaceState','pushState']) {
 assert.deepEqual(open(preview+'index.html','',{method,url:preview}), [preview+'index.html']);
 assert.deepEqual(open(preview+'index.html','',{method,url:preview+'about?x=1#details'}), [preview+'pxpush-about.html?x=1#details']);
 assert.deepEqual(open(preview+'index.html','',{method,url:'https://example.com/'}), ['https://example.com/']);
 assert.deepEqual(open(preview+'index.html','',{method,url:preview+'journal/some-article'}), [preview+'journal/some-article']);
}
// Recovery reloads the file instead of soft-routing a broken app to an unserved directory.
assert.ok(bundle.includes('window.location.assign(new URL("index.html",document.baseURI).href)'));
assert.ok(!bundle.includes('Press CTRL+ALT+DEL'));
// Presentation previews must preserve filenames just like editor previews.
for (const origin of ['http://127.0.0.1:51420', 'od://app']) {
 const base = origin + '/api/projects/project-id/preview/session-id/';
 assert.deepEqual(open(base + 'index.html?edit=1#footer'), []);
 for (const page of ['about', 'journal', 'start', 'terms', 'privacy']) {
  assert.deepEqual(open(base + 'pxpush-' + page + '.html', page), []);
 }
 for (const method of ['replaceState', 'pushState']) {
  assert.deepEqual(open(base + 'index.html', '', {method, url: base}), [base + 'index.html']);
  assert.deepEqual(open(base + 'index.html', '', {method, url: base + 'about?x=1#details'}), [base + 'pxpush-about.html?x=1#details']);
 }
}
// The preview scopes external script URLs with query parameters. Startup must
// use #entry too, so components and startup share one Vue/Nuxt module instance.
for (const file of ['index.html', ...['about', 'journal', 'start', 'terms', 'privacy'].map(page => 'pxpush-' + page + '.html')]) {
 const html = fs.readFileSync(path.join(__dirname, '..', 'public', file), 'utf8');
 const map = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
 assert.equal(map.imports['#entry'], './_nuxt/OS4hgONa.js');
 assert.ok(html.includes('<script type="module">import "#entry";</script>'), file);
 assert.ok(!/<script[^>]+src="[^"]*OS4hgONa\.js/.test(html), file);
}
console.log('Preview routing and recovery regression checks passed');
