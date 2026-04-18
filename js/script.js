document.addEventListener('DOMContentLoaded', () => {
    const STORAGE_KEY = 'portfolioAppState';
    const GITHUB_CACHE_KEY = 'githubPortfolioCache';
    const GITHUB_CACHE_TTL_MS = 15 * 60 * 1000;
    const GITHUB_USERNAME = 'mar5-a';
    const MAX_GITHUB_REPOS = 4;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;

    const DEFAULT_STATE = {
        theme: 'dark',
        explorer: {
            search: '',
            category: 'all',
            source: 'portfolio',
            sort: 'newest'
        },
        contactDraft: {
            name: '',
            email: '',
            reason: 'general',
            context: '',
            message: ''
        }
    };

    const PORTFOLIO_PROJECTS = [
        {
            id: 'ai-salesman',
            title: 'AI SALESMAN',
            role: 'KAUST Academy x Jarir',
            desc: 'Browser extension comparing 500+ products through a RAG pipeline with multi-step comparison logic.',
            tags: ['LangChain', 'FastAPI', 'React'],
            categories: ['ai', 'fullstack'],
            visual: 'p1-visual',
            source: 'portfolio',
            date: '2025-09-15',
            url: ''
        },
        {
            id: 'qudrat-prep',
            title: 'QUDRAT PREP',
            role: 'Full Stack Platform',
            desc: 'Exam preparation platform with progress tracking, dashboards, and AI-assisted study support.',
            tags: ['Next.js', 'Supabase', 'Vertex AI'],
            categories: ['fullstack', 'ai'],
            visual: 'p2-visual',
            source: 'portfolio',
            date: '2025-06-20',
            url: ''
        },
        {
            id: 'candid-cam',
            title: 'CANDID CAM',
            role: 'Computer Vision',
            desc: 'Real-time face matching across 4,000+ image collections with sub-second retrieval.',
            tags: ['MediaPipe', 'Dlib', 'Python'],
            categories: ['cv', 'ai'],
            visual: 'p3-visual',
            source: 'portfolio',
            date: '2025-03-10',
            url: ''
        },
        {
            id: 'rl-anti-jamming',
            title: 'RL ANTI-JAMMING',
            role: 'Research at KFUPM',
            desc: 'Deep reinforcement learning research for more resilient wireless communication systems.',
            tags: ['PyTorch', 'RL', 'Python'],
            categories: ['ai', 'research', 'rl'],
            visual: 'p4-visual',
            source: 'portfolio',
            date: '2024-11-01',
            url: ''
        }
    ];

    const dom = {
        cursorDot: document.querySelector('.cursor-dot'),
        cursorOutline: document.querySelector('.cursor-outline'),
        greeting: document.getElementById('greeting'),
        themeToggle: document.getElementById('theme-toggle'),
        themeToggleText: document.getElementById('themeToggleText'),
        menuToggle: document.getElementById('menu-toggle'),
        navLinks: document.getElementById('nav-links'),
        navOverlay: document.getElementById('nav-overlay'),
        projectSearch: document.getElementById('project-search'),
        projectSource: document.getElementById('project-source'),
        projectSort: document.getElementById('project-sort'),
        filterChips: document.querySelectorAll('.filter-chip'),
        projectsGrid: document.getElementById('projectsGrid'),
        projectsEmpty: document.getElementById('projectsEmpty'),
        projectsMeta: document.getElementById('projectsMeta'),
        resetFiltersButton: document.querySelector('.reset-filters-btn'),
        githubProfile: document.getElementById('githubProfile'),
        githubReposGrid: document.getElementById('githubReposGrid'),
        githubStatus: document.getElementById('githubStatus'),
        form: document.getElementById('contactForm'),
        formStatus: document.getElementById('formStatus'),
        nameInput: document.getElementById('name'),
        emailInput: document.getElementById('email'),
        reasonSelect: document.getElementById('reason'),
        contextGroup: document.getElementById('contextGroup'),
        contextInput: document.getElementById('context'),
        contextLabel: document.getElementById('contextLabel'),
        contactHelper: document.getElementById('contactHelper'),
        messageInput: document.getElementById('message'),
        charCounter: document.getElementById('char-counter')
    };

    const formatter = new Intl.DateTimeFormat('en', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });

    const appState = loadState();
    let githubProfileData = null;
    let githubProjects = [];
    let githubLoadFailed = false;

    initializeTheme();
    initializeCursor();
    initializeNav();
    updateGreeting();
    initializeRevealAnimations();
    initializeProjectExplorer();
    initializeCardTilt(dom.projectsGrid);
    initializeCardTilt(dom.githubReposGrid);
    initializeContactForm();
    initializeSmoothScroll();
    renderProjects();
    fetchGitHubData();

    function loadState() {
        try {
            const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
            return {
                theme: raw?.theme || DEFAULT_STATE.theme,
                explorer: {
                    ...DEFAULT_STATE.explorer,
                    ...(raw?.explorer || {})
                },
                contactDraft: {
                    ...DEFAULT_STATE.contactDraft,
                    ...(raw?.contactDraft || {})
                }
            };
        } catch (error) {
            return cloneDefaults(DEFAULT_STATE);
        }
    }

    function cloneDefaults(value) {
        return JSON.parse(JSON.stringify(value));
    }

    function saveState() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    }

    function initializeTheme() {
        applyTheme(appState.theme);
        dom.themeToggle.addEventListener('click', () => {
            appState.theme = appState.theme === 'dark' ? 'light' : 'dark';
            applyTheme(appState.theme);
            saveState();
        });
    }

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        dom.themeToggleText.textContent = theme.toUpperCase();
    }

    function initializeCursor() {
        if (!finePointer || !dom.cursorDot || !dom.cursorOutline) {
            return;
        }

        window.addEventListener('mousemove', (event) => {
            const { clientX, clientY } = event;
            dom.cursorDot.style.left = `${clientX}px`;
            dom.cursorDot.style.top = `${clientY}px`;
            dom.cursorOutline.style.left = `${clientX}px`;
            dom.cursorOutline.style.top = `${clientY}px`;

            const hoverable = event.target.closest('a, button, input, textarea, .project-card');
            if (hoverable) {
                dom.cursorOutline.style.transform = 'translate(-50%, -50%) scale(1.5)';
                dom.cursorOutline.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
            } else {
                dom.cursorOutline.style.transform = 'translate(-50%, -50%) scale(1)';
                dom.cursorOutline.style.backgroundColor = 'transparent';
            }
        });
    }

    function initializeNav() {
        function openNav() {
            dom.navLinks.classList.add('nav-open');
            dom.navOverlay.classList.add('visible');
            dom.menuToggle.setAttribute('aria-expanded', 'true');
            dom.menuToggle.setAttribute('aria-label', 'Close navigation menu');
            dom.menuToggle.classList.add('is-open');
            document.body.style.overflow = 'hidden';
        }

        function closeNav() {
            dom.navLinks.classList.remove('nav-open');
            dom.navOverlay.classList.remove('visible');
            dom.menuToggle.setAttribute('aria-expanded', 'false');
            dom.menuToggle.setAttribute('aria-label', 'Open navigation menu');
            dom.menuToggle.classList.remove('is-open');
            document.body.style.overflow = '';
        }

        dom.menuToggle.addEventListener('click', () => {
            const isOpen = dom.menuToggle.getAttribute('aria-expanded') === 'true';
            isOpen ? closeNav() : openNav();
        });

        dom.navOverlay.addEventListener('click', closeNav);

        dom.navLinks.querySelectorAll('.nav-link').forEach((link) => {
            link.addEventListener('click', closeNav);
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && dom.menuToggle.getAttribute('aria-expanded') === 'true') {
                closeNav();
                dom.menuToggle.focus();
            }
        });
    }

    function updateGreeting() {
        const hour = new Date().getHours();
        let greetingText = 'HELLO';

        if (hour >= 5 && hour < 12) {
            greetingText = 'GOOD MORNING';
        } else if (hour >= 12 && hour < 18) {
            greetingText = 'GOOD AFTERNOON';
        } else {
            greetingText = 'GOOD EVENING';
        }

        dom.greeting.textContent = greetingText;
    }

    function initializeRevealAnimations() {
        const revealElements = document.querySelectorAll('.reveal-on-scroll');

        if (prefersReducedMotion || !('IntersectionObserver' in window)) {
            revealElements.forEach((element) => element.classList.add('visible'));
            return;
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12,
            rootMargin: '0px 0px -40px 0px'
        });

        revealElements.forEach((element) => observer.observe(element));
    }

    function initializeProjectExplorer() {
        dom.projectSearch.value = appState.explorer.search;
        dom.projectSource.value = appState.explorer.source;
        dom.projectSort.value = appState.explorer.sort;
        updateActiveChip();

        dom.projectSearch.addEventListener('input', () => {
            appState.explorer.search = dom.projectSearch.value;
            saveState();
            renderProjects();
        });

        dom.projectSource.addEventListener('change', () => {
            appState.explorer.source = dom.projectSource.value;
            saveState();
            renderProjects();
        });

        dom.projectSort.addEventListener('change', () => {
            appState.explorer.sort = dom.projectSort.value;
            saveState();
            renderProjects();
        });

        dom.filterChips.forEach((chip) => {
            chip.addEventListener('click', () => {
                appState.explorer.category = chip.dataset.filter;
                updateActiveChip();
                saveState();
                renderProjects();
            });
        });

        dom.resetFiltersButton.addEventListener('click', () => {
            appState.explorer = cloneDefaults(DEFAULT_STATE.explorer);
            dom.projectSearch.value = appState.explorer.search;
            dom.projectSource.value = appState.explorer.source;
            dom.projectSort.value = appState.explorer.sort;
            updateActiveChip();
            saveState();
            renderProjects();
        });
    }

    function updateActiveChip() {
        dom.filterChips.forEach((chip) => {
            chip.classList.toggle('active', chip.dataset.filter === appState.explorer.category);
        });
    }

    function getAllProjects() {
        return [...PORTFOLIO_PROJECTS, ...githubProjects];
    }

    function getFilteredProjects() {
        const searchQuery = appState.explorer.search.trim().toLowerCase();

        const filtered = getAllProjects().filter((item) => {
            const matchesCategory = appState.explorer.category === 'all'
                || item.categories.includes(appState.explorer.category);
            const matchesSource = appState.explorer.source === 'all'
                || item.source === appState.explorer.source;
            const matchesSearch = !searchQuery
                || item.title.toLowerCase().includes(searchQuery)
                || item.role.toLowerCase().includes(searchQuery)
                || item.desc.toLowerCase().includes(searchQuery)
                || item.tags.some((tag) => tag.toLowerCase().includes(searchQuery));

            return matchesCategory && matchesSource && matchesSearch;
        });

        filtered.sort((left, right) => {
            if (appState.explorer.sort === 'name') {
                return left.title.localeCompare(right.title);
            }

            return new Date(right.date).getTime() - new Date(left.date).getTime();
        });

        return filtered;
    }

    function renderProjects() {
        const items = getFilteredProjects();
        dom.projectsGrid.innerHTML = items.map((item) => buildProjectCardHTML(item, false)).join('');
        dom.projectsEmpty.hidden = items.length !== 0;

        const sourceLabel = appState.explorer.source === 'all'
            ? 'all sources'
            : appState.explorer.source;
        dom.projectsMeta.textContent = `Showing ${items.length} item${items.length === 1 ? '' : 's'} from ${sourceLabel}.`;

        observeDynamicCards(dom.projectsGrid);
    }

    function buildProjectCardHTML(item, compact) {
        const tagsHTML = item.tags
            .slice(0, compact ? 3 : 4)
            .map((tag) => `<li>${escapeHtml(tag)}</li>`)
            .join('');
        const linkHTML = item.url
            ? `<a class="project-link" href="${escapeAttribute(item.url)}" target="_blank" rel="noopener noreferrer">OPEN</a>`
            : '<span class="project-link project-link--muted">PORTFOLIO</span>';
        const updatedLabel = item.source === 'github'
            ? `Updated ${formatDate(item.date)}`
            : `Built ${formatDate(item.date)}`;

        return `
            <article class="project-card reveal-on-scroll ${compact ? 'project-card--compact' : ''}" data-id="${escapeAttribute(item.id)}" tabindex="0">
                <div class="project-content">
                    <div class="project-topline">
                        <span class="project-source-badge project-source-badge--${escapeAttribute(item.source)}">${item.source.toUpperCase()}</span>
                        <span class="project-date">${escapeHtml(updatedLabel)}</span>
                    </div>
                    <h3 class="project-title">${escapeHtml(item.title)}</h3>
                    <p class="project-role">${escapeHtml(item.role)}</p>
                    <p class="project-desc">${escapeHtml(item.desc)}</p>
                    <ul class="project-tags">${tagsHTML}</ul>
                    <div class="project-actions">
                        ${linkHTML}
                    </div>
                </div>
                <div class="project-visual ${escapeAttribute(item.visual)}" aria-hidden="true"></div>
            </article>`;
    }

    function initializeCardTilt(container) {
        if (!finePointer || prefersReducedMotion || !container) {
            return;
        }

        container.addEventListener('mousemove', (event) => {
            const card = event.target.closest('.project-card');
            if (!card || !container.contains(card)) {
                return;
            }

            const rect = card.getBoundingClientRect();
            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -5;
            const rotateY = ((x - centerX) / centerX) * 5;
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
        });

        container.addEventListener('mouseleave', () => {
            container.querySelectorAll('.project-card').forEach((card) => {
                card.style.transform = '';
            });
        });
    }

    function observeDynamicCards(container) {
        const newCards = container.querySelectorAll('.reveal-on-scroll:not(.visible)');
        if (prefersReducedMotion) {
            newCards.forEach((card) => card.classList.add('visible'));
            return;
        }

        if (!('IntersectionObserver' in window)) {
            newCards.forEach((card) => card.classList.add('visible'));
            return;
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12,
            rootMargin: '0px 0px -40px 0px'
        });

        newCards.forEach((card) => observer.observe(card));
    }

    function initializeContactForm() {
        restoreContactDraft();
        updateContactRequirements();
        updateCharCounter();

        [dom.nameInput, dom.emailInput, dom.contextInput, dom.messageInput].forEach((input) => {
            input.addEventListener('input', () => {
                clearFieldError(input);
                saveContactDraft();
            });
        });

        dom.reasonSelect.addEventListener('change', () => {
            clearFieldError(dom.reasonSelect);
            updateContactRequirements();
            saveContactDraft();
        });

        dom.messageInput.addEventListener('input', updateCharCounter);

        dom.form.addEventListener('submit', (event) => {
            event.preventDefault();

            if (!validateForm()) {
                showFormStatus('error', 'Please fix the highlighted fields before sending.');
                return;
            }

            const submitButton = dom.form.querySelector('.submit-btn');
            const buttonText = submitButton.querySelector('.btn-text');
            submitButton.disabled = true;
            buttonText.textContent = 'SENDING...';

            window.setTimeout(() => {
                submitButton.disabled = false;
                buttonText.textContent = 'SENT';
                showFormStatus('success', getSuccessMessage());
                clearContactDraft();
                dom.form.reset();
                appState.contactDraft = cloneDefaults(DEFAULT_STATE.contactDraft);
                saveState();
                updateContactRequirements();
                updateCharCounter();

                window.setTimeout(() => {
                    buttonText.textContent = 'SEND';
                }, 2500);
            }, 1500);
        });
    }

    function restoreContactDraft() {
        const draft = appState.contactDraft;
        dom.nameInput.value = draft.name;
        dom.emailInput.value = draft.email;
        dom.reasonSelect.value = draft.reason;
        dom.contextInput.value = draft.context;
        dom.messageInput.value = draft.message;
    }

    function saveContactDraft() {
        appState.contactDraft = {
            name: dom.nameInput.value,
            email: dom.emailInput.value,
            reason: dom.reasonSelect.value,
            context: dom.contextInput.value,
            message: dom.messageInput.value
        };
        saveState();
    }

    function clearContactDraft() {
        appState.contactDraft = cloneDefaults(DEFAULT_STATE.contactDraft);
        saveState();
    }

    function getContactRules(reason) {
        if (reason === 'project') {
            return {
                contextRequired: true,
                contextLabel: 'PROJECT / COMPANY',
                contextHint: 'Project inquiries require a project or company name and at least 20 message characters.',
                minMessageLength: 20
            };
        }

        if (reason === 'job') {
            return {
                contextRequired: true,
                contextLabel: 'COMPANY',
                contextHint: 'Job opportunities should include the company name plus a short role summary.',
                minMessageLength: 10
            };
        }

        return {
            contextRequired: false,
            contextLabel: 'PROJECT / COMPANY',
            contextHint: 'General messages need a valid email and at least 10 characters.',
            minMessageLength: 10
        };
    }

    function updateContactRequirements() {
        const rules = getContactRules(dom.reasonSelect.value);
        dom.contextLabel.textContent = rules.contextLabel;
        dom.contactHelper.textContent = rules.contextHint;
        dom.contextGroup.hidden = !rules.contextRequired;
        dom.contextInput.required = rules.contextRequired;
        dom.contextInput.autocomplete = dom.reasonSelect.value === 'job' ? 'organization' : 'off';

        if (!rules.contextRequired) {
            dom.contextInput.value = '';
            clearFieldError(dom.contextInput);
        }
    }

    function updateCharCounter() {
        const minLength = getContactRules(dom.reasonSelect.value).minMessageLength;
        const length = dom.messageInput.value.length;
        dom.charCounter.textContent = `${length} / 500 · min ${minLength}`;
        dom.charCounter.classList.toggle('char-counter--warn', length >= 450);
    }

    function validateForm() {
        let valid = true;
        const rules = getContactRules(dom.reasonSelect.value);
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (dom.nameInput.value.trim().length < 2) {
            setFieldError(dom.nameInput, 'Please enter your name using at least 2 characters.');
            valid = false;
        } else {
            clearFieldError(dom.nameInput);
        }

        if (!emailPattern.test(dom.emailInput.value.trim())) {
            setFieldError(dom.emailInput, 'Please enter a valid email address.');
            valid = false;
        } else {
            clearFieldError(dom.emailInput);
        }

        if (rules.contextRequired && dom.contextInput.value.trim().length < 2) {
            setFieldError(dom.contextInput, `Please enter ${rules.contextLabel.toLowerCase()}.`);
            valid = false;
        } else {
            clearFieldError(dom.contextInput);
        }

        if (dom.messageInput.value.trim().length < rules.minMessageLength) {
            setFieldError(dom.messageInput, `Please write at least ${rules.minMessageLength} characters for this message type.`);
            valid = false;
        } else {
            clearFieldError(dom.messageInput);
        }

        return valid;
    }

    function setFieldError(input, message) {
        const errorElement = document.getElementById(`${input.id}-error`);
        errorElement.textContent = message;
        input.setAttribute('aria-describedby', errorElement.id);
        input.classList.add('field-invalid');
    }

    function clearFieldError(input) {
        const errorElement = document.getElementById(`${input.id}-error`);
        if (!errorElement) {
            return;
        }

        errorElement.textContent = '';
        input.removeAttribute('aria-describedby');
        input.classList.remove('field-invalid');
    }

    function showFormStatus(type, message) {
        dom.formStatus.textContent = message;
        dom.formStatus.className = `form-status form-status--${type}`;
        dom.formStatus.hidden = false;

        window.clearTimeout(showFormStatus.timeoutId);
        showFormStatus.timeoutId = window.setTimeout(() => {
            dom.formStatus.hidden = true;
        }, 5000);
    }

    function getSuccessMessage() {
        if (dom.reasonSelect.value === 'project') {
            return 'Project inquiry saved. I will review the details and get back to you soon.';
        }

        if (dom.reasonSelect.value === 'job') {
            return 'Job inquiry saved. Thanks for sharing the opportunity details.';
        }

        return 'Message sent. I will get back to you soon.';
    }

    function initializeSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
            anchor.addEventListener('click', (event) => {
                event.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
                }
            });
        });
    }

    async function fetchGitHubData() {
        try {
            const cached = readGithubCache();
            if (cached) {
                applyGithubData(cached.profile, cached.repos);
                return;
            }

            const [profile, repos] = await Promise.all([
                fetchJson(`https://api.github.com/users/${GITHUB_USERNAME}`),
                fetchJson(`https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=12&sort=updated`)
            ]);

            saveGithubCache({ profile, repos });
            applyGithubData(profile, repos);
        } catch (error) {
            githubLoadFailed = true;
            dom.githubStatus.textContent = error.message;
            dom.githubProfile.innerHTML = `
                <p class="github-status">${escapeHtml(error.message)}</p>
                <p class="github-error-note">The rest of the portfolio still works normally while the live GitHub section is unavailable.</p>
            `;
            dom.githubReposGrid.innerHTML = '';
            renderProjects();
        }
    }

    function readGithubCache() {
        try {
            const raw = JSON.parse(sessionStorage.getItem(GITHUB_CACHE_KEY) || 'null');
            if (!raw || !raw.savedAt || Date.now() - raw.savedAt > GITHUB_CACHE_TTL_MS) {
                return null;
            }
            return raw;
        } catch (error) {
            return null;
        }
    }

    function saveGithubCache(payload) {
        sessionStorage.setItem(GITHUB_CACHE_KEY, JSON.stringify({
            ...payload,
            savedAt: Date.now()
        }));
    }

    async function fetchJson(url) {
        const response = await fetch(url);

        if (!response.ok) {
            if (response.status === 403) {
                throw new Error('GitHub API limit reached. Refresh later to load live profile data.');
            }
            throw new Error('Unable to load live GitHub data right now.');
        }

        return response.json();
    }

    function applyGithubData(profile, repos) {
        githubLoadFailed = false;
        githubProfileData = profile;
        githubProjects = curateGithubRepos(repos).map((repo, index) => normalizeGithubRepo(repo, index));

        renderGithubProfile();
        renderGithubRepos();
        renderProjects();
    }

    function curateGithubRepos(repos) {
        const eligibleRepos = repos
            .filter((repo) => !repo.archived && !repo.fork)
            .sort((left, right) => new Date(right.pushed_at).getTime() - new Date(left.pushed_at).getTime());

        const preferred = eligibleRepos.filter((repo) => repo.description && repo.language);
        const fallback = eligibleRepos.filter((repo) => !(repo.description && repo.language));

        return [...preferred, ...fallback].slice(0, MAX_GITHUB_REPOS);
    }

    function normalizeGithubRepo(repo, index) {
        const tags = [];
        if (repo.language) {
            tags.push(repo.language);
        }
        if (Array.isArray(repo.topics)) {
            tags.push(...repo.topics.slice(0, 2));
        }
        if (repo.stargazers_count > 0) {
            tags.push(`${repo.stargazers_count} stars`);
        }

        return {
            id: `github-${repo.name}`,
            title: repo.name.replace(/[-_]/g, ' ').toUpperCase(),
            role: repo.language ? `${repo.language} Repository` : 'GitHub Repository',
            desc: repo.description || 'Public repository from my GitHub profile.',
            tags: tags.length > 0 ? tags : ['GitHub'],
            categories: inferRepoCategories(repo),
            visual: getGithubVisual(index),
            source: 'github',
            date: repo.pushed_at,
            url: repo.html_url
        };
    }

    function inferRepoCategories(repo) {
        const haystack = [
            repo.name,
            repo.description || '',
            (repo.topics || []).join(' '),
            repo.language || ''
        ].join(' ').toLowerCase();

        const categories = new Set();

        if (/(ai|ml|llm|langchain|pytorch|tensorflow|model|agent)/.test(haystack)) {
            categories.add('ai');
        }
        if (/(react|next|frontend|backend|full[- ]?stack|web|node|api|portfolio|javascript|typescript)/.test(haystack)) {
            categories.add('fullstack');
        }
        if (/(vision|opencv|image|camera|detection|segmentation|mediapipe)/.test(haystack)) {
            categories.add('cv');
        }
        if (/(research|paper|experiment|benchmark|study)/.test(haystack)) {
            categories.add('research');
        }
        if (/(reinforcement|rl)/.test(haystack)) {
            categories.add('rl');
        }

        if (categories.size === 0) {
            categories.add('fullstack');
        }

        return [...categories];
    }

    function getGithubVisual(index) {
        const visuals = ['p1-visual', 'p2-visual', 'p3-visual', 'p4-visual'];
        return visuals[index % visuals.length];
    }

    function renderGithubProfile() {
        dom.githubProfile.innerHTML = `
            <div class="github-profile-head">
                <img src="${escapeAttribute(githubProfileData.avatar_url)}" alt="GitHub avatar for ${escapeAttribute(githubProfileData.login)}" class="github-avatar" loading="lazy" referrerpolicy="no-referrer">
                <div>
                    <p class="github-eyebrow">LIVE PROFILE</p>
                    <h3>${escapeHtml(githubProfileData.name || githubProfileData.login)}</h3>
                    <p class="github-handle">@${escapeHtml(githubProfileData.login)}</p>
                </div>
            </div>
            <p class="github-bio">${escapeHtml(githubProfileData.bio || 'Public GitHub profile data pulled live from the API.')}</p>
            <div class="github-stats">
                <div class="github-stat">
                    <strong>${githubProfileData.public_repos}</strong>
                    <span>Public Repos</span>
                </div>
                <div class="github-stat">
                    <strong>${githubProfileData.followers}</strong>
                    <span>Followers</span>
                </div>
                <div class="github-stat">
                    <strong>${githubProfileData.following}</strong>
                    <span>Following</span>
                </div>
            </div>
            <a class="profile-link" href="${escapeAttribute(githubProfileData.html_url)}" target="_blank" rel="noopener noreferrer">OPEN GITHUB PROFILE</a>
        `;
    }

    function renderGithubRepos() {
        if (githubProjects.length === 0) {
            dom.githubStatus.textContent = 'No public repositories matched the curation rules.';
            dom.githubReposGrid.innerHTML = '';
            return;
        }

        dom.githubStatus.textContent = `Showing ${githubProjects.length} recent repositories from GitHub.`;
        dom.githubReposGrid.innerHTML = githubProjects
            .map((repo) => buildProjectCardHTML(repo, true))
            .join('');
        observeDynamicCards(dom.githubReposGrid);
    }

    function formatDate(value) {
        return formatter.format(new Date(value));
    }

    function escapeHtml(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function escapeAttribute(value) {
        return escapeHtml(value);
    }
});
