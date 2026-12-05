// Dependency-free checks for all six rendered pages and the imported content.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'data/content.json'), 'utf8'));
const source = JSON.parse(fs.readFileSync(path.join(root, 'data/source.json'), 'utf8'));
const script = fs.readFileSync(path.join(root, 'assets/site.js'), 'utf8');
assert.equal(data.research.length, source.counts.researchAreas);
assert.equal(data.projects.filter(item => item.category === 'earlier').length, source.counts.flagshipProjects, 'earlier PI projects retained');
assert.ok(data.projects.some(item => item.category === 'current'), 'current MMBS projects present');
assert.equal(data.lab.pillars.length, 4, 'four research themes');
assert.equal(data.publications.length, 35, 'complete publication list from the content form');
assert.equal(new Set(data.publications.map(item => item.paperUrl.toLowerCase())).size, data.publications.length, 'unique DOI per publication');
for (const paper of data.publications) {
  assert.match(paper.paperUrl, /^https:\/\/doi\.org\/10\./, paper.title + ': DOI link');
  assert.ok(paper.type && paper.venue && Number.isInteger(paper.year) && paper.authors.includes('Surjendu Maity'), paper.title + ': metadata');
}
assert.ok(data.patents.length > 0);
const membersFile = JSON.parse(fs.readFileSync(path.join(root, 'data/members.json'), 'utf8'));
const members = Array.isArray(membersFile) ? membersFile : membersFile.members;
assert.equal(data.people.length, source.counts.namedPeople + members.length);
assert.deepEqual(data.people.filter(person => person.source === 'member-form'), members);
assert.equal(new Set(data.people.map(person => person.name.toLowerCase())).size, data.people.length);
for (const member of members) {
  assert.ok(member.name && member.role && member.group && member.bio);
  if (member.image) assert.ok(fs.readFileSync(path.join(root, member.image)).subarray(0, 2).equals(Buffer.from([255, 216])));
  for (const link of member.links) assert.ok(/^https:\/\//.test(link.url), `${member.name}: invalid profile link`);
}
assert.equal(data.memberGroups.length, source.counts.openMemberGroups);
assert.equal(data.opportunities.length, source.counts.opportunities);
for (const item of data.news) assert.ok(item.date && item.title && item.text, 'news item complete');
assert.ok(!data.memberGroups.some(group => /positions open/i.test(group.status)), 'no unconfirmed vacancy claims');
for (const asset of source.assets) {
  assert.ok(fs.readFileSync(path.join(root, asset.localPath)).subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])));
}
const rendered = {};
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const pageNames = ['index', 'research', 'people', 'publications', 'news', 'gallery', 'facilities', 'contact', 'join'];
for (const page of pageNames) {
  const elements = new Map();
  const element = selector => {
    if (!elements.has(selector)) elements.set(selector, {dataset: {}, attributes: {}, listeners: {}, hidden: false, innerHTML: '', textContent: '', addEventListener(type, handler) { (this.listeners[type] ||= []).push(handler); }, dispatch(type, event = {}) { for (const handler of this.listeners[type] || []) handler(event); }, focus() { this.focused = true; }, getAttribute(name) { return this.attributes[name]; }, setAttribute(name, value) { this.attributes[name] = value; }});
    return elements.get(selector);
  };
  const document = {baseURI: `http://localhost:8000/${page}.html`, body: {dataset: {page}}, querySelector: element};
  const context = vm.createContext({document, window: {matchMedia: () => ({matches: true})}, URL, console, data, fetch: () => new Promise(() => {})});
  vm.runInContext(script + '\nrender(data);', context);
  vm.runInContext('enhanceMotion();', context);
  context.window.matchMedia = query => ({matches: query === '(max-width: 600px)'});
  vm.runInContext('enhanceMotion();', context);
  const menu = element('.menu-toggle');
  const nav = element('#navigation');
  assert.equal(menu.hidden, false, page + ': menu progressively enabled');
  assert.equal(nav.dataset.collapsed, 'true');
  menu.dispatch('click');
  assert.equal(menu.getAttribute('aria-expanded'), 'true');
  assert.equal(menu.getAttribute('aria-label'), 'Close navigation menu');
  assert.equal(nav.dataset.collapsed, 'false');
  nav.dispatch('keydown', {key: 'Escape'});
  assert.equal(menu.getAttribute('aria-expanded'), 'false');
  assert.equal(menu.getAttribute('aria-label'), 'Open navigation menu');
  assert.equal(nav.dataset.collapsed, 'true');
  assert.equal(menu.focused, true, page + ': Escape returns focus to menu');
  menu.dispatch('click');
  menu.dispatch('click');
  assert.equal(nav.dataset.collapsed, 'true', page + ': second click closes menu');
  const html = element('#main').innerHTML;
  rendered[page] = html;
  assert.equal((html.match(/<h1>/g) || []).length, 1, page + ': one page heading');
  assert.ok(!/undefined|fictional|placeholder|Example University/.test(html), page + ': no dummy data');
  assert.equal(element('#notice').hidden, true);
  assert.ok(document.title.includes(data.lab.name));
  const shell = fs.readFileSync(path.join(root, page + '.html'), 'utf8');
  assert.ok(!/prototype|fictional|Research Lab</.test(shell), page + ': shell identity');
  assert.ok(/class="header-identity"><a class="brand"/.test(shell), page + ': wordmark has its own layout container');
  assert.ok(shell.includes('class="lab-emblem"'), page + ': emblem present');
  assert.ok(shell.includes('class="header-institution"'), page + ': institution present');
  assert.ok(!shell.includes('Microfluidics ?'), page + ': header separators are intact');
  for (const match of (shell + html).matchAll(/(?:href|src)="([^"]+)"/g)) {
    const url = new URL(match[1].replaceAll('&amp;', '&'), document.baseURI);
    if (url.hostname === 'localhost') assert.ok(fs.existsSync(path.join(root, url.pathname)), `${page}: missing ${url.pathname}`);
  }
  console.log(`PASS ${page}.html renders with valid local links`);
}
for (const [page, html] of Object.entries(rendered)) {
  for (const match of html.matchAll(/href="([^"]+)"/g)) {
    const url = new URL(match[1].replaceAll('&amp;', '&'), `http://localhost:8000/${page}.html`);
    if (url.hostname !== 'localhost' || !url.hash) continue;
    const targetPage = path.basename(url.pathname, '.html');
    const targetHtml = rendered[targetPage] + fs.readFileSync(path.join(root, targetPage + '.html'), 'utf8');
    assert.ok(targetHtml.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), `${page}: missing anchor ${url.href}`);
  }
}
for (const area of data.research) {
  assert.ok(rendered.research.includes(escapeHtml(area.title)), 'Research area retained: ' + area.title);
  assert.ok(rendered.research.includes(escapeHtml(area.summary)), 'Research summary retained: ' + area.title);
}
for (const project of data.projects) {
  assert.ok(rendered.research.includes(escapeHtml(project.title)), 'Project retained: ' + project.title);
  assert.ok(rendered.research.includes(escapeHtml(project.description)), 'Project description retained: ' + project.title);
}
for (const pillar of data.lab.pillars) assert.ok(rendered.research.includes(escapeHtml(pillar.overview)), 'Theme overview: ' + pillar.title);
for (const person of data.associates) assert.ok(rendered.people.includes(escapeHtml(person.name)), 'Associated researcher: ' + person.name);
for (const patent of data.patents) assert.ok(rendered.publications.includes(escapeHtml(patent.reference)), 'Patent: ' + patent.reference);
for (const album of data.gallery.albums) assert.ok(rendered.gallery.includes(escapeHtml(album.title)), 'Album: ' + album.title);
assert.ok(rendered.facilities.includes(escapeHtml(data.facilities.intro)));
for (const paper of data.publications) {
  assert.ok(rendered.publications.includes(escapeHtml(paper.title)), 'Publication retained: ' + paper.title);
  assert.ok(rendered.publications.includes(`href="${escapeHtml(paper.paperUrl)}"`), 'Paper link retained: ' + paper.title);
}
assert.equal((rendered.people.match(/<li><strong>/g) || []).length, data.people[0].timeline.length + data.people[0].awards.length);
for (const item of data.news) assert.ok(rendered.news.includes(escapeHtml(item.title)), 'News: ' + item.title);
assert.ok(rendered.contact.includes('mailto:surjendu@che.iitkgp.ac.in'));
assert.ok(rendered.join.includes('id="opportunities"') && rendered.join.includes('id="openings"') && rendered.join.includes('id="apply"'), 'Join us: openings, roles and how to apply');
assert.ok(rendered.join.includes('mailto:surjendu@che.iitkgp.ac.in'), 'Join us: email to apply');
assert.ok((data.openings || []).length ? data.openings.every(item => rendered.join.includes(escapeHtml(item.title))) : rendered.join.includes('no advertised openings'), 'Join us: opening status');
for (const page of ['index', 'people', 'news', 'contact']) assert.ok(rendered[page].includes('join.html'), page + ': links to Join us');
assert.ok(!Object.values(rendered).some(html => html.includes('#opportunities"')), 'no stale contact#opportunities links');
assert.ok(rendered.research.includes('id="projects"'));
console.log('PASS content counts, PNG assets, research themes and projects, biography, publications and patents, news, gallery, facilities, contact details, Join us page and mobile menu interaction');

