// ==========================================================================
// FEATURES — V13
// Theme toggle · interactive terminal · image lightbox triggers
// Loaded with `defer` on every page. Each feature checks its own markup.
// ==========================================================================

(() => {
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  // ------------------------------------------------------------------------
  // THEME TOGGLE (the initial theme is set by an inline script in <head>)
  // ------------------------------------------------------------------------
  const toggle = $('#theme-toggle');
  const label = () => {
    if (!toggle) return;
    const dark = root.dataset.theme === 'dark';
    toggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    toggle.setAttribute('aria-pressed', String(dark));
  };
  window.setTheme = (theme) => {
    root.classList.add('theme-anim');
    root.dataset.theme = theme;
    try { localStorage.setItem('bs-theme', theme); } catch (e) { /* storage blocked */ }
    label();
    setTimeout(() => root.classList.remove('theme-anim'), 500);
  };
  label();
  if (toggle) toggle.addEventListener('click', () => window.setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

  // ------------------------------------------------------------------------
  // LIGHTBOX TRIGGERS — any element with data-lightbox-src
  // (open/close behaviour lives in script.js; this only opens it)
  // ------------------------------------------------------------------------
  const lightbox = $('#lightbox');
  if (lightbox) {
    const img = $('img', lightbox);
    $$('[data-lightbox-src]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        img.src = el.dataset.lightboxSrc;
        img.alt = el.dataset.lightboxAlt || '';
        lightbox.classList.add('active');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        $('.lightbox-close', lightbox)?.focus();
      });
    });
  }

  // ------------------------------------------------------------------------
  // SOLUTIONS FILTER
  // ------------------------------------------------------------------------
  const solFilters = $$('.sol-filter');
  const solCards = $$('.sol-card');
  if (solFilters.length && solCards.length) {
    window.filterSolutions = (cat) => {
      solFilters.forEach((b) => {
        const on = b.dataset.filter === cat;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      let n = 0;
      solCards.forEach((c) => {
        const show = cat === 'all' || c.dataset.cat === cat;
        c.classList.toggle('is-hidden', !show);
        c.classList.remove('is-entering');
        if (show) {
          c.style.setProperty('--n', n++);
          void c.offsetWidth; // restart the entrance animation
          c.classList.add('is-entering');
        }
      });
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    };
    solFilters.forEach((b) => b.addEventListener('click', () => window.filterSolutions(b.dataset.filter)));
  }

  // ------------------------------------------------------------------------
  // INTERACTIVE TERMINAL
  // ------------------------------------------------------------------------
  const form = $('#shell-form');
  const input = $('#shell-input');
  const out = $('#shell-out');
  const body = $('#shell-body');
  if (!form || !input || !out) return;

  const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const link = (href, text, ext = true) =>
    `<a href="${href}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(text)}</a>`;
  const print = (html, cls = '') => {
    const d = document.createElement('div');
    if (cls) d.className = cls;
    d.innerHTML = html;
    out.appendChild(d);
    body.scrollTop = body.scrollHeight;
  };
  const goTo = (sel) => {
    if (window.portfolioScrollTo && document.querySelector(sel)) window.portfolioScrollTo(sel);
    else location.href = '/' + sel;
  };

  const PROJECTS = [
    ['uniconv', 'UniConv', 'Browser-based file conversion SaaS', '/work/uniconv'],
    ['nodue', 'No-Due Portal', 'Clearance + payments for colleges · 5,000+ users', '/work/nodue'],
    ['acadops', 'AcadOps', 'Governance-first academic operations platform', '/work/acadops'],
    ['placepro', 'MITM PlacePro', 'Campus placement management system', 'https://mitm-placepro.vercel.app/'],
    ['mrf', 'MRF', 'Maharaja Research Foundation portal · 800 users', 'https://www.mitmresearch.in/'],
    ['petcommunity', 'PetCommunity', 'Community platform for pet owners', 'https://petcommunity-puce.vercel.app/'],
    ['vovascore', 'VovaScore', 'Online MCQ examination system (with Vovalyx)', 'https://vovascore.vercel.app/'],
    ['proctoriq', 'ProctorIQ', 'Online exam proctoring & anti-cheating', 'https://online-exam-monitoring-system.vercel.app/'],
    ['inklly', 'Inklly', 'Print shop automation & self-service SaaS', 'https://inklly.vercel.app/'],
    ['liltwise', 'Liltwise', 'AI co-presenter: website + desktop app', 'https://github.com/Bhavish-S/Liltwise'],
    ['rainfall', 'India Rainfall', 'Daily rainfall for India, 1901–2025 (with Vovalyx)', 'https://india-rainfall.india-rainfall-web.workers.dev/'],
    ['devalaya', 'DevalayaKarnataka', 'Temple directory of Karnataka (with Vovalyx)', 'https://devalaya.co.in/'],
    ['ems', 'Exam Management System', 'Offline-first exam platform, RSA-signed results (MIT Mysore)', '/#projects'],
    ['nirf', 'NIRF Data Portal', 'NIRF ranking data collection and analytics (MIT Mysore)', '/#projects'],
    ['obe', 'OBE CO-PO Attainment', 'Outcome-based education attainment system (MIT Mysore CSE)', '/#projects'],
    ['claimai', 'Claim AI', 'AI fact-checking pipeline (LangGraph)', 'https://github.com/Bhavish-S/Claim_Ai'],
    ['floraguard', 'FloraGuard AI', 'Offline plant-disease diagnosis (Gemini)', 'https://github.com/Bhavish-S/LeafCure'],
    ['budget', 'Budget Allocator', 'Knapsack-DP investment allocation', 'https://github.com/Bhavish-S/budget-allocator'],
  ];

  const COMMANDS = {
    help: () => print([
      '<span class="ok">Available commands</span>',
      '  whoami          who is Bhavish?',
      '  ls projects     list shipped products',
      '  open &lt;name&gt;     open a project (e.g. open nodue)',
      '  cat founders    the Vovalyx founding team',
      '  ls solutions    software types we have built',
      '  clients         who we build for',
      '  skills          technical skills',
      '  certs           certifications',
      '  lab             security tools I built',
      '  contact         get in touch',
      '  resume          download the resume',
      '  theme           toggle dark / light',
      '  goto &lt;section&gt;  jump to about | founder | projects | contact …',
      '  clear           clear the screen',
    ].join('\n')),
    whoami: () => print(
      'Bhavish S — Google-certified cybersecurity student (B.E. CSE, MIT Mysore, 2024–28)\n' +
      'Co-founder · CFO, CRO &amp; Security Lead @ ' + link('https://www.vovalyx.in/', 'Vovalyx') + '\n' +
      'Builds SIEM dashboards, pentest tooling and secure, role-aware platforms.'),
    'ls projects': () => print(PROJECTS.map(([k, n, d]) => `<span class="cmd">${k.padEnd(14)}</span>${esc(n)} — ${esc(d)}`).join('\n') +
      '\n<span class="muted">tip: open nodue</span>'),
    'cat founders': () => print([
      'Vovalyx — six co-founders, everyone codes:',
      '  01  Yashas N           CEO &amp; Software Developer',
      '  02  Vishesh G Devanur  COO &amp; Software Developer',
      '  03  Bhavish S          CFO, CRO &amp; Security Lead   <span class="ok">&lt;- you are here</span>',
      '  04  Vinod Patel        CPO &amp; QA Lead',
      '  05  Varshith V         CTO &amp; Full Stack Developer',
      '  06  Yashavanth BN      CISO &amp; QA Engineer',
      'Full story: ' + link('/vovalyx', '/vovalyx', false),
    ].join('\n')),
    'ls solutions': () => print([
      '<span class="ok">operations</span>   hotel management · business ERP · billing &amp; POS · inventory',
      '<span class="ok">people</span>       CRM · HRMS &amp; payroll · hospital &amp; clinic · school management',
      '<span class="ok">commerce</span>     e-commerce · restaurant &amp; café · booking · real estate',
      '<span class="ok">apps</span>         accounting &amp; GST · mobile apps · logistics &amp; fleet · IoT',
      '16 types delivered with Vovalyx. <span class="muted">goto solutions</span>',
    ].join('\n')),
    clients: () => print(
      '<span class="ok">[client]</span> Maharaja Institute of Technology Mysore\n' +
      '         No-Due Portal · AcadOps · College ERP · Hall Ticket Generator\n' +
      '         Exam Management System · NIRF Data Portal · OBE CO-PO Attainment\n' +
      '         MITM PlacePro · MRF (Maharaja Research Foundation)\n' +
      '         "…processes have become more efficient, transparent, and user-friendly." — Principal\n' +
      '<span class="err">[client]</span> ██████████  <span class="muted">confidential (NDA)</span>\n' +
      '<span class="err">[client]</span> ███████     <span class="muted">confidential (NDA)</span>'),
    skills: () => print(
      'security   SIEM · log correlation · pentesting · vuln assessment · incident response · Nmap · Linux\n' +
      'languages  Python · Go · TypeScript · JavaScript\n' +
      'stack      React · Next.js · NestJS · Express · PostgreSQL · Supabase · Vercel\n' +
      'ai         LangGraph · OpenAI · Gemini · Tavily'),
    certs: () => print('Google Cybersecurity Professional Certificate (Feb 2026) — ' +
      link('https://coursera.org/verify/professional-cert/I4I0BFTGQ6G2', 'verify') + '\n+ 8 course certificates. <span class="muted">goto certifications</span>'),
    lab: () => print('siem-dashboard  · pentest-toolkit · monitor_situation (NOC) · route_resilience (ISRO BAH 2026)\n<span class="muted">goto security-lab</span>'),
    contact: () => print('email   ' + link('mailto:bhavish@vovalyx.in', 'bhavish@vovalyx.in', false) + '\n' +
      'github  ' + link('https://github.com/Bhavish-S', 'github.com/Bhavish-S') + '\n' +
      'linkedin ' + link('https://www.linkedin.com/in/bhavish-s-/', 'linkedin.com/in/bhavish-s-')),
    resume: () => { print('Opening resume…', 'ok'); window.open('assets/Bhavish_S_Resume.pdf', '_blank', 'noopener'); },
    theme: () => { window.setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'); print(`theme set to ${root.dataset.theme}`, 'ok'); },
    clear: () => { out.innerHTML = ''; },
    ls: () => print('about  skills  experience  founder  studio  clients  solutions  projects  security-lab  certifications  journey  contact'),
    pwd: () => print('/home/guest/bhavish'),
    date: () => print(new Date().toString()),
    echo: (arg) => print(esc(arg || '')),
    sudo: (arg) => {
      if (/hire/.test(arg)) {
        print('[sudo] password for guest: ********', 'muted');
        setTimeout(() => print('Access granted. Excellent decision.\nOpening a new email to bhavish@vovalyx.in …', 'ok'), 500);
        setTimeout(() => { location.href = 'mailto:bhavish@vovalyx.in?subject=Let%27s%20work%20together'; }, 1300);
      } else print('guest is not in the sudoers file. This incident will be reported. 👀', 'err');
    },
    'rm': () => print('Nice try. Permission denied.', 'err'),
    exit: () => print('There is no escape. Try <span class="cmd">contact</span> instead.', 'muted'),
    open: (arg) => {
      const p = PROJECTS.find(([k, n]) => k === arg || n.toLowerCase() === arg);
      if (!p) return print(`open: no such project "${esc(arg)}". Try ls projects`, 'err');
      print(`Opening ${esc(p[1])}…`, 'ok');
      if (p[3].startsWith('/')) location.href = p[3]; else window.open(p[3], '_blank', 'noopener');
    },
    goto: (arg) => {
      const id = '#' + (arg || '').replace(/^#/, '');
      if (arg && (document.querySelector(id) || !document.getElementById('hero'))) { print(`→ ${esc(id)}`, 'ok'); goTo(id); }
      else print(`goto: unknown section "${esc(arg || '')}". Try ls`, 'err');
    },
  };
  COMMANDS.cd = COMMANDS.goto;
  COMMANDS.cat = (arg) => (arg === 'founders' ? COMMANDS['cat founders']() : print(`cat: ${esc(arg || '')}: No such file. Try cat founders`, 'err'));

  const history = [];
  let hIdx = 0;

  function run(raw) {
    const line = raw.trim();
    print(`<span class="shell-prompt">guest@bhavish:~$</span> ${esc(line)}`);
    if (!line) return;
    history.push(line);
    hIdx = history.length;
    const lower = line.toLowerCase().replace(/\s+/g, ' ');
    if (COMMANDS[lower]) return COMMANDS[lower]();
    const [cmd, ...rest] = lower.split(' ');
    if (COMMANDS[cmd]) return COMMANDS[cmd](rest.join(' '));
    print(`command not found: ${esc(cmd)}. Type <span class="cmd">help</span>`, 'err');
  }

  print('<span class="ok">bhavish-os v13.0</span> <span class="muted">— secure shell to the portfolio</span>');
  print('Type <span class="cmd">help</span> to see commands, or try <span class="cmd">whoami</span>.', 'muted');

  form.addEventListener('submit', (e) => { e.preventDefault(); run(input.value); input.value = ''; });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && history.length) { e.preventDefault(); hIdx = Math.max(0, hIdx - 1); input.value = history[hIdx]; }
    else if (e.key === 'ArrowDown' && history.length) { e.preventDefault(); hIdx = Math.min(history.length, hIdx + 1); input.value = history[hIdx] || ''; }
    else if (e.key === 'Tab') {
      e.preventDefault();
      const names = Object.keys(COMMANDS);
      const hit = names.find((n) => n.startsWith(input.value.toLowerCase()) && input.value);
      if (hit) input.value = hit;
    }
  });
  body.addEventListener('click', (e) => { if (!e.target.closest('a')) input.focus({ preventScroll: true }); });
  $$('.shell-hints [data-cmd]').forEach((b) => b.addEventListener('click', () => { run(b.dataset.cmd); input.focus({ preventScroll: true }); }));
})();
