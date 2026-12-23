(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // Toast
  const toastEl = $('#toast');
  let toastTimer;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  // Theme Toggle
  const root = document.documentElement;
  const savedTheme = localStorage.getItem('cg-theme') || 'dark';
  root.setAttribute('data-theme', savedTheme);

  $('#theme-toggle').addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('cg-theme', next);
  });

  // Cursor Glow & Card Spotlight
  const glow = $('#cursor-glow');
  window.addEventListener('pointermove', (e) => {
    glow.style.left = `${e.clientX}px`;
    glow.style.top = `${e.clientY}px`;
  }, { passive: true });

  $$('.spotlight-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });

  // Copy Buttons
  $$('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const val = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(val);
        showToast(`Copied: ${val}`);
      } catch {
        showToast(val);
      }
    });
  });

  // Oyaa Ecosystem Tabs
  const oyaaModules = {
    qr: {
      title: 'QR Table Ordering',
      desc: 'Customer-facing mobile ordering experience where diners scan table QR codes, browse the live menu, customize items, and send orders straight to the kitchen and billing counter.',
      flow: 'Scan QR -> Menu & Cart -> Order Event -> KDS + POS',
      tags: ['UI/UX Enhancements', 'Mobile Flow', 'Real-time Sync']
    },
    kds: {
      title: 'Kitchen Display System (KDS)',
      desc: 'Live kitchen order queue replacing manual tickets. Tracks item preparation states and keeps kitchen and front-of-house synchronized.',
      flow: 'Order Queue -> Prep Status -> Ready Alert -> Floor Staff',
      tags: ['Order Routing', 'Live State', 'Kitchen Ops']
    },
    pos: {
      title: 'Point of Sale (POS)',
      desc: 'Counter billing and table management tightly integrated with QR ordering and KDS so staff operate from one consistent order state.',
      flow: 'Active Tables -> Billing & Taxes -> Settlement',
      tags: ['Billing Engine', 'POS Integration', 'Table Ops']
    },
    admin: {
      title: 'Admin Panel',
      desc: 'Centralized control panel for restaurant managers to configure menus, pricing, staff roles, and monitor outlet operations.',
      flow: 'Menu Config -> Role Access -> Outlet Controls',
      tags: ['Admin Controls', 'Menu Management', 'Web Platform']
    },
    ai: {
      title: 'Bilingual AI Assistant Chatbot',
      desc: 'Bilingual conversational AI assistant integrated into the platform to handle customer and operational queries across languages.',
      flow: 'Bilingual Query -> Intent Handling -> Guided Response',
      tags: ['Bilingual NLP', 'AI Chatbot', 'Platform Integration']
    }
  };

  const detailBox = $('#exp-module-detail');
  function renderModule(key) {
    const m = oyaaModules[key];
    detailBox.innerHTML = `
      <div>
        <h3>${m.title}</h3>
        <p>${m.desc}</p>
      </div>
      <div class="flow-pill">${m.flow}</div>
      <div class="tag-row">${m.tags.map((t) => `<span class="tag">${t}</span>`).join('')}</div>
    `;
  }

  $$('.exp-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      $$('.exp-tab').forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      renderModule(tab.dataset.module);
    });
  });
  renderModule('qr');

  // GitHub Repos
  const repoContainer = $('#github-repos');
  async function loadGitHubRepos() {
    try {
      const res = await fetch('https://api.github.com/users/chitraksh-code21/repos?sort=updated&per_page=6');
      if (!res.ok) throw new Error('GitHub API unavailable');
      const repos = await res.json();
      if (!Array.isArray(repos) || repos.length === 0) {
        repoContainer.innerHTML = `<div class="repo-empty">Visit <a href="https://github.com/chitraksh-code21" target="_blank" rel="noopener noreferrer" style="color:var(--accent)">github.com/chitraksh-code21</a> to view repositories.</div>`;
        return;
      }
      repoContainer.innerHTML = repos
        .slice(0, 6)
        .map(
          (repo) => `
        <a class="repo-card" href="${repo.html_url}" target="_blank" rel="noopener noreferrer">
          <div>
            <strong>${repo.name}</strong>
            <p>${repo.description || 'Repository on GitHub'}</p>
          </div>
          <span class="repo-meta">${repo.language || 'Code'} &bull; &#9733; ${repo.stargazers_count}</span>
        </a>
      `
        )
        .join('');
    } catch {
      repoContainer.innerHTML = `<div class="repo-empty">Explore repositories at <a href="https://github.com/chitraksh-code21" target="_blank" rel="noopener noreferrer" style="color:var(--accent)">github.com/chitraksh-code21</a>.</div>`;
    }
  }
  loadGitHubRepos();

  // Scroll Reveal
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  $$('.reveal').forEach((el) => observer.observe(el));
})();
