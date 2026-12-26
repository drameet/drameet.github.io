import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const dataPath = path.join(rootDir, 'data', 'cv.json');
const cv = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

const esc = (s = '') =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const hasRealUrl = (u) => Boolean(u && !u.includes('YOUR-USERNAME'));

function buildHtml(data) {
  const { profile, about, focusAreas, awards = [], editorial = [], projects, experience, education, publications, speaking, skills, memberships = [], bookChapter = '', updatedAt } = data;

  const academicLinks = [
    profile.orcidUrl ? `<a href="${esc(profile.orcidUrl)}" target="_blank" rel="noopener noreferrer">ORCID</a>` : '',
    profile.scholarUrl ? `<a href="${esc(profile.scholarUrl)}" target="_blank" rel="noopener noreferrer">Google Scholar</a>` : '',
    profile.pubmedUrl ? `<a href="${esc(profile.pubmedUrl)}" target="_blank" rel="noopener noreferrer">PubMed</a>` : '',
    profile.githubUsername && !profile.githubUsername.includes('YOUR-USERNAME')
      ? `<a href="https://github.com/${esc(profile.githubUsername)}" target="_blank" rel="noopener noreferrer">GitHub</a>`
      : '',
  ].filter(Boolean);

  const focusHtml = focusAreas
    .map(
      (item) => `
        <article class="card focus-card">
          <h3>${esc(item.title)}</h3>
          <p>${esc(item.detail)}</p>
        </article>`
    )
    .join('\n');

  const projectsHtml = projects
    .map((proj) => {
      const links = [
        proj.liveUrl ? `<a class="pill-link" href="${esc(proj.liveUrl)}" target="_blank" rel="noopener noreferrer">Live App</a>` : '',
        proj.repoUrl ? `<a class="pill-link ghost" href="${esc(proj.repoUrl)}" target="_blank" rel="noopener noreferrer">Source</a>` : '',
      ]
        .filter(Boolean)
        .join('');
      return `
        <article class="card project-card">
          <div class="project-top">
            <span class="tag">${esc(proj.category)}</span>
          </div>
          <h3>${esc(proj.name)}</h3>
          <p>${esc(proj.description)}</p>
          ${links ? `<div class="link-row">${links}</div>` : ''}
        </article>`;
    })
    .join('\n');

  const experienceHtml = experience
    .map(
      (exp) => `
        <div class="timeline-item">
          <div class="timeline-period">${esc(exp.period)}</div>
          <div class="timeline-body">
            <h3>${esc(exp.role)}</h3>
            <p class="org">${esc(exp.organization)}</p>
            <ul>
              ${exp.highlights.map((h) => `<li>${esc(h)}</li>`).join('\n')}
            </ul>
          </div>
        </div>`
    )
    .join('\n');

  const educationHtml = education
    .map(
      (edu) => `
        <div class="edu-row">
          <div class="edu-year">${esc(edu.year)}</div>
          <div class="edu-body">
            <strong>${esc(edu.degree)}</strong>
            <span>${esc(edu.institution)}${edu.detail ? ` &middot; ${esc(edu.detail)}` : ''}</span>
          </div>
        </div>`
    )
    .join('\n');

  const publicationsHtml = publications
    .map((pub, idx) => {
      const meta = [
        pub.pmid
          ? `<a href="https://pubmed.ncbi.nlm.nih.gov/${esc(pub.pmid)}/" target="_blank" rel="noopener noreferrer">PMID: ${esc(pub.pmid)}</a>`
          : '',
        pub.doi
          ? `<a href="https://doi.org/${esc(pub.doi)}" target="_blank" rel="noopener noreferrer">DOI: ${esc(pub.doi)}</a>`
          : '',
        pub.openAccessUrl
          ? `<a class="oa-badge" href="${esc(pub.openAccessUrl)}" target="_blank" rel="noopener noreferrer">Open Access</a>`
          : '',
      ]
        .filter(Boolean)
        .join(' ');
      return `
        <li class="pub-item">
          <span class="pub-num">${idx + 1}.</span>
          <div class="pub-body">
            <p>${esc(pub.citation)}</p>
            ${meta ? `<div class="pub-meta">${meta}</div>` : ''}
          </div>
        </li>`;
    })
    .join('\n');

  const speakingHtml = speaking
    .map(
      (s) => `
        <div class="speak-row">
          <div class="speak-year">${esc(s.year)}</div>
          <div class="speak-body">
            <strong>${esc(s.title)}</strong>
            <span>${esc(s.event)}${s.location ? ` &middot; ${esc(s.location)}` : ''}</span>
          </div>
        </div>`
    )
    .join('\n');

  const awardsHtml = awards
    .map(
      (a) => `
        <div class="edu-row">
          <div class="edu-year">${esc(a.year)}</div>
          <div class="edu-body">
            <strong>${esc(a.title)}</strong>
            <span>${esc(a.detail)}</span>
          </div>
        </div>`
    )
    .join('\n');

  const editorialHtml = editorial.map((e) => `<li>${esc(e)}</li>`).join('\n');
  const membershipsHtml = memberships.map((m) => `<li>${esc(m)}</li>`).join('\n');

  const skillsHtml = skills.map((sk) => `<span class="skill-chip">${esc(sk)}</span>`).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="theme-color" content="#061428" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <title>${esc(profile.name)} | Curriculum Vitae — ${esc(profile.brand)}</title>
  <meta name="description" content="Official online Curriculum Vitae of ${esc(profile.name)}, ${esc(profile.role)} | ${esc(profile.brand)}." />
  <style>
    :root {
      --navy: #061428;
      --navy-soft: #0f2544;
      --accent: #0891b2;
      --accent-soft: #e0f2fe;
      --bg: #f8fafc;
      --surface: #ffffff;
      --ink: #0f172a;
      --muted: #475569;
      --line: #e2e8f0;
      --radius: 12px;
      --max: 980px;
    }

    *, *::before, *::after { box-sizing: border-box; }

    html {
      scroll-behavior: smooth;
      -webkit-text-size-adjust: 100%;
    }

    body {
      margin: 0;
      min-height: 100dvh;
      overflow-x: hidden;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      color: var(--ink);
      background: var(--bg);
      line-height: 1.6;
    }

    a { color: var(--accent); text-decoration: none; }
    a:hover { text-decoration: underline; }

    /* Top Sticky Contact Strip */
    .topbar {
      position: sticky;
      top: 0;
      z-index: 40;
      background: rgba(6, 20, 40, 0.96);
      backdrop-filter: blur(8px);
      color: #e2e8f0;
      padding: calc(0.55rem + env(safe-area-inset-top)) 1rem 0.55rem;
      border-bottom: 1px solid rgba(148, 163, 184, 0.2);
    }

    .topbar-inner {
      max-width: var(--max);
      margin: 0 auto;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem 1rem;
    }

    .contact-strip {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.4rem 0.75rem;
      font-size: 0.75rem;
    }

    .contact-strip a {
      color: #e2e8f0;
      white-space: nowrap;
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
    }

    .contact-strip a:hover { color: #67e8f9; text-decoration: none; }

    .brand-pill {
      display: inline-flex;
      align-items: center;
      padding: 0.18rem 0.65rem;
      border-radius: 999px;
      border: 1px solid rgba(103, 232, 249, 0.45);
      background: rgba(6, 182, 212, 0.16);
      color: #a5f3fc;
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      white-space: nowrap;
    }

    .nav-links {
      display: flex;
      align-items: center;
      gap: 0.9rem;
      font-size: 0.8rem;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .nav-links::-webkit-scrollbar { display: none; }
    .nav-links a { color: #cbd5e1; white-space: nowrap; }
    .nav-links a:hover { color: #ffffff; text-decoration: none; }

    /* Hero */
    .hero {
      background: linear-gradient(155deg, var(--navy) 0%, var(--navy-soft) 100%);
      color: #ffffff;
      padding: 3rem 1rem 2.75rem;
      border-bottom: 3px solid var(--accent);
    }

    .hero-inner {
      max-width: var(--max);
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 2rem;
    }

    .hero-copy { flex: 1 1 auto; min-width: 0; }

    .hero-photo {
      flex: 0 0 auto;
      width: 168px;
      height: 168px;
      border-radius: 50%;
      object-fit: cover;
      object-position: center top;
      background: #ffffff;
      border: 3px solid rgba(103, 232, 249, 0.7);
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35);
    }

    .metrics-strip {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem 1.25rem;
      margin-top: 1.1rem;
      font-size: 0.84rem;
      color: #cbd5e1;
      font-variant-numeric: tabular-nums;
    }
    .metrics-strip strong { color: #ffffff; font-weight: 700; }

    .eyebrow {
      margin: 0 0 0.5rem;
      font-size: 0.78rem;
      font-weight: 600;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #67e8f9;
    }

    .hero h1 {
      margin: 0;
      font-family: Georgia, "Times New Roman", serif;
      font-size: clamp(1.9rem, 4.5vw, 2.85rem);
      line-height: 1.15;
      letter-spacing: -0.01em;
    }

    .hero-role {
      margin: 0.5rem 0 1rem;
      font-size: clamp(1rem, 2.2vw, 1.2rem);
      color: #cbd5e1;
      font-weight: 500;
    }

    .hero-tagline {
      margin: 0;
      max-width: 68ch;
      color: #e2e8f0;
      font-size: 0.98rem;
    }

    .hero-actions {
      margin-top: 1.5rem;
      display: flex;
      flex-wrap: wrap;
      gap: 0.7rem;
      align-items: center;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 44px;
      padding: 0.6rem 1.15rem;
      border-radius: 8px;
      font-size: 0.88rem;
      font-weight: 600;
      cursor: pointer;
      border: 1px solid transparent;
      transition: background 0.15s ease, opacity 0.15s ease;
    }

    .btn-primary {
      background: #06b6d4;
      color: #061428;
    }
    .btn-primary:hover { background: #22d3ee; text-decoration: none; }

    .btn-outline {
      background: transparent;
      color: #ffffff;
      border-color: rgba(226, 232, 240, 0.35);
    }
    .btn-outline:hover { background: rgba(255, 255, 255, 0.08); text-decoration: none; }

    .academic-links {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem 1rem;
      margin-top: 1.25rem;
      font-size: 0.82rem;
    }
    .academic-links a { color: #a5f3fc; }

    /* Main Content */
    main {
      max-width: var(--max);
      margin: 0 auto;
      padding: 2rem 1rem calc(3rem + env(safe-area-inset-bottom));
    }

    section {
      margin-bottom: 2.6rem;
      scroll-margin-top: 5.5rem;
    }

    .section-title {
      margin: 0 0 1rem;
      padding-bottom: 0.45rem;
      border-bottom: 1.5px solid var(--line);
      font-family: Georgia, "Times New Roman", serif;
      font-size: 1.35rem;
      color: var(--navy);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
    }

    .about-text p {
      margin: 0 0 0.85rem;
      color: var(--muted);
      max-width: 78ch;
    }

    .grid-2 {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.9rem;
    }

    .grid-3 {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.9rem;
    }

    .card {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 1.05rem 1.15rem;
    }

    .card h3 {
      margin: 0 0 0.35rem;
      font-size: 1rem;
      color: var(--navy);
    }

    .card p {
      margin: 0;
      font-size: 0.9rem;
      color: var(--muted);
    }

    .tag {
      display: inline-block;
      margin-bottom: 0.45rem;
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--accent);
      background: var(--accent-soft);
      padding: 0.16rem 0.5rem;
      border-radius: 999px;
    }

    .link-row {
      margin-top: 0.8rem;
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;
    }

    .pill-link {
      font-size: 0.78rem;
      font-weight: 600;
      padding: 0.28rem 0.65rem;
      border-radius: 6px;
      background: var(--navy);
      color: #ffffff;
    }
    .pill-link.ghost {
      background: #ffffff;
      color: var(--navy);
      border: 1px solid var(--line);
    }
    .pill-link:hover { opacity: 0.9; text-decoration: none; }

    /* Timeline & Rows */
    .timeline-item, .edu-row, .speak-row {
      display: grid;
      grid-template-columns: 150px minmax(0, 1fr);
      gap: 0.5rem 1.25rem;
      padding: 0.85rem 0;
      border-bottom: 1px solid var(--line);
    }
    .timeline-item:last-child, .edu-row:last-child, .speak-row:last-child { border-bottom: none; }

    .timeline-period, .edu-year, .speak-year {
      font-size: 0.84rem;
      font-weight: 600;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }

    .timeline-body h3 { margin: 0; font-size: 1rem; color: var(--navy); }
    .timeline-body .org { margin: 0.1rem 0 0.45rem; font-size: 0.9rem; font-weight: 500; color: var(--accent); }
    .timeline-body ul { margin: 0; padding-left: 1.15rem; font-size: 0.9rem; color: var(--muted); }
    .timeline-body li { margin-bottom: 0.25rem; }

    .edu-body, .speak-body { display: flex; flex-direction: column; gap: 0.1rem; }
    .edu-body strong, .speak-body strong { font-size: 0.96rem; color: var(--navy); }
    .edu-body span, .speak-body span { font-size: 0.88rem; color: var(--muted); }

    /* Publications */
    .pub-list { list-style: none; margin: 0; padding: 0; }
    .pub-item {
      display: flex;
      gap: 0.65rem;
      padding: 0.7rem 0;
      border-bottom: 1px solid var(--line);
      font-size: 0.9rem;
    }
    .pub-item:last-child { border-bottom: none; }
    .pub-num { font-weight: 700; color: var(--accent); min-width: 1.5rem; font-variant-numeric: tabular-nums; }
    .pub-body p { margin: 0; color: var(--ink); }
    .pub-meta { margin-top: 0.3rem; display: flex; flex-wrap: wrap; gap: 0.6rem; font-size: 0.78rem; }
    .oa-badge {
      background: #dcfce7;
      color: #166534;
      padding: 0.1rem 0.45rem;
      border-radius: 4px;
      font-weight: 600;
    }

    /* Skills */
    .skill-wrap { display: flex; flex-wrap: wrap; gap: 0.5rem; }
    .skill-chip {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: 999px;
      padding: 0.32rem 0.8rem;
      font-size: 0.84rem;
      color: var(--ink);
    }

    /* Footer */
    footer {
      border-top: 1px solid var(--line);
      background: var(--surface);
      padding: 1.5rem 1rem calc(1.5rem + env(safe-area-inset-bottom));
      font-size: 0.82rem;
      color: var(--muted);
    }
    .footer-inner {
      max-width: var(--max);
      margin: 0 auto;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 0.75rem;
    }

    /* Responsive */
    @media (max-width: 760px) {
      .hero-inner { flex-direction: column-reverse; align-items: flex-start; gap: 1.25rem; }
      .hero-photo { width: 112px; height: 112px; }
      .grid-3 { grid-template-columns: 1fr; }
      .grid-2 { grid-template-columns: 1fr; }
      .timeline-item, .edu-row, .speak-row { grid-template-columns: 1fr; gap: 0.2rem; }
      .hero { padding: 2.2rem 1rem 2rem; }
    }

    /* Executive Print-to-PDF CV Stylesheet */
    @media print {
      @page { size: A4; margin: 14mm 14mm 16mm; }
      body { background: #ffffff; color: #000000; font-size: 10pt; line-height: 1.42; }
      .topbar, .hero-actions, .nav-links { display: none !important; }
      .hero {
        background: #ffffff !important;
        color: #061428 !important;
        padding: 0 0 10pt !important;
        border-bottom: 2px solid #061428 !important;
      }
      .hero-photo { width: 78pt; height: 78pt; box-shadow: none !important; border: 1.5pt solid #061428 !important; }
      .metrics-strip, .metrics-strip strong { color: #0f172a !important; }
      .eyebrow, .hero-role, .hero-tagline { color: #1e293b !important; }
      .academic-links a { color: #0891b2 !important; }
      main { padding: 12pt 0 0 !important; }
      section { margin-bottom: 14pt !important; break-inside: avoid; }
      .card { border: 1px solid #cbd5e1; padding: 8pt 10pt; break-inside: avoid; }
      .grid-2 { grid-template-columns: 1fr 1fr !important; }
      .grid-3 { grid-template-columns: 1fr 1fr 1fr !important; }
      .timeline-item, .edu-row, .speak-row { grid-template-columns: 110pt 1fr !important; padding: 5pt 0; }
      footer { border-top: 1px solid #cbd5e1; padding: 8pt 0 0 !important; background: #fff !important; }
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="contact-strip">
        <a href="${esc(profile.linkedinUrl)}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <rect width="24" height="24" rx="4" fill="#0A66C2" />
            <path fill="#fff" d="M6.94 9.5H4.3V19h2.64V9.5zM5.62 5.1a1.53 1.53 0 1 0 0 3.06 1.53 1.53 0 0 0 0-3.06zM19.7 13.6c0-2.6-1.39-4.32-3.73-4.32-1.27 0-2.13.62-2.5 1.27V9.5h-2.53V19h2.64v-5.02c0-1.3.25-2.55 1.86-2.55 1.58 0 1.6 1.48 1.6 2.63V19h2.66v-5.4z" />
          </svg>
        </a>
        <a href="mailto:${esc(profile.email)}">${esc(profile.email)}</a>
        <a href="tel:${esc(profile.phoneHref)}">${esc(profile.phone)}</a>
        <span class="brand-pill">${esc(profile.brand)}</span>
      </div>
      <nav class="nav-links" aria-label="CV sections">
        <a href="#awards">Awards</a>
        <a href="#projects">Work</a>
        <a href="#experience">Career</a>
        <a href="#publications">Papers</a>
        <a href="#speaking">Talks</a>
        <a href="#education">Education</a>
      </nav>
    </div>
  </header>

  <section class="hero">
    <div class="hero-inner">
      <div class="hero-copy">
        <p class="eyebrow">Curriculum Vitae &middot; ${esc(profile.brand)}</p>
        <h1>${esc(profile.name)}</h1>
        <p class="hero-role">${esc(profile.role)}</p>
        <p class="hero-tagline">${esc(profile.tagline)}</p>
        ${profile.metrics ? `<div class="metrics-strip">
          <span><strong>${esc(profile.metrics.citations)}</strong> Citations</span>
          <span><strong>h-index ${esc(profile.metrics.hIndex)}</strong></span>
          <span><strong>i10-index ${esc(profile.metrics.i10Index)}</strong></span>
          <span><strong>${esc(profile.metrics.publications)}</strong> Publications</span>
        </div>` : ''}
        <div class="hero-actions">
          <button class="btn btn-primary" type="button" onclick="window.print()">Download PDF / Print CV</button>
          <a class="btn btn-outline" href="mailto:${esc(profile.email)}">Email Me</a>
          <a class="btn btn-outline" href="${esc(profile.whatsappUrl)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
        </div>
        ${academicLinks.length ? `<div class="academic-links">${academicLinks.join(' &middot; ')}</div>` : ''}
      </div>
      ${profile.photo ? `<img class="hero-photo" src="${esc(profile.photo)}" alt="${esc(profile.name)}" width="168" height="168" />` : ''}
    </div>
  </section>

  <main>
    <section id="about" class="about-text">
      <h2 class="section-title">Profile</h2>
      ${about.map((p) => `<p>${esc(p)}</p>`).join('\n')}
    </section>

    <section id="focus">
      <h2 class="section-title">Core Focus Areas</h2>
      <div class="grid-2">
        ${focusHtml}
      </div>
    </section>

    ${awards.length ? `<section id="awards">
      <h2 class="section-title">Awards, Grants &amp; Recognitions</h2>
      <div class="card">
        ${awardsHtml}
      </div>
    </section>` : ''}

    <section id="projects">
      <h2 class="section-title">Selected Digital Tools &amp; Open Projects</h2>
      <div class="grid-3">
        ${projectsHtml}
      </div>
    </section>

    <section id="experience">
      <h2 class="section-title">Academic &amp; Leadership Experience</h2>
      <div class="card">
        ${experienceHtml}
      </div>
    </section>

    <section id="publications">
      <h2 class="section-title">Selected Peer-Reviewed Publications (Verified PubMed / DOI)</h2>
      <div class="card">
        <ol class="pub-list">
          ${publicationsHtml}
        </ol>
        ${bookChapter ? `<p style="margin:0.9rem 0 0;padding-top:0.7rem;border-top:1px solid var(--line);font-size:0.88rem;color:var(--muted);"><strong>Textbook Chapter:</strong> ${esc(bookChapter)}</p>` : ''}
      </div>
    </section>

    ${editorial.length ? `<section id="editorial">
      <h2 class="section-title">Editorial Boards &amp; Peer Review</h2>
      <div class="card">
        <ul style="margin:0;padding-left:1.2rem;font-size:0.9rem;color:var(--muted);">
          ${editorialHtml}
        </ul>
      </div>
    </section>` : ''}

    <section id="speaking">
      <h2 class="section-title">Invited Lectures &amp; Speaking</h2>
      <div class="card">
        ${speakingHtml}
      </div>
    </section>

    <section id="education">
      <h2 class="section-title">Education</h2>
      <div class="card">
        ${educationHtml}
      </div>
    </section>

    <section id="skills">
      <h2 class="section-title">Domains &amp; Technical Capabilities</h2>
      <div class="skill-wrap">
        ${skillsHtml}
      </div>
    </section>

    ${memberships.length ? `<section id="memberships">
      <h2 class="section-title">Licensure &amp; Memberships</h2>
      <div class="card">
        <ul style="margin:0;padding-left:1.2rem;font-size:0.9rem;color:var(--muted);">
          ${membershipsHtml}
        </ul>
      </div>
    </section>` : ''}
  </main>

  <footer>
    <div class="footer-inner">
      <span>&copy; ${esc(updatedAt.slice(0, 4))} ${esc(profile.name)} &middot; ${esc(profile.brand)}</span>
      <span>
        <a href="mailto:${esc(profile.email)}">${esc(profile.email)}</a> &middot;
        <a href="${esc(profile.whatsappUrl)}" target="_blank" rel="noopener noreferrer">${esc(profile.phone)}</a> &middot;
        <a href="${esc(profile.linkedinUrl)}" target="_blank" rel="noopener noreferrer">LinkedIn</a> &middot;
        Updated ${esc(updatedAt)}
      </span>
    </div>
  </footer>
</body>
</html>
`;
}

function buildReadme(data) {
  const { profile, about, awards = [], focusAreas, projects, skills, updatedAt } = data;
  const cvLink = hasRealUrl(profile.cvUrl)
    ? `[**View Full Online CV & Download PDF →**](${profile.cvUrl})`
    : `**Full Online CV:** \`${profile.cvUrl}\` *(update \`profile.cvUrl\` in \`data/cv.json\` once deployed)*`;

  const socialBadges = [
    `[LinkedIn](${profile.linkedinUrl})`,
    `[Email](mailto:${profile.email})`,
    `[WhatsApp](${profile.whatsappUrl})`,
    profile.orcidUrl ? `[ORCID](${profile.orcidUrl})` : '',
    profile.scholarUrl ? `[Google Scholar](${profile.scholarUrl})` : '',
    profile.pubmedUrl ? `[PubMed](${profile.pubmedUrl})` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const projectRows = projects
    .map((p) => {
      const links = [
        p.liveUrl ? `[Live App](${p.liveUrl})` : '',
        p.repoUrl ? `[Repo](${p.repoUrl})` : '',
      ]
        .filter(Boolean)
        .join(' · ');
      return `| **${p.name}** | ${p.category} | ${p.description} | ${links || '—'} |`;
    })
    .join('\n');

  const focusBullets = focusAreas.map((f) => `- **${f.title}:** ${f.detail}`).join('\n');
  const topAwards = awards.slice(0, 4).map((a) => `- **${a.year} — ${a.title}** (${a.detail})`).join('\n');

  return `<!-- Auto-generated from data/cv.json — do not edit manually; run: node scripts/build.mjs -->

${profile.photoUrl ? `<p align="center">\n  <img src="${profile.photoUrl}" alt="${profile.name}" width="132" style="border-radius:50%;" />\n</p>\n` : ''}
<h1 align="center">${profile.name}</h1>
<p align="center"><strong>${profile.role}</strong> · <code>${profile.brand}</code></p>
${profile.metrics ? `<p align="center"><sub><strong>${profile.metrics.citations}</strong> Citations · <strong>h-index ${profile.metrics.hIndex}</strong> · <strong>i10-index ${profile.metrics.i10Index}</strong> · <strong>${profile.metrics.publications}</strong> Publications</sub></p>\n` : ''}<p align="center">${cvLink}</p>
<p align="center">${socialBadges}</p>

---

## About

${about[0]}

${about[1] ?? ''}

## Focus Areas

${focusBullets}

${topAwards ? `## Recent Highlights & Awards\n\n${topAwards}\n` : ''}
## Selected Tools & Projects

| Project | Category | Summary | Links |
| :--- | :--- | :--- | :--- |
${projectRows}

## Capabilities

${skills.map((s) => `\`${s}\``).join(' · ')}

---

<p align="center">
  <sub>${profile.email} · ${profile.phone} · Updated ${updatedAt}</sub>
</p>
`;
}

fs.writeFileSync(path.join(rootDir, 'index.html'), buildHtml(cv), 'utf8');
fs.writeFileSync(path.join(rootDir, 'PROFILE_README.md'), buildReadme(cv), 'utf8');
console.log('Generated index.html and PROFILE_README.md from data/cv.json');
