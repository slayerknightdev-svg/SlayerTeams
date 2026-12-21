const topPanel = document.getElementById('topPanel');
const menuBtn = document.getElementById('menuBtn');
const menuList = document.getElementById('menuList');
const navLinks = document.querySelectorAll('.menu-item > a:not(.login-btn):not(.desktop-btn)');
const rotatingWords = document.querySelectorAll('.rotating-word');
const contactForm = document.getElementById('contactForm');
const contactStatus = document.getElementById('contactStatus');

const serviceCards = document.querySelectorAll('.service-card[data-service]');
const serviceMenuOverlay = document.getElementById('serviceMenuOverlay');
const serviceMenuClose = document.getElementById('serviceMenuClose');
const serviceMenuBadge = document.getElementById('serviceMenuBadge');
const serviceMenuTitle = document.getElementById('serviceMenuTitle');
const serviceMenuText = document.getElementById('serviceMenuText');
const serviceMenuLinks = document.getElementById('serviceMenuLinks');

const serviceMenus = {
    web: {
        badge: 'Web',
        title: 'Websaytlar',
        text: 'Loyiha maqsadingizga mos zamonaviy va tezkor web yechimlar.',
        links: ['Landing page', 'Korporativ sayt', 'Portfolio va jamoa sayti', 'Admin panel']
    },
    plugins: {
        badge: 'Java / Spigot',
        title: 'Minecraft Pluginlar',
        text: 'Serveringiz uchun maxsus Paper, Spigot yoki proxy tizimlar.',
        links: ['Maxsus buyruqlar', 'Mini-o‘yinlar', 'Lobby va Survival tizimlari', 'Plugin konfiguratsiyasi']
    },
    ai: {
        badge: 'AI Media',
        title: 'AI Videolar',
        text: 'Loyiha va jamoangiz uchun vizual kontent va promo materiallar.',
        links: ['Loyiha treyleri', 'Promo rolik', 'YouTube intro', 'Vizual taqdimot']
    },
    packs: {
        badge: 'Server Pack',
        title: 'Minecraft Sborkalar',
        text: 'Tayyor, sozlangan va balanslangan server paketlari.',
        links: ['Survival', 'SkyBlock', 'Anarchy', 'BoxPvP']
    },
    support: {
        badge: 'Texnik yordam',
        title: 'Texnik muammolar',
        text: 'Server yoki sayt bilan bog‘liq nosozliklarni aniqlash va tuzatish.',
        links: ['TPS tushishi', 'Plugin konfliktlari', 'Konsol xatolari', 'Sayt nosozliklari']
    }
};

function openServiceMenu(serviceKey) {
    const menu = serviceMenus[serviceKey];
    if (!menu || !serviceMenuOverlay) return;

    serviceMenuBadge.textContent = menu.badge;
    serviceMenuTitle.textContent = menu.title;
    serviceMenuText.textContent = menu.text;
    serviceMenuLinks.innerHTML = menu.links
        .map((item) => `<button type="button" class="service-menu-link">${item}<span>→</span></button>`)
        .join('');

    serviceMenuOverlay.classList.add('open');
    serviceMenuOverlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('service-menu-active');
    serviceMenuClose?.focus();
}

function closeServiceMenu() {
    if (!serviceMenuOverlay) return;
    serviceMenuOverlay.classList.remove('open');
    serviceMenuOverlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('service-menu-active');
}

serviceCards.forEach((card) => {
    card.addEventListener('click', () => openServiceMenu(card.dataset.service));
    card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openServiceMenu(card.dataset.service);
        }
    });
});

