// Media policy: only lab-produced media (logo, portraits) and registered figures from Prof. Maity's own
// open-access papers. No stock or third-party reference images, and no video.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'data/media.json'), 'utf8'));
const data = JSON.parse(fs.readFileSync(path.join(root, 'data/content.json'), 'utf8'));
const labOwned = file => file === 'assets/images/mmbs-logo.png' || file === 'assets/images/DR-Surjendu.png' || /^assets\/images\/(people|gallery|lab)\//.test(file);
// Keys starting with '//' are editor comments with example paths; leave them out of the media scan.
const withoutComments = value => Array.isArray(value) ? value.map(withoutComments) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).filter(([key]) => !key.startsWith('//')).map(([key, item]) => [key, withoutComments(item)])) : value;
const registered = new Set(manifest.assets.flatMap(asset => asset.files));
for (const asset of manifest.assets) {
  assert.match(asset.source, /^https:\/\/doi\.org\//, 'publication figures cite their paper');
  assert.ok(asset.authors && /Maity/.test(asset.authors), 'figure comes from a paper co-authored by Prof. Maity');
  assert.match(asset.licenseUrl, /^https:\/\/creativecommons\.org\//);
  for (const file of asset.files) {
    assert.ok(file.startsWith('assets/images/publications/'), file + ': only publication figures are registered');
    assert.equal(fs.readFileSync(path.join(root, file)).subarray(0, 2).toString('hex'), 'ffd8', file + ': JPEG');
  }
}
// Every media file in the repository must be lab-owned or a registered publication figure.
const walk = dir => fs.readdirSync(path.join(root, dir), {withFileTypes: true}).flatMap(entry => entry.isDirectory() ? walk(`${dir}/${entry.name}`) : [`${dir}/${entry.name}`]);
for (const file of walk('assets').filter(file => /\.(jpe?g|png|gif|webp|svg|mp4|webm|mov|ogv)$/i.test(file))) {
  assert.ok(labOwned(file) || registered.has(file), `${file}: not lab-produced and not a registered publication figure`);
}
// Every image referenced by the content obeys the same rule; no video anywhere.
const referenced = JSON.stringify(withoutComments(data)).match(/assets\/[^"]+\.(?:jpe?g|png|gif|webp|svg|mp4|webm|mov|ogv)/gi) || [];
for (const file of referenced) assert.ok(labOwned(file) || registered.has(file), `${file}: disallowed media in content`);
assert.ok(!referenced.some(file => /\.(mp4|webm|mov|ogv)$/i.test(file)), 'no video');
for (const project of data.projects.filter(item => item.illustration)) {
  assert.ok(registered.has(project.illustration) && project.imageAlt && project.imageCredit && project.imageLicenseUrl && project.imageSource, project.title + ': credited figure');
}
for (const paper of data.publications.filter(item => item.figure)) {
  assert.ok(registered.has(paper.figure.src) && paper.figure.alt && paper.figure.credit && paper.figure.licenseUrl, paper.id + ': credited figure');
}
const script = fs.readFileSync(path.join(root, 'assets/site.js'), 'utf8');
assert.ok(!/<video|\.mp4|fluid-circuit|t-lymphocyte|histology|cell-culture/.test(script), 'renderer references no stock media');
console.log(`PASS media policy: ${referenced.length} media references, all lab-produced or credited CC BY figures from the PI's papers; no video`);
