const main = document.querySelector('#main');
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
menu.hidden = false;
nav.dataset.collapsed = 'true';
menu.addEventListener('click', () => {
  const expanded = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(expanded));
  menu.setAttribute('aria-label', expanded ? 'Close navigation menu' : 'Open navigation menu');
  nav.dataset.collapsed = String(!expanded);
});
const closeMenuOnEscape = event => {
  if (event.key === 'Escape' && window.matchMedia('(max-width: 600px)').matches && menu.getAttribute('aria-expanded') === 'true') {
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Open navigation menu');
    nav.dataset.collapsed = 'true';
    menu.focus();
  }
};
nav.addEventListener('keydown', closeMenuOnEscape);
menu.addEventListener('keydown', closeMenuOnEscape);

const V = 'v=20261206-prof';
const page = name => `${name}.html?${V}`;
// Treat content as text, including any HTML characters entered by an editor.
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
function safeUrl(value) {
  if (!value) return '';
  try {
    const url = new URL(value, document.baseURI);
    return ['https:', 'http:'].includes(url.protocol) ? escape(url.href) : '';
  } catch { return ''; }
}
const link = (url, label) => safeUrl(url) ? `<a href="${safeUrl(url)}">${escape(label)}</a>` : '';
const pad = index => String(index + 1).padStart(2, '0');
const pageHeading = (title, description) => `<div class="page-masthead"><p class="eyebrow">${escape(document.querySelector('#lab-name').textContent)} / ${escape(title)}</p><div class="page-title"><h1>${escape(title)}</h1><p>${escape(description)}</p></div></div>`;
const emailLink = (email, label = email, subject = '') => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '') ? `<a href="mailto:${escape(email)}${subject ? `?subject=${escape(encodeURIComponent(subject))}` : ''}">${escape(label)}</a>` : '';
const profileLinks = links => (links || []).map(item => link(item.url, item.label)).join('');
const paragraphs = list => (list || []).map(text => `<p>${escape(text)}</p>`).join('');
const dateLabel = value => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
  return match ? new Date(Date.UTC(+match[1], +match[2] - 1, +match[3])).toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'}) : String(value || '');
};
// The PI's name is emphasised in author lists after escaping, so editors cannot inject markup.
const authorList = authors => escape(authors).replace(/Surjendu Maity/g, '<strong>Surjendu Maity</strong>');
const newsItem = item => `<article class="list-item"><p class="meta"><time datetime="${escape(item.date)}">${escape(dateLabel(item.date))}</time>${item.category ? ` &middot; ${escape(item.category)}` : ''}</p><h3>${escape(item.title)}</h3><p>${escape(item.text)}</p>${link(item.url, 'Source ↗')}</article>`;
const mediaCredit = project => `${escape(project.imageCaption || 'Reference image')} &middot; ${link(project.imageSource, project.imageCredit || 'Source')} &middot; ${link(project.imageLicenseUrl, project.imageLicense || 'License')}<span class="media-context">${escape(project.imageNote || 'External reference; resized / cropped.')}</span>`;
const detail = (label, value) => value ? `<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>` : '';
const publicationFigure = figure => figure && safeUrl(figure.src) ? `<figure class="publication-figure"><a href="${safeUrl(figure.src)}" aria-label="Open full-size ${escape(figure.kind || 'figure')}"><img src="${safeUrl(figure.src)}" alt="${escape(figure.alt || '')}" loading="lazy"></a><figcaption><strong>${escape(figure.kind || 'Figure')}.</strong> ${escape(figure.caption || '')} ${link(figure.source, figure.credit || 'Source')} &middot; ${link(figure.licenseUrl, figure.license || 'Licence')}</figcaption></figure>` : '';
const projectCard = (project, index) => `<article class="project-card"><p class="eyebrow">${pad(index)} / ${escape((project.themes || []).join(' · ') || 'Research')}</p><h3>${escape(project.title)}</h3>${project.status ? `<p class="meta">${escape(project.status)}</p>` : ''}<p>${escape(project.description)}</p>${project.fullTitle ? `<p class="project-full-title">Full title: ${escape(project.fullTitle)}</p>` : ''}<dl class="project-details">${detail('Lead', project.lead)}${detail('Supervision', project.supervisors)}${detail('Collaborators', project.collaborators)}</dl>${link(project.url, project.linkLabel || 'Read more')}</article>`;
const pressLinks = project => (project.press || []).length ? `<p class="press-links"><span>In the news:</span> ${project.press.map(item => link(item.url, item.label)).join(' &middot; ')}</p>` : '';
const projectFeature = (project, index) => `<article class="research-feature${safeUrl(project.illustration) ? '' : ' research-feature--text'}">${safeUrl(project.illustration) ? `<figure${project.imageFit === 'contain' ? ' class="figure-contain"' : ''}><img src="${safeUrl(project.illustration)}" alt="${escape(project.imageAlt || '')}" loading="lazy"><figcaption>${mediaCredit(project)}</figcaption></figure>` : ''}<div><p class="eyebrow">${pad(index)} / ${escape((project.themes || []).join(' · ') || 'Research')}</p><h2>${escape(project.title)}</h2><p class="meta">${escape(project.status || '')}</p><p>${escape(project.description)}</p>${pressLinks(project)}${link(project.url, project.linkLabel || 'Research overview')}</div></article>`;
const listBlock = (heading, items) => (items || []).length ? `<h4>${escape(heading)}</h4><ol class="timeline">${items.map(item => `<li><strong>${escape(item.label)}</strong><span>${escape(item.text)}</span></li>`).join('')}</ol>` : '';
const initials = name => name.replace(/^(Dr|Prof)\.\s+/, '').split(/\s+/).map(part => part[0]).slice(0, 2).join('');
const personCard = person => `<article class="card person-card${person.source === 'member-form' ? ' member-card' : ''}">${safeUrl(person.image) ? `<img class="portrait" src="${safeUrl(person.image)}" alt="${escape(person.name)}" loading="lazy">` : (person.source === 'member-form' ? `<div class="portrait portrait-initials" aria-hidden="true">${escape(initials(person.name))}</div>` : '')}<div><h3>${escape(person.name)}</h3><p class="meta">${escape(person.role)}</p>${person.project ? `<p class="member-project"><span>Research</span>${escape(person.project)}</p>` : ''}${person.supervisors ? `<p class="member-supervision">Supervision: ${escape(person.supervisors)}</p>` : ''}${person.biography ? paragraphs(person.biography) : `<p>${escape(person.bio)}</p>`}${(person.interests || []).length ? `<h4>Research interests</h4><ul class="tag-list">${person.interests.map(item => `<li>${escape(item)}</li>`).join('')}</ul>` : ''}${listBlock('Appointments and education', person.timeline)}${listBlock('Awards, fellowships and memberships', person.awards)}<div class="links">${emailLink(person.email)}${person.links?.length ? profileLinks(person.links) : link(person.url, 'Profile')}</div></div></article>`;
const featuredProjects = data => (data.projects || []).filter(project => project.featured);
const projectGrid = (projects, offset = 0) => `<div class="project-grid">${projects.map((project, index) => projectCard(project, index + offset)).join('')}</div>`;
const highlightsView = data => `<section class="journal-highlights"><div class="home-section-title"><div><p class="eyebrow">From the laboratory</p><h2>Research in focus.</h2></div><a class="text-link" href="${page('research')}#projects">View research &#8599;</a></div>${projectGrid(featuredProjects(data))}</section>`;