serviceMenuClose?.addEventListener('click', closeServiceMenu);
serviceMenuOverlay?.addEventListener('click', (event) => {
    if (event.target === serviceMenuOverlay) closeServiceMenu();
});
serviceMenuLinks?.addEventListener('click', (event) => {
    const link = event.target.closest('.service-menu-link');
    if (!link) return;

    const serviceType = document.getElementById('serviceType');
    const menuTitle = serviceMenuTitle?.textContent || '';
    if (serviceType) {
        const typeMap = {
            'Websaytlar': 'Websayt',
            'Minecraft Pluginlar': 'Minecraft Plugin',
            'Minecraft Sborkalar': 'Minecraft Sborka',
            'AI Videolar': 'AI Video',
            'Texnik muammolar': 'Muammoni bartaraf etish'
        };
        serviceType.value = typeMap[menuTitle] || serviceType.value;
    }

    closeServiceMenu();
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
});
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeServiceMenu();
});

if (menuBtn && menuList) {
    menuBtn.addEventListener('click', () => {
        const isOpen = menuList.classList.toggle('open');
        menuBtn.classList.toggle('open', isOpen);
        menuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.forEach((link) => {
        link.addEventListener('click', () => {
            menuList.classList.remove('open');
            menuBtn.classList.remove('open');
            menuBtn.setAttribute('aria-expanded', 'false');
        });
    });

    document.addEventListener('click', (event) => {
        if (topPanel && !topPanel.contains(event.target)) {
            menuList.classList.remove('open');
            menuBtn.classList.remove('open');
            menuBtn.setAttribute('aria-expanded', 'false');
        }
    });
}

const sections = ['home', 'services', 'portfolio', 'rules', 'videos', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

function updateScrollState() {
    if (topPanel) {
        topPanel.classList.toggle('scrolled', window.scrollY > 24);
    }

    const scrollPos = window.scrollY + 180;
    let currentId = 'home';

    sections.forEach((sec) => {
        if (scrollPos >= sec.offsetTop) {
            currentId = sec.id;
        }
    });

    navLinks.forEach((link) => {
        const href = link.getAttribute('href') || '';
        link.classList.toggle('active', href === `#${currentId}`);
    });
}

window.addEventListener('scroll', updateScrollState, { passive: true });
updateScrollState();

if (rotatingWords.length > 1) {
    let wordIndex = 0;

    setInterval(() => {
        rotatingWords[wordIndex].classList.remove('active');
        wordIndex = (wordIndex + 1) % rotatingWords.length;
        rotatingWords[wordIndex].classList.add('active');
    }, 2600);
}

// Public qismda videolarni ko'rish va ulashish
const VIDEO_STORAGE_KEY = 'slayerteams_yt_videos_v1';
const defaultVideos = [
    {
        id: 'dQw4w9WgXcQ',
        title: 'SlayerTeams — 2027 Mavsum Treyleri',
        category: 'AI Video',
        desc: 'Jamoamizning yangi loyihalari, pluginlar va vizual uslubi taqdimoti.'
    },
    {
        id: 'jNQXAC9IVRw',
        title: 'Minecraft Server & Plugin Showcase',
        category: 'Plugin',
        desc: 'Server mexanikalari, buyruqlar va optimallashtirish namunalari.'
    },
    {
        id: 'aqz-KE-bpKQ',
        title: 'Survival Sborka & Vizual Sahna',
        category: 'Sborka',
        desc: 'Tayyor server paketi va taqdimot lavhalari.'
    }
];

function loadPublicVideos() {
    try {
        const saved = JSON.parse(localStorage.getItem(VIDEO_STORAGE_KEY) || 'null');
        if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch {
        // ignore storage errors
    }
    return [...defaultVideos];
}

const publicVideos = loadPublicVideos();
let activeVideoIndex = 0;

const ytPlayerFrame = document.getElementById('ytPlayerFrame');
const activeVideoTag = document.getElementById('activeVideoTag');
const activeVideoTitle = document.getElementById('activeVideoTitle');
const activeVideoDesc = document.getElementById('activeVideoDesc');
const shareActiveVideoBtn = document.getElementById('shareActiveVideoBtn');
const openYoutubeLink = document.getElementById('openYoutubeLink');
const videoShareStatus = document.getElementById('videoShareStatus');
const ytPlaylist = document.getElementById('ytPlaylist');
const videoCountBadge = document.getElementById('videoCountBadge');

function copyShareLink(video) {
    const shareUrl = `https://www.youtube.com/watch?v=${video.id}`;
    const text = `${video.title} — ${shareUrl}`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareUrl).then(() => {
            if (videoShareStatus) videoShareStatus.textContent = `Havola nusxalandi: ${text}`;
        }).catch(() => {
            if (videoShareStatus) videoShareStatus.textContent = `Ulashish havolasi: ${text}`;
        });
    } else if (videoShareStatus) {
        videoShareStatus.textContent = `Ulashish havolasi: ${text}`;
    }
}

function renderPublicVideos() {
    if (!ytPlaylist || !ytPlayerFrame) return;

    const current = publicVideos[activeVideoIndex] || publicVideos[0];
    if (current) {
        ytPlayerFrame.src = `https://www.youtube.com/embed/${current.id}?rel=0`;
        if (activeVideoTag) activeVideoTag.textContent = `${current.category} • SlayerTube`;
        if (activeVideoTitle) activeVideoTitle.textContent = current.title;
        if (activeVideoDesc) activeVideoDesc.textContent = current.desc || 'SlayerTeams video lavhasi.';
        if (openYoutubeLink) openYoutubeLink.href = `https://www.youtube.com/watch?v=${current.id}`;
    }

    if (videoCountBadge) {
        videoCountBadge.textContent = `${publicVideos.length} ta`;
    }

    ytPlaylist.innerHTML = '';

    publicVideos.forEach((vid, idx) => {
        const item = document.createElement('div');
        item.className = `yt-item${idx === activeVideoIndex ? ' active' : ''}`;

        const thumb = document.createElement('img');
        thumb.className = 'yt-thumb';
        thumb.src = `https://img.youtube.com/vi/${vid.id}/hqdefault.jpg`;
        thumb.alt = vid.title;
        thumb.loading = 'lazy';

        const body = document.createElement('div');
        body.className = 'yt-item-body';

        const cat = document.createElement('span');
        cat.className = 'yt-item-cat';
        cat.textContent = vid.category;

        const title = document.createElement('div');
        title.className = 'yt-item-title';
        title.textContent = vid.title;

        const btns = document.createElement('div');
        btns.className = 'yt-item-btns';

        const playBtn = document.createElement('button');
        playBtn.type = 'button';
        playBtn.className = 'yt-mini-btn';
        playBtn.textContent = 'Ko‘rish';
        playBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            activeVideoIndex = idx;
            renderPublicVideos();
        });

        const shareBtn = document.createElement('button');
        shareBtn.type = 'button';
        shareBtn.className = 'yt-mini-btn';
        shareBtn.textContent = 'Ulashish';
        shareBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            copyShareLink(vid);
        });

        btns.appendChild(playBtn);
        btns.appendChild(shareBtn);

        body.appendChild(cat);
        body.appendChild(title);
        body.appendChild(btns);

        item.appendChild(thumb);
        item.appendChild(body);

        item.addEventListener('click', () => {
            activeVideoIndex = idx;
            renderPublicVideos();
        });

        ytPlaylist.appendChild(item);
    });
}

if (shareActiveVideoBtn) {
    shareActiveVideoBtn.addEventListener('click', () => {
        const current = publicVideos[activeVideoIndex] || publicVideos[0];
        if (current) copyShareLink(current);
    });
}

renderPublicVideos();

if (contactForm && contactStatus) {
    contactForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const nameInput = document.getElementById('clientName');
        const serviceInput = document.getElementById('serviceType');
        const messageInput = document.getElementById('clientMessage');

        const name = nameInput ? nameInput.value.trim() : '';
        const service = serviceInput ? serviceInput.value : '';
        const message = messageInput ? messageInput.value.trim() : '';

        if (!name || !message) return;

        contactStatus.style.color = '#facc15';
        contactStatus.textContent = `Tayyor: [${service}] bo‘yicha "${name}" nomidan murojaat matni shakllantirildi — uni @SlayerTeams ga yuborishingiz mumkin.`;
        contactForm.reset();
    });
}
