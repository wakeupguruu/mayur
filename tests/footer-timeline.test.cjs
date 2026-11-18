const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../public/assets/footer-timeline.js'), 'utf8');
const start = source.indexOf('    function paint(progress) {') + '    function paint(progress) {'.length;
const end = source.indexOf('\n    function animate()', start);
const body = source.slice(start, end).replace(/\n    }\s*$/, '');
const paint = new Function('reduced', 'list', 'document', 'manual', 'panel', 'toggle', 'hint', 'progress', body);
function render(progress, { reduced = false, manual = null, focused = false } = {}) {
  const props = {}, attributes = {};
  const panel = { style: { setProperty: (key, value) => props[key] = value }, toggleAttribute: (key, value) => attributes[key] = value };
  const toggle = { setAttribute: (key, value) => attributes[key] = value };
  const list = { contains: () => focused };
  const hint = {};
  paint({ matches: reduced }, list, { activeElement: null }, manual, panel, toggle, hint, progress);
  return { props, attributes, toggle, list };
}
// Collapsing removes invisible links from keyboard navigation.
assert.equal(render(0).list.inert, true);
assert.equal(render(0).props['--ft-rows'], '0fr');
assert.equal(render(1).list.inert, false);
assert.equal(render(1).attributes['aria-expanded'], 'true');
// Overscroll is bounded; keyboard expansion and reduced motion override scrolling.
assert.equal(render(-1).props['--ft-spread'], '0');
assert.equal(render(2).props['--ft-spread'], '1');
assert.equal(render(0, { manual: 1 }).list.inert, false);
assert.equal(render(1, { manual: 0 }).list.inert, true);
assert.equal(render(0, { reduced: true }).toggle.hidden, true);
assert.equal(render(0, { reduced: true }).props['--ft-rows'], '1fr');
// Scrolling back must not hide the link currently holding keyboard focus.
assert.equal(render(0, { focused: true }).list.inert, false);
console.log('Footer timeline state checks passed');