function render(data) {
  const {lab, research, people, publications, news} = data;
  const projects = data.projects || [];
  const byCategory = category => projects.filter(project => project.category === category);
  const sortedNews = [...news].sort((a, b) => b.date.localeCompare(a.date));
  const pageName = document.body.dataset.page;
  document.querySelector('#lab-name').textContent = lab.name;
  document.querySelector('#notice').textContent = lab.notice;
  document.querySelector('#notice').hidden = !lab.notice;
  document.querySelector('#footer-name').textContent = `${lab.fullName || lab.name} · ${lab.institution}`;
  document.querySelector('.site-footer .container p:last-child').innerHTML = `${[escape(lab.tagline), ...(lab.links || []).filter(item => /LinkedIn|Faculty/.test(item.label)).map(item => link(item.url, item.label))].join(' · ')}`;
  document.querySelector('meta[name="description"]').setAttribute('content', lab.intro);
  document.title = `${({index: 'Home', join: 'Join us'})[pageName] || pageName[0].toUpperCase() + pageName.slice(1)} | ${lab.name}`;
  const views = {
    index: () => `<section class="home-hero home-hero--lab" aria-label="MMBS research overview"><div class="home-masthead"><p class="eyebrow">Engineering at the interface of life</p><h1>Small systems.<br>Big possibilities.</h1><p class="hero-lede">${escape(lab.intro)}</p><a class="button" href="${page('research')}">Explore our research</a></div><ol class="hero-themes" aria-label="Research themes">${(lab.pillars || []).map((pillar, index) => `<li><span aria-hidden="true">${pad(index)}</span><div>${escape(pillar.title)}${pillar.summary ? `<small>${escape(pillar.summary)}</small>` : ''}</div></li>`).join('')}</ol><div class="hero-footnote"><span>MMBS / IIT Kharagpur</span><span>Established ${escape(lab.established)}</span><a href="#home-research" aria-label="Read about the laboratory">&#8595;</a></div></section>
<section class="home-introduction" id="home-research"><div class="mission-mark"><img src="${safeUrl(lab.image)}" alt="${escape(lab.imageAlt)}" width="240" height="240" loading="lazy"><p class="eyebrow">Established ${escape(lab.established)} &middot; IIT Kharagpur</p></div><div><p class="eyebrow">${escape(lab.fullName)}</p><h2>Understanding life.<br>Engineering possibilities.</h2><p class="home-standfirst">${escape(lab.welcome || lab.intro)}</p>${paragraphs((lab.about || []).slice(0, 2))}<a class="button" href="${page('research')}">More about research</a></div></section>
${lab.mission ? `<section class="home-mission"><div class="section-intro"><div><p class="eyebrow">Mission and vision</p><h2>Why we build<br>small systems.</h2></div><div><p class="standfirst">${escape(lab.mission)}</p>${(lab.questions || []).length ? `<h3>Questions we ask</h3><ol class="question-list">${lab.questions.map(question => `<li>${escape(question)}</li>`).join('')}</ol>` : ''}</div></div></section>` : ''}
<section class="home-studies"><div class="home-section-title"><div><p class="eyebrow">From concept to discovery</p><h2>Research in focus.</h2></div><a class="text-link" href="${page('research')}#projects">View research &#8599;</a></div>${projectGrid(featuredProjects(data))}</section>
<section class="home-publications"><div><p class="eyebrow">Selected publications</p><h2>Science.<br>In print.</h2><a class="button" href="${page('publications')}">View publications</a></div><div>${[...publications].sort((a,b)=>b.year-a.year).slice(0,3).map(item=>`<article><p class="meta">${escape(item.year)} &middot; ${escape(item.type || '')} &middot; ${escape(item.venue)}</p><h3>${escape(item.title)}</h3><p>${authorList(item.authors)}</p>${link(item.paperUrl,'Read paper ↗')}</article>`).join('') || '<p>Publications will be added here.</p>'}</div></section>
<section class="home-invitation"><p class="eyebrow">Join the pursuit</p><h2>The next discovery<br>starts with a question.</h2><p>${escape(lab.joining)}</p><a class="button" href="${page('join')}">See open positions</a></section>`,
    research: () => pageHeading('Research', 'Microfluidic devices, tissue models and sensing systems for studying disease and treatment responses.')
      + `<section id="themes" class="research-themes"><div class="section-intro"><div><p class="eyebrow">Four themes</p><h2>What we work on.</h2></div><p class="standfirst">${escape(lab.intro)}</p></div><div class="area-grid">${(lab.pillars || []).map((pillar, index) => `<article><span class="area-number" aria-hidden="true">${pad(index)}</span><div><h3>${escape(pillar.title)}</h3><p><strong>${escape(pillar.summary)}</strong></p><p>${escape(pillar.overview || '')}</p></div></article>`).join('')}</div></section>`
      + `<section id="projects" class="research-projects"><div class="section-intro"><div><p class="eyebrow">At MMBS, IIT Kharagpur</p><h2>Current projects.</h2></div><p class="standfirst">The laboratory’s first prototype and the doctoral research of its PhD scholars, begun in 2026.</p></div>${projectGrid(byCategory('current'))}</section>`
      + (byCategory('funded').length ? `<section id="funded" class="research-projects"><div class="section-intro"><div><p class="eyebrow">Sponsored research</p><h2>Sponsored projects.</h2></div><p class="standfirst">Projects in which Prof. Maity is an investigator, listed as completed on his IIT Kharagpur faculty profile.</p></div>${projectGrid(byCategory('funded'))}</section>` : '')
      + (byCategory('earlier').length ? `<section id="earlier" class="research-features"><div class="section-intro"><div><p class="eyebrow">Before MMBS</p><h2>Earlier research by the PI.</h2></div><p class="standfirst">Prof. Maity’s postdoctoral work at the Terasaki Institute for Biomedical Innovation and Duke University, which informs the laboratory’s direction. These studies were carried out before the MMBS Laboratory was established.</p></div>${byCategory('earlier').map(projectFeature).join('')}</section>` : '')
      + `<section class="research-directory"><div class="section-intro"><div><p class="eyebrow">Questions that connect us</p><h2>Across disciplines.</h2></div><p class="standfirst">${escape(lab.computation || 'Research areas that span the laboratory’s four themes.')}</p></div><div class="area-grid">${research.map((item,index) => `<article><span class="area-number" aria-hidden="true">${pad(index)}</span><div><p class="eyebrow">${escape(item.pillar || 'Research')}</p><h3>${escape(item.title)}</h3><p>${escape(item.summary)}</p></div></article>`).join('')}</div></section>`,
    people: () => pageHeading('People', 'Meet the people bringing engineering and biology together.') + [...new Set(people.map(person => person.group))].map(group => `<section class="people-group"><h2 class="people-group-title">${escape(group)}</h2><div class="${people.filter(person => person.group === group).every(person => person.source === 'member-form') ? 'team-grid' : 'principal-profile'}">${people.filter(person => person.group === group).map(personCard).join('')}</div></section>`).join('')
      + ((data.associates || []).length ? `<section id="associated" class="people-group associated-researchers"><h2 class="people-group-title">Associated researchers</h2><p class="section-note">Researchers who co-supervise MMBS doctoral scholars or have contributed to the laboratory’s work. They are not members of the MMBS Laboratory.</p><div class="associate-grid">${data.associates.map(person => `<article><h3>${escape(person.name)}</h3><p class="meta">${escape(person.relationship)}</p><p>${escape(person.detail)}</p>${link(person.url, 'Profile')}</article>`).join('')}</div></section>` : '')
      + `<section class="people-invitation"><div class="section-intro"><div><p class="eyebrow">Build with us</p><h2>A growing community.</h2></div><div><p class="standfirst">${escape(lab.joining)}</p><a class="button" href="${page('join')}">Join the lab</a></div></div><div class="opportunity-grid">${(data.memberGroups || []).map(group => `<article><h3>${escape(group.title)}</h3><p class="eyebrow">${escape(group.status)}</p></article>`).join('')}</div></section>`,
    publications: () => {
      const types = [...new Set(publications.map(item => item.type).filter(Boolean))];
      return pageHeading('Publications', data.publicationNote || 'Ideas into evidence. Explore our research outputs, grouped by year.')
        + `<div class="archive-links links">${profileLinks(lab.publicationLinks)}</div>`
        + (types.length > 1 ? `<div class="publication-filter" role="group" aria-label="Filter publications by type"><button type="button" data-filter="all" aria-pressed="true">All (${publications.length})</button>${types.map(type => `<button type="button" data-filter="${escape(type)}" aria-pressed="false">${escape(type)} (${publications.filter(item => item.type === type).length})</button>`).join('')}</div>` : '')
        + `<div class="publication-archive">${[...new Set(publications.map(item => item.year))].sort((a,b) => b-a).map(year => `<section class="publication-year"><div><p class="eyebrow">Published work</p><h2>${escape(year)}</h2></div><div>${publications.filter(item => item.year === year).map(item => `<article class="publication-entry" data-type="${escape(item.type || '')}"><p class="eyebrow">${item.type ? `${escape(item.type)} &middot; ` : ''}${escape(item.venue)}</p><h3>${escape(item.title)}</h3><p class="publication-authors">${authorList(item.authors)}</p>${item.institution ? `<p class="publication-institution">Research carried out at ${escape(item.institution)}</p>` : ''}${item.summary ? `<p>${escape(item.summary)}</p>` : ''}${pressLinks(item)}${publicationFigure(item.figure)}<div class="links">${link(item.paperUrl, 'Read paper ↗')}${link(item.codeUrl, 'Code ↗')}</div></article>`).join('')}</div></section>`).join('') || '<p class="empty-state">Publications will be added here.</p>'}</div>`
        + ((data.patents || []).length ? `<section id="patents" class="patent-list"><div class="section-intro"><div><p class="eyebrow">Intellectual property</p><h2>Patents.</h2></div><p class="standfirst">Patents and applications naming Prof. Surjendu Maity as an inventor.</p></div>${data.patents.map(item => `<article class="publication-entry"><p class="eyebrow">${escape(item.status)} &middot; ${escape(item.jurisdiction)} &middot; ${escape(item.reference)} &middot; ${escape(item.year)}</p><h3>${escape(item.title)}</h3><p class="publication-authors">${authorList(item.inventors)}</p></article>`).join('')}</section>` : '');
    },
    news: () => pageHeading('News', 'A journal of research, ideas and life in the laboratory.') + (sortedNews.length ? `<section class="news-journal"><p class="eyebrow">Latest from the lab</p>${sortedNews.map(newsItem).join('')}</section>` : `<div class="journal-note"><p class="eyebrow">From the lab</p><p>${escape(data.newsEmptyMessage || 'Updates from the laboratory will appear here. Explore our research highlights below.')}</p></div>`) + highlightsView(data) + `<section class="home-invitation"><p class="eyebrow">Be part of what comes next</p><h2>Bring your curiosity.</h2><a class="button" href="${page('join')}">See open positions</a></section>`,
    gallery: () => {
      const gallery = data.gallery || {albums: []};
      return pageHeading('Gallery', gallery.intro || 'Research, people and life in the laboratory.')
        + `<section class="gallery-albums">${(gallery.albums || []).map(album => `<article class="gallery-album"><div class="album-header"><p class="eyebrow">${escape(album.category || 'Album')} &middot; ${escape(album.date || '')}${album.location ? ` &middot; ${escape(album.location)}` : ''}</p><h2>${escape(album.title)}</h2><p>${escape(album.description)}</p>${link(album.url, album.linkLabel || 'Read more')}</div>${(album.items || []).length ? `<div class="gallery-grid">${album.items.map(item => `<figure><img src="${safeUrl(item.src)}" alt="${escape(item.alt || '')}" loading="lazy"><figcaption>${escape(item.caption || '')}${item.credit ? ` &middot; ${escape(item.credit)}` : ''}</figcaption></figure>`).join('')}</div>` : ''}</article>`).join('') || '<p class="empty-state">Albums will be added here.</p>'}</section>`
        + ((categories => categories.length > 1 ? `<section class="gallery-categories"><p class="eyebrow">Albums</p><ul class="tag-list">${categories.map(([name, count]) => `<li>${escape(name)} (${count})</li>`).join('')}</ul></section>` : '')((gallery.categories || []).map(name => [name, (gallery.albums || []).filter(album => album.category === name).length]).filter(([, count]) => count > 0)));
    },
    facilities: () => {
      const facilities = data.facilities || {items: []};
      return pageHeading('Facilities', 'Instruments, fabrication tools and shared infrastructure that support our research.')
        + `<section class="facilities-overview"><div class="section-intro"><div><p class="eyebrow">Capabilities</p><h2>How we work.</h2></div><div><p class="standfirst">${escape(facilities.intro)}</p>${(facilities.items || []).length ? '' : `<p>${escape(facilities.note)}</p>`}</div></div>`
        + ((facilities.items || []).length ? `<div class="project-grid">${facilities.items.map((item, index) => `<article class="project-card"><p class="eyebrow">${pad(index)} / ${escape(item.category || 'Equipment')}</p><h3>${escape(item.name)}</h3><p class="meta">${escape(item.ownership || '')}</p><p>${escape(item.description)}</p>${link(item.url, 'Specifications')}</article>`).join('')}</div>` : '')
        + `</section><section class="facilities-contact"><div class="section-intro"><div><p class="eyebrow">Access and collaboration</p><h2>Work with us.</h2></div><div><p class="standfirst">${escape(facilities.contact)}</p><p class="join-action">${emailLink(lab.email, 'Email an enquiry ↗', 'Facilities enquiry: MMBS Lab')}</p></div></div></section>`;
    },
    contact: () => pageHeading('Contact', 'A conversation can be the beginning of a new discovery. Connect with us about research, collaboration or joining the lab.') + `<section class="contact-feature"><div class="location-panel"><p class="eyebrow">Find us at</p><h2>IIT<br>Kharagpur.</h2><p class="address">${escape(lab.address)}</p><span class="location-mark" aria-hidden="true">↗</span></div><div class="contact-details"><p class="eyebrow">Start a conversation</p><h2>Let’s connect.</h2><p class="standfirst">${escape(lab.institution)}</p><div class="contact-email">${emailLink(lab.email) || '<p>Contact details will be added here.</p>'}</div>${lab.collaboration ? `<p>${escape(lab.collaboration)}</p>` : ''}<div class="links">${profileLinks(lab.links)}</div></div></section><section class="join-pointer"><div><p class="eyebrow">Positions and enquiries</p><h2>Looking to join the lab?</h2><p>Current openings, who we are looking for and how to apply are listed on one page.</p></div><a class="button" href="${page('join')}">See open positions</a></section>`,
    join: () => {
      const openings = data.openings || [];
      const lastCall = sortedNews.find(item => /^recruitment/i.test(item.category || ''));
      const subject = 'Interest in joining MMBS Lab';
      const steps = [
        ['Explore our research', `Read about the laboratory’s ${link(page('research') + '#projects', 'current projects')} and ${link(page('publications'), 'publications')} to see where your interests fit.`],
        ['Email Prof. Maity', `Send your CV and a brief statement of your research interests to ${emailLink(lab.email, lab.email, subject)}.`],
        ['Doctoral admission', `PhD admission follows IIT Kharagpur’s institutional application process. ${link(lab.admissionsUrl, 'IIT Kharagpur admissions ↗')}`]
      ];
      return pageHeading('Join us', 'Open positions, who we are looking for and how to apply.')
        + `<section id="openings" class="openings"><div class="section-intro"><div><p class="eyebrow">Current openings</p><h2>Open positions.</h2></div><div>${openings.length ? `<p class="standfirst">${openings.length} ${openings.length === 1 ? 'position is' : 'positions are'} currently open.</p>` : '<p class="standfirst">There are no advertised openings at the moment. Enquiries are welcome at any time from undergraduate, postgraduate, doctoral and postdoctoral researchers.</p>'}${lastCall ? `<p class="past-call">Most recent call: ${escape(lastCall.title)}, closed ${escape(dateLabel(lastCall.date))}. ${link(lastCall.url, 'Announcement ↗')}</p>` : ''}</div></div>${openings.length ? `<div class="opening-list">${openings.map(item => `<article class="opening"><p class="eyebrow">${escape(item.level || 'Position')}${item.deadline ? ` &middot; Apply by ${escape(dateLabel(item.deadline))}` : ''}</p><h3>${escape(item.title)}</h3><p>${escape(item.description || '')}</p>${link(item.url, item.linkLabel || 'Details and how to apply ↗')}</article>`).join('')}</div>` : ''}</section>`
        + `<section id="opportunities" class="opportunity-section"><div class="section-intro"><div><p class="eyebrow">A place for curious minds</p><h2>Who we are looking for.</h2></div><p class="standfirst">${escape(lab.joining)}</p></div><div class="opportunity-grid">${(data.opportunities || []).map(item => `<article><h3>${escape(item.title)}</h3><p>${escape(item.description)}</p></article>`).join('')}</div></section>`
        + `<section id="apply" class="apply-steps"><div class="section-intro"><div><p class="eyebrow">How to apply</p><h2>Three steps.</h2></div><div><ol class="step-list">${steps.map(([title, text]) => `<li><h3>${escape(title)}</h3><p>${text}</p></li>`).join('')}</ol>${emailLink(lab.email) ? `<a class="button" href="mailto:${escape(lab.email)}?subject=${escape(encodeURIComponent(subject))}">Email your CV</a>` : ''}</div></div></section>`;
    }
  };
  main.innerHTML = views[pageName]();
  if (pageName === 'publications') enablePublicationFilter();
}