// Page headers may differ only in their active navigation marker.
for (const member of members) {
  assert.ok(rendered.people.includes(`<h3>${escapeHtml(member.name)}</h3>`), `${member.name}: missing rendered profile`);
  if (member.image) assert.ok(rendered.people.includes(member.image), `${member.name}: missing rendered portrait`);
  if (member.email) assert.ok(rendered.people.includes(`mailto:${member.email}`), `${member.name}: missing email link`);
  if (member.project) assert.ok(rendered.people.includes(escapeHtml(member.project)), `${member.name}: missing project`);
  for (const profile of member.links) assert.ok(rendered.people.includes(escapeHtml(profile.url)), `${member.name}: missing profile link`);
}
const headers = pageNames.map(page => {
  const shell = fs.readFileSync(path.join(root, page + '.html'), 'utf8');
  const header = shell.match(/<header[\s\S]*?<\/header>/)[0];
  assert.equal((header.match(/aria-current="page"/g) || []).length, 1, page + ': one active tab');
  const activeHref = header.match(/href="([^"]+)" aria-current="page"/)[1];
  assert.equal(new URL(activeHref, 'http://localhost:8001/').pathname, '/' + page + '.html', page + ': correct active tab');
  return header.replace(/ aria-current="page"/g, '');
});
for (const header of headers) assert.equal(header, headers[0], 'consistent header across all pages');
console.log(`PASS identical headers and correct active navigation on all ${pageNames.length} pages`);