// Progressive enhancement: every entry is in the markup; buttons only toggle visibility.
function enablePublicationFilter() {
  if (!main.querySelectorAll) return;
  const buttons = [...main.querySelectorAll('.publication-filter button')];
  buttons.forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    buttons.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    main.querySelectorAll('.publication-entry[data-type]').forEach(entry => { entry.hidden = filter !== 'all' && entry.dataset.type !== filter; });
    main.querySelectorAll('.publication-year').forEach(year => { year.hidden = !year.querySelector('.publication-entry[data-type]:not([hidden])'); });
  }));
}

// Enhancements never hide content in CSS; unavailable animation APIs are harmless.
function enhanceMotion() {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (preference.matches || !('IntersectionObserver' in window)) return;
  const active = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const target = entry.target;
      observer.unobserve(target);
      if (preference.matches || target.contains(document.activeElement) || target.closest(':target') || target.querySelector(':target') || !target.animate) continue;
      try {
        const animation = target.animate([
          { opacity: .15, transform: 'translateY(28px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ], { duration: 750, easing: 'cubic-bezier(.16,1,.3,1)' });
        active.add(animation);
        animation.onfinish = animation.oncancel = () => active.delete(animation);
      } catch { /* Content stays visible if the browser cannot animate. */ }
    }
  }, { threshold: .08 });
  main.querySelectorAll('.home-masthead, .page-masthead, .home-section-title, .home-introduction, .home-mission, .project-card, .home-publications, .home-invitation, .research-feature, .area-grid article, .person-card, .associate-grid article, .publication-year, .gallery-album, .opportunity-grid article').forEach(target => {
    if (target.matches('.home-masthead, .page-masthead') || target.getBoundingClientRect().top >= window.innerHeight) observer.observe(target);
  });
  const cancelMotion = () => { for (const animation of active) animation.cancel(); };
  preference.addEventListener('change', event => {
    if (event.matches) { observer.disconnect(); cancelMotion(); }
  });
  // Focus and fragment navigation take precedence over presentation.
  main.addEventListener('focusin', cancelMotion);
  window.addEventListener('hashchange', cancelMotion);
  window.addEventListener('beforeprint', cancelMotion);
}

fetch(`data/content.json?${V}`, { cache: 'no-store' })
  .then(response => { if (!response.ok) throw new Error('Content request failed'); return response.json(); })
  .then(render)
  .then(() => { try { enhanceMotion(); } catch { /* Optional enhancement. */ } })
  .catch(error => {
    main.innerHTML = '<h1>Content could not be loaded</h1><p>Please check that data/content.json contains valid JSON and reload the page. For local preview, serve this folder using the command in the README.</p>';
    console.error(error);
  });
