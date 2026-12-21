// Parolsiz to'g'ridan-to'g'ri ish stoliga kirishni bloklash
const AUTH_SESSION_KEY = 'slayer_desktop_auth';
if (sessionStorage.getItem(AUTH_SESSION_KEY) !== 'granted') {
    window.location.replace('login.html');
}

const deskLayout = document.getElementById('deskLayout');
const sideLinks = document.querySelectorAll('.side-link, .settings-btn');
const viewPanels = document.querySelectorAll('.view-panel');
const viewTitle = document.getElementById('viewTitle');
const viewSub = document.getElementById('viewSub');

const sidebar = document.getElementById('sidebar');
const toggleSidebarBtn = document.getElementById('toggleSidebarBtn');
const closeSidebarBtn = document.getElementById('closeSidebarBtn');
const sidebarBackdrop = document.getElementById('sidebarBackdrop');
const accountSwitcher = document.getElementById('accountSwitcher');
const accountMenu = document.getElementById('accountMenu');
const accountAvatar = document.getElementById('accountAvatar');
const accountName = document.getElementById('accountName');
const accountRole = document.getElementById('accountRole');

const accounts = {
    admin: { avatar: 'A', name: 'Administrator', role: 'To‘liq boshqaruv' }
};

function setAccount(accountKey) {
    const account = accounts[accountKey] || accounts.admin;
    accountAvatar.textContent = account.avatar;
    accountName.textContent = account.name;
    accountRole.textContent = account.role;
    sessionStorage.setItem('slayer_desktop_account', accountKey);
}

const currentAccount = sessionStorage.getItem('slayer_desktop_account') || 'admin';
setAccount(currentAccount);

accountSwitcher?.addEventListener('click', () => {
    const isOpen = accountMenu.classList.toggle('open');
    accountSwitcher.setAttribute('aria-expanded', String(isOpen));
});

accountMenu?.querySelectorAll('[data-account]').forEach((button) => {
    button.addEventListener('click', () => {
        setAccount(button.dataset.account);
        accountMenu.classList.remove('open');
        accountSwitcher.setAttribute('aria-expanded', 'false');
    });
});

document.addEventListener('click', (event) => {
    if (!event.target.closest('.developer-account')) {
        accountMenu?.classList.remove('open');
        accountSwitcher?.setAttribute('aria-expanded', 'false');
    }
});

const viewMeta = {
    home: { title: 'Bosh sahifa', sub: 'SlayerTeams ish stoli markazi' },
    tools: { title: 'Minecraft Tools', sub: '150 ta karta, generatorlar va metodlar' },
    chat: { title: 'Chat', sub: 'Jamoa tezkor muloqoti' },
    support: { title: 'Support', sub: 'Yordam va buyurtma murojaatlari' },
    plugins: { title: 'Pluginlar', sub: 'Paper / Spigot loyihalari' },
    packs: { title: 'Sborkalar', sub: 'Tayyor Minecraft server paketlari' },
    videos: { title: 'AI Videolar', sub: 'Admin YouTube video boshqaruvi' },
    logs: { title: 'Konsol va Loglar', sub: 'Tizim xabarlari va eslatmalar' },
    settings: { title: 'Sozlamalar', sub: 'Sessiya va ish stoli sozlamalari' }
};

function switchView(viewName) {
    if (!viewName) return;

    document.querySelectorAll('.side-link').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.view === viewName);
    });

    viewPanels.forEach((panel) => {
        panel.classList.toggle('active', panel.id === `view-${viewName}`);
    });

    const meta = viewMeta[viewName] || viewMeta.home;
    viewTitle.textContent = meta.title;
    viewSub.textContent = meta.sub;

    if (window.innerWidth <= 960) {
        closeMobileSidebar();
    }
}

sideLinks.forEach((btn) => {
    btn.addEventListener('click', () => {
        switchView(btn.dataset.view);
    });
});

document.querySelectorAll('.mini-navbar [data-view]').forEach((button) => {
    button.addEventListener('click', () => switchView(button.dataset.view));
});

function closeMobileSidebar() {
    sidebar.classList.remove('open');
    sidebarBackdrop.classList.remove('open');
}

toggleSidebarBtn.addEventListener('click', () => {
    if (window.innerWidth <= 960) {
        const isOpen = sidebar.classList.toggle('open');
        sidebarBackdrop.classList.toggle('open', isOpen);
    } else {
        deskLayout.classList.toggle('sidebar-collapsed');
    }
});

closeSidebarBtn.addEventListener('click', () => {
    if (window.innerWidth <= 960) {
        closeMobileSidebar();
    } else {
        deskLayout.classList.add('sidebar-collapsed');
    }
});

sidebarBackdrop.addEventListener('click', closeMobileSidebar);

// Vazifalar
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');

taskForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = taskInput.value.trim();
    if (!text) return;

    const li = document.createElement('li');
    li.className = 'task-item';

    const span = document.createElement('span');
    span.textContent = text;

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'remove-btn';
    removeBtn.setAttribute('aria-label', 'Vazifani o‘chirish');
    removeBtn.textContent = '×';

    li.appendChild(span);
    li.appendChild(removeBtn);
    taskList.prepend(li);

    taskInput.value = '';
    taskInput.focus();
});

taskList.addEventListener('click', (event) => {
    if (event.target.classList.contains('remove-btn')) {
        const item = event.target.closest('.task-item');
        if (item) item.remove();
    }
});

// Chat
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const chatBox = document.getElementById('chatBox');
const chatChannelTitle = document.getElementById('chatChannelTitle');
const chatChannels = document.querySelectorAll('.chat-channel');
const chatSearch = document.getElementById('chatSearch');
let activeChatChannel = 'umumiy';
const chatAttachBtn = document.getElementById('chatAttachBtn');
const chatFileInput = document.getElementById('chatFileInput');
const meetingStage = document.getElementById('meetingStage');
const localVideo = document.getElementById('localVideo');
const meetingStatus = document.getElementById('meetingStatus');
const toggleMic = document.getElementById('toggleMic');
const toggleCamera = document.getElementById('toggleCamera');
const leaveMeeting = document.getElementById('leaveMeeting');
let mediaStream = null;
let screenStream = null;

function accountInfo() {
    const accountKey = sessionStorage.getItem('slayer_desktop_account') || 'admin';
    const accountLabels = {
        admin: { initials: 'A', name: 'Administrator' }
    };
    return accountLabels[accountKey] || accountLabels.admin;
}

function appendChatMessage(message, sender = accountInfo()) {
    document.getElementById('chatEmptyState')?.remove();
    const current = accountInfo();
    const mine = sender.name === current.name;
    const article = document.createElement('article');
    article.className = `chat-message${mine ? ' mine' : ''}`;
    article.innerHTML = mine
        ? '<div class="chat-bubble"><p></p><time></time></div>'
        : `<div class="chat-avatar blue">${sender.initials}</div><div class="chat-bubble"><div class="chat-meta"><strong></strong></div><p></p><time></time></div>`;
    if (!mine) article.querySelector('strong').textContent = sender.name;
    article.querySelector('p').textContent = message;
    article.querySelector('time').textContent = `${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ✓✓`;
    chatBox.appendChild(article);
    chatBox.scrollTop = chatBox.scrollHeight;
}

let desktopChatSocket = null;
try {
    desktopChatSocket = new WebSocket('ws://localhost:4000/ws');
    desktopChatSocket.addEventListener('message', (event) => {
        const packet = JSON.parse(event.data);
        if (packet.type === 'chat' && packet.channel === activeChatChannel) {
            appendChatMessage(packet.message, packet.sender || { initials: '?', name: 'Foydalanuvchi' });
        }
    });
} catch {
    desktopChatSocket = null;
}

chatChannels.forEach((channel) => {
    channel.addEventListener('click', () => {
        chatChannels.forEach((item) => item.classList.remove('active'));
        channel.classList.add('active');
        activeChatChannel = channel.dataset.channel;
        const channelNames = {
            umumiy: 'Slayer Teams',
            loyihalar: 'Loyihalar',
            minecraft: 'Minecraft',
            support: 'Support'
        };
        chatChannelTitle.textContent = channelNames[activeChatChannel] || activeChatChannel;
        chatInput.placeholder = `# ${activeChatChannel} kanaliga xabar yozing`;
        chatInput.focus();
    });
});

chatSearch?.addEventListener('input', () => {
    const query = chatSearch.value.trim().toLowerCase();
    chatChannels.forEach((channel) => {
        channel.hidden = Boolean(query) && !channel.textContent.toLowerCase().includes(query);
    });
});

function resizeChatInput() {
    if (!chatInput) return;
    chatInput.style.height = '36px';
    chatInput.style.height = `${Math.min(chatInput.scrollHeight, 120)}px`;
}

chatInput?.addEventListener('input', resizeChatInput);
chatInput?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        chatForm.requestSubmit();
    }
});

chatForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const msg = chatInput.value.trim();
    if (!msg) return;
    const sender = accountInfo();
    appendChatMessage(msg, sender);
    if (desktopChatSocket?.readyState === WebSocket.OPEN) {
        desktopChatSocket.send(JSON.stringify({ type: 'chat', channel: activeChatChannel, message: msg, sender }));
    }
    chatInput.value = '';
    resizeChatInput();
    chatInput.focus();
});

async function startMeeting({ video, screen = false }) {
    meetingStage.hidden = false;
    document.getElementById('view-chat')?.classList.add('meeting-active');
    meetingStage.dataset.mode = screen ? 'screen' : (video ? 'video' : 'voice');
    meetingStatus.textContent = 'Ruxsat so‘ralmoqda...';
    try {
        if (screen) {
            if (!window.isSecureContext) {
                throw new Error('HTTPS yoki localhost kerak.');
            }
            if (!navigator.mediaDevices || typeof navigator.mediaDevices.getDisplayMedia !== 'function') {
                throw new Error('Bu brauzer ekran ulashishni qo‘llamaydi.');
            }
            screenStream = await navigator.mediaDevices.getDisplayMedia({
                video: { frameRate: { ideal: 30, max: 60 } },
                audio: false
            });
            localVideo.srcObject = screenStream;
            meetingStatus.textContent = 'Ekran ulashilmoqda';
            screenStream.getVideoTracks()[0]?.addEventListener('ended', () => {
                meetingStatus.textContent = 'Ekran ulashish to‘xtatildi';
                meetingStage.dataset.mode = 'screen-ended';
            });
        } else {
            if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
                throw new Error('Bu brauzer kamera/mikrofonni qo‘llamaydi.');
            }
            mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true, video });
            localVideo.srcObject = mediaStream;
            await localVideo.play().catch(() => {});
            meetingStatus.textContent = video ? 'Video qo‘ng‘iroq faol' : 'Ovozli qo‘ng‘iroq faol';
        }
    } catch (error) {
        const denied = error?.name === 'NotAllowedError';
        const cancelled = error?.name === 'NotFoundError' || error?.name === 'AbortError';
        meetingStatus.textContent = denied
            ? 'Ekran/kamera ruxsati berilmadi.'
            : cancelled
                ? 'Ekran tanlash bekor qilindi.'
                : (error?.message || 'Media ulanmadi.');
        setTimeout(() => {
            if (meetingStatus.textContent.includes('Media') || meetingStatus.textContent.includes('ruxsati') || meetingStatus.textContent.includes('kerak') || meetingStatus.textContent.includes('qo‘llamaydi') || meetingStatus.textContent.includes('bekor')) {
                meetingStage.hidden = true;
                document.getElementById('view-chat')?.classList.remove('meeting-active');
            }
        }, 2200);
    }
}

document.getElementById('startMeetingCall')?.addEventListener('click', () => startMeeting({ video: true }));
document.getElementById('shareScreen')?.addEventListener('click', () => startMeeting({ video: true, screen: true }));

toggleMic?.addEventListener('click', () => {
    const tracks = mediaStream?.getAudioTracks() || [];
    if (tracks.length) tracks.forEach((track) => { track.enabled = !track.enabled; });
    if (tracks.length) toggleMic.classList.toggle('off', !tracks[0].enabled);
});

toggleCamera?.addEventListener('click', () => {
    const tracks = mediaStream?.getVideoTracks() || [];
    if (tracks.length) tracks.forEach((track) => { track.enabled = !track.enabled; });
    if (tracks.length) toggleCamera.classList.toggle('off', !tracks[0].enabled);
});

leaveMeeting?.addEventListener('click', () => {
    mediaStream?.getTracks().forEach((track) => track.stop());
    screenStream?.getTracks().forEach((track) => track.stop());
    mediaStream = null;
    screenStream = null;
    localVideo.srcObject = null;
    meetingStage.hidden = true;
    document.getElementById('view-chat')?.classList.remove('meeting-active');
});

chatAttachBtn?.addEventListener('click', () => chatFileInput.click());
chatFileInput?.addEventListener('change', () => {
    const file = chatFileInput.files?.[0];
    if (file) appendChatMessage(`📎 Biriktirma: ${file.name} (${Math.ceil(file.size / 1024)} KB)`, accountInfo());
});

async function uploadServerFile(kind, inputId, statusId) {
    const input = document.getElementById(inputId);
    const status = document.getElementById(statusId);
    const file = input?.files?.[0];
    if (!file) {
        status.textContent = 'Avval faylni tanlang.';
        return;
    }

    status.textContent = 'Yuklanmoqda...';
    const formData = new FormData();
    formData.append(kind, file);
    try {
        const response = await fetch(`http://localhost:4000/api/uploads/${kind}`, { method: 'POST', body: formData });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Yuklash xatosi.');
        status.textContent = `${result.name} serverga yuklandi.`;
        input.value = '';
        refreshFileLibrary(kind);
    } catch (error) {
        status.textContent = error.message || 'Server bilan aloqa yo‘q.';
    }
}

document.getElementById('pluginUploadBtn')?.addEventListener('click', () => {
    uploadServerFile('plugin', 'pluginUploadInput', 'pluginUploadStatus');
});

document.getElementById('packUploadBtn')?.addEventListener('click', () => {
    uploadServerFile('pack', 'packUploadInput', 'packUploadStatus');
});

async function refreshFileLibrary(kind) {
    const library = document.getElementById(`${kind}Library`);
    if (!library) return;
    library.querySelectorAll('.file-library-item').forEach((item) => item.remove());
    try {
        const response = await fetch(`http://localhost:4000/api/uploads/${kind}`);
        const files = await response.json();
        if (!response.ok) throw new Error('Fayllar ro‘yxatini olishda xato.');
        if (!files.length) {
            const empty = document.createElement('div');
            empty.className = 'file-library-item';
            empty.textContent = 'Hozircha yuklangan fayl yo‘q.';
            library.appendChild(empty);
            return;
        }
        files.forEach((file) => {
            const item = document.createElement('div');
            item.className = 'file-library-item';
            const name = file.filename.replace(/^\d+-/, '');
            item.innerHTML = `<span></span><a target="_blank" rel="noopener">Yuklab olish</a>`;
            item.querySelector('span').textContent = name;
            item.querySelector('a').href = `http://localhost:4000${file.url}`;
            library.appendChild(item);
        });
    } catch (error) {
        const failed = document.createElement('div');
        failed.className = 'file-library-item';
        failed.textContent = error.message || 'Server bilan aloqa yo‘q.';
        library.appendChild(failed);
    }
}

document.getElementById('pluginLibraryRefresh')?.addEventListener('click', () => refreshFileLibrary('plugin'));
document.getElementById('packLibraryRefresh')?.addEventListener('click', () => refreshFileLibrary('pack'));
refreshFileLibrary('plugin');
refreshFileLibrary('pack');

// Support
const supportForm = document.getElementById('supportForm');
const supportTopic = document.getElementById('supportTopic');
const supportText = document.getElementById('supportText');
const supportStatus = document.getElementById('supportStatus');

supportForm.addEventListener('submit', (event) => {
    event.preventDefault();
    supportStatus.textContent = `"${supportTopic.value.trim()}" mavzusidagi murojaat qabul qilindi.`;
    supportForm.reset();
});

// Sessiyani yakunlash
const lockDesktopBtn = document.getElementById('lockDesktopBtn');
lockDesktopBtn.addEventListener('click', () => {
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    window.location.replace('login.html');
});

// Private qismdan YouTube videolarini boshqarish
const SHARED_VIDEO_KEY = 'slayerteams_yt_videos_v1';
const fallbackVideos = [
    {
        id: 'dQw4w9WgXcQ',
        title: 'SlayerTeams — 2027 Mavsum Treyleri',
        category: 'AI Video',
        desc: 'Jamoamizning yangi loyihalari, pluginlar va vizual uslubi taqdimoti.'
    }
];

function parseYouTubeVideoId(rawUrl) {
    try {
        const url = new URL(rawUrl.trim());
        const host = url.hostname.replace(/^www\./, '');

        if (host === 'youtu.be') {
            const id = url.pathname.split('/').filter(Boolean)[0];
            return id && /^[A-Za-z0-9_-]{6,20}$/.test(id) ? id : null;
        }

        if (host === 'youtube.com' || host === 'm.youtube.com') {
            if (url.pathname === '/watch') {
                const v = url.searchParams.get('v');
                return v && /^[A-Za-z0-9_-]{6,20}$/.test(v) ? v : null;
            }
            const parts = url.pathname.split('/').filter(Boolean);
            if ((parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') && parts[1]) {
                return /^[A-Za-z0-9_-]{6,20}$/.test(parts[1]) ? parts[1] : null;
            }
        }
        return null;
    } catch {
        return null;
    }
}

function getSharedVideos() {
    try {
        const parsed = JSON.parse(localStorage.getItem(SHARED_VIDEO_KEY) || 'null');
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {
        // ignore storage errors
    }
    return [...fallbackVideos];
}

function setSharedVideos(list) {
    try {
        localStorage.setItem(SHARED_VIDEO_KEY, JSON.stringify(list));
    } catch {
        // ignore storage errors
    }
}

const adminVideoForm = document.getElementById('adminVideoForm');
const adminVideoTitle = document.getElementById('adminVideoTitle');
const adminVideoUrl = document.getElementById('adminVideoUrl');
const adminVideoCat = document.getElementById('adminVideoCat');
const adminVideoDesc = document.getElementById('adminVideoDesc');
const adminVideoStatus = document.getElementById('adminVideoStatus');
const adminVideoList = document.getElementById('adminVideoList');

function renderAdminVideos() {
    if (!adminVideoList) return;
    const list = getSharedVideos();
    adminVideoList.innerHTML = '';

    list.forEach((vid, idx) => {
        const row = document.createElement('div');
        row.className = 'admin-video-row';

        const meta = document.createElement('div');
        meta.className = 'admin-video-meta';

        const strong = document.createElement('strong');
        strong.textContent = vid.title;

        const span = document.createElement('span');
        span.textContent = `${vid.category} • youtube.com/watch?v=${vid.id}`;

        meta.appendChild(strong);
        meta.appendChild(span);

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'remove-btn';
        delBtn.setAttribute('aria-label', 'Videoni o‘chirish');
        delBtn.textContent = '×';
        delBtn.addEventListener('click', () => {
            const updated = getSharedVideos();
            if (updated.length <= 1) return;
            updated.splice(idx, 1);
            setSharedVideos(updated);
            renderAdminVideos();
        });

        row.appendChild(meta);
        if (list.length > 1) {
            row.appendChild(delBtn);
        }
        adminVideoList.appendChild(row);
    });
}

if (adminVideoForm) {
    adminVideoForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const title = adminVideoTitle ? adminVideoTitle.value.trim() : '';
        const url = adminVideoUrl ? adminVideoUrl.value.trim() : '';
        const category = adminVideoCat ? adminVideoCat.value : 'AI Video';
        const desc = adminVideoDesc && adminVideoDesc.value.trim()
            ? adminVideoDesc.value.trim()
            : 'SlayerTeams admin tomonidan qo‘shilgan YouTube video.';
        const videoId = parseYouTubeVideoId(url);

        if (!title || !videoId) {
            if (adminVideoStatus) {
                adminVideoStatus.style.color = '#f87171';
                adminVideoStatus.textContent = 'To‘g‘ri YouTube havolasi (watch, youtu.be yoki shorts) kiriting.';
            }
            return;
        }

        const updated = [{ id: videoId, title, category, desc }, ...getSharedVideos()];
        setSharedVideos(updated);
        renderAdminVideos();
        adminVideoForm.reset();

        if (adminVideoStatus) {
            adminVideoStatus.style.color = '#4ade80';
            adminVideoStatus.textContent = `"${title}" videosi saqlandi va public Videolar bo‘limiga qo‘shildi.`;
        }
    });
}

renderAdminVideos();

// 1. RGB Gradient Generator metodi
function generateRgbGradient(text, startHex, endHex) {
    const cleanText = text || 'SlayerTeams';
    const parseHex = (h) => {
        const n = parseInt(h.replace('#', ''), 16);
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    };
    const toHex = (r, g, b) =>
        '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

    const [r1, g1, b1] = parseHex(startHex);
    const [r2, g2, b2] = parseHex(endHex);
    const len = Math.max(1, cleanText.length - 1);

    let hexResult = '';
    for (let i = 0; i < cleanText.length; i++) {
        const t = i / len;
        const hex = toHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
        const bukCode = '&' + hex.replace('#', '').split('').join('&');
        hexResult += `${bukCode}${cleanText[i]}`;
    }
    return `MiniMessage:\n<gradient:${startHex}:${endHex}>${cleanText}</gradient>\n\nHex:\n${hexResult}`;
}

const rgbStartEl = document.getElementById('rgbStart');
const rgbEndEl = document.getElementById('rgbEnd');
const rgbTextEl = document.getElementById('rgbText');
const runRgbBtn = document.getElementById('runRgbBtn');
const rgbOutputEl = document.getElementById('rgbOutput');

function syncRgbTool() {
    if (!rgbOutputEl) return;
    rgbOutputEl.textContent = generateRgbGradient(rgbTextEl.value, rgbStartEl.value, rgbEndEl.value);
}
if (runRgbBtn) {
    runRgbBtn.addEventListener('click', syncRgbTool);
    [rgbStartEl, rgbEndEl, rgbTextEl].forEach((el) => el && el.addEventListener('input', syncRgbTool));
    syncRgbTool();
}

// 2. DeluxeMenus Menu Builder metodi
function buildDeluxeMenuYaml(title, rows, cmd) {
    const safeRows = Math.max(1, Math.min(6, Number(rows) || 3));
    const size = safeRows * 9;
    const cleanCmd = (cmd || 'menu').replace(/^\//, '').trim();
    const centerSlot = Math.floor(size / 2);

    return `menu_title: '${title.replace(/'/g, "''")}'
size: ${size}
open_command:
  - ${cleanCmd}
open_requirement:
  requirements:
    permission:
      type: has permission
      permission: slayerteams.menu.${cleanCmd}
      deny_commands:
        - '[message] &cBu menyuni ochishga ruxsat yoq!'
items:
  action_item:
    material: DIAMOND_SWORD
    slot: ${centerSlot}
    display_name: '&e&l${title.replace(/'/g, "''")}'
    lore:
      - '&7Buyruq: &f/${cleanCmd}'
      - '&aBosish uchun bosing!'
    left_click_commands:
      - '[player] ${cleanCmd}'
      - '[close]'`;
}

const dmTitleEl = document.getElementById('dmTitle');
const dmRowsEl = document.getElementById('dmRows');
const dmCmdEl = document.getElementById('dmCmd');
const runDmBtn = document.getElementById('runDmBtn');
const dmOutputEl = document.getElementById('dmOutput');

function syncDmTool() {
    if (!dmOutputEl) return;
    dmOutputEl.textContent = buildDeluxeMenuYaml(dmTitleEl.value, dmRowsEl.value, dmCmdEl.value);
}
if (runDmBtn) {
    runDmBtn.addEventListener('click', syncDmTool);
    syncDmTool();
}

// 3. Hologram Creator metodi
function buildHologramCommands(name, linesRaw) {
    const holoId = (name || 'slayer_holo').trim().replace(/\s+/g, '_').toLowerCase();
    const lines = (linesRaw || '').split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) lines.push('&eSlayerTeams Hologram');

    const cmds = [`/dh create ${holoId} ${lines[0]}`];
    for (let i = 1; i < lines.length; i++) {
        cmds.push(`/dh addline ${holoId} ${lines[i]}`);
    }
    return cmds.join('\n');
}

const holoNameEl = document.getElementById('holoName');
const holoLinesEl = document.getElementById('holoLines');
const runHoloBtn = document.getElementById('runHoloBtn');
const holoOutputEl = document.getElementById('holoOutput');

function syncHoloTool() {
    if (!holoOutputEl) return;
    holoOutputEl.textContent = buildHologramCommands(holoNameEl.value, holoLinesEl.value);
}
if (runHoloBtn) {
    runHoloBtn.addEventListener('click', syncHoloTool);
    syncHoloTool();
}

// 4. MOTD Creator metodi
function buildMotdConfig(line1, line2) {
    const pad = (str, width = 44) => {
        const clean = str.trim();
        const spaces = Math.max(0, Math.floor((width - clean.length) / 2));
        return ' '.repeat(spaces) + clean;
    };
    const l1 = pad(line1 || 'SLAYERTEAMS');
    const l2 = pad(line2 || 'Minecraft Server');
    return `motd=&6&l${l1}\\n&e${l2}`;
}

const motdLine1El = document.getElementById('motdLine1');
const motdLine2El = document.getElementById('motdLine2');
const runMotdBtn = document.getElementById('runMotdBtn');
const motdOutputEl = document.getElementById('motdOutput');

function syncMotdTool() {
    if (!motdOutputEl) return;
    motdOutputEl.textContent = buildMotdConfig(motdLine1El.value, motdLine2El.value);
}
if (runMotdBtn) {
    runMotdBtn.addEventListener('click', syncMotdTool);
    syncMotdTool();
}

// 5. SmallCaps & Bold Text Generator metodi
const SMALLCAPS_MAP = {
    a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ꜰ', g: 'ɢ', h: 'ʜ', i: 'ɪ',
    j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ǫ', r: 'ʀ',
    s: 'ꜱ', t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ'
};

function transformStyledText(text, mode) {
    const base = text || 'SlayerTeams';
    const sc = base.toLowerCase().split('').map((ch) => SMALLCAPS_MAP[ch] || ch).join('');
    if (mode === 'smallcaps') return sc;
    if (mode === 'bold') return `&l${base}`;
    return `&l${sc}`;
}

const styleInputEl = document.getElementById('styleInput');
const styleModeEl = document.getElementById('styleMode');
const runStyleBtn = document.getElementById('runStyleBtn');
const styleOutputEl = document.getElementById('styleOutput');

function syncStyleTool() {
    if (!styleOutputEl) return;
    styleOutputEl.textContent = transformStyledText(styleInputEl.value, styleModeEl.value);
}
if (runStyleBtn) {
    runStyleBtn.addEventListener('click', syncStyleTool);
    syncStyleTool();
}

// 6. YML Fixer & Muammoni topish metodi
function fixAndDiagnoseYml(rawYml) {
    const issues = [];
    let fixed = rawYml || '';

    if (/\t/.test(fixed)) {
        issues.push('• TAB belgisi topildi -> 2 ta probelga almashtirildi.');
        fixed = fixed.replace(/\t/g, '  ');
    }
    if (/,\]/.test(fixed)) {
        issues.push('• Massiv oxirida ortiqcha vergul (,]) topildi -> tozalandi.');
        fixed = fixed.replace(/,(\s*\])/g, '$1');
    }
    const lines = fixed.split('\n').map((line) => {
        const singleQuotes = (line.match(/'/g) || []).length;
        if (singleQuotes % 2 !== 0) {
            issues.push(`• Yopilmagan bittalik qo‘shtirnoq (') qatorda aniqlandi: ${line.trim()}`);
            return line + "'";
        }
        return line;
    });
    fixed = lines.join('\n');

    if (!issues.length) {
        issues.push('• Sintaksis xatosi topilmadi. YAML tuzilmasi toza.');
    }

    return `TOPILGAN MUAMMOLAR:\n${issues.join('\n')}\n\nTUZATILGAN YAML:\n${fixed}`;
}

const ymlInputEl = document.getElementById('ymlInput');
const runYmlFixBtn = document.getElementById('runYmlFixBtn');
const ymlOutputEl = document.getElementById('ymlOutput');

function syncYmlTool() {
    if (!ymlOutputEl) return;
    ymlOutputEl.textContent = fixAndDiagnoseYml(ymlInputEl.value);
}
if (runYmlFixBtn) {
    runYmlFixBtn.addEventListener('click', syncYmlTool);
    syncYmlTool();
}

// 150 ta katta vazifali karta va metodlar generatori
const CATEGORIES_150 = [
    'Plugins & API',
    'GUI & Menus',
    'Performance & TPS',
    'Permissions & Ranks',
    'Economy & Crates',
    'World & Regions',
    'YAML & Config Fixer',
    'Security & AntiCheat',
    'Proxy & Network',
    'Media, MOTD & Text'
];

const CORE_METHODS_POOL = [
    {
        name: 'buildCommandSkeleton',
        title: 'Bukkit / Paper Command Executor',
        desc: 'Sub-buyruqlar, permission va tab-completion bilan tayyor komanda sinfini yaratadi.',
        run: (p) => `// Command: /${p || 'slayer'}\nif (!sender.hasPermission("slayer.${p || 'slayer'}.use")) return true;\nsender.sendMessage("§e[SlayerTeams] §f/${p || 'slayer'} bajarildi!");`
    },
    {
        name: 'generateGuiTemplate',
        title: 'Chest / Hopper GUI Builder',
        desc: 'Slotlar, dekorativ panellar va klik hodisalari uchun menyu konfiguratsiyasini chiqaradi.',
        run: (p) => `menu:\n  title: "&6${p || 'Slayer GUI'}"\n  rows: 4\n  fill_empty: BLACK_STAINED_GLASS_PANE\n  click_sound: UI_BUTTON_CLICK`
    },
    {
        name: 'optimizeChunkAndTps',
        title: 'TPS & Entity Tick Optimizer',
        desc: 'Chunk yuklamasi, entity aktivatsiya masofasi va Paper/Purpur tavsiyalarini chiqaradi.',
        run: (p) => `[TPS Audit :: ${p || 'survival'}]\n- simulation-distance: 6\n- view-distance: 8\n- hopper.ticks-per.transfer: 8\n- Tavsiya: /spark profiler --timeout 60`
    },
    {
        name: 'buildLuckPermsTrack',
        title: 'LuckPerms Rank & Track Generator',
        desc: 'Guruhlar iyerarxiyasi, prefiks va promote/demote buyruqlarini tuzadi.',
        run: (p) => `/lp creategroup ${p || 'vip'}\n/lp group ${p || 'vip'} meta setprefix 50 "&6[VIP] &f"\n/lp createtrack slayer_ranks\n/lp track slayer_ranks append default ${p || 'vip'}`
    },
    {
        name: 'createCrateAndEconomyRule',
        title: 'Keyslar & Iqtisodiyot Moduli',
        desc: 'Kalit, mukofot ehtimolligi va balans o‘tkazish qoidalarini shakllantiradi.',
        run: (p) => `crate_id: "${p || 'mythic_key'}"\nrewards:\n  - item: NETHERITE_INGOT, chance: 15%, amount: 2\n  - money: 5000, chance: 45%`
    },
    {
        name: 'generateRegionGuardPlan',
        title: 'WorldGuard / Spawn Himoya Rejasi',
        desc: 'Hudud bayroqlari (flags), PvP va blok buzish cheklovlarini tayyorlaydi.',
        run: (p) => `/rg define ${p || 'spawn_zone'}\n/rg flag ${p || 'spawn_zone'} pvp deny\n/rg flag ${p || 'spawn_zone'} block-break deny\n/rg flag ${p || 'spawn_zone'} mob-spawning deny`
    },
    {
        name: 'scanConfigConflicts',
        title: 'Config & Plugin Conflict Scanner',
        desc: 'Takrorlangan buyruqlar, portlar va YAML kalit xatolarini tekshirish rejasi.',
        run: (p) => `[Diagnostika :: ${p || 'plugins'}]\n1. plugins/ tekshirilmoqda...\n2. Takroriy /spawn yoki /home buyruqlarini qidiring\n3. latest.log ichida Caused by: satrlarini tekshiring`
    },
    {
        name: 'hardenServerSecurity',
        title: 'Server Xavfsizlik & Anti-Exploit',
        desc: 'NBT crash, rcon/port himoyasi va OP nazorati uchun tekshiruv ro‘yxati.',
        run: (p) => `[Security Check :: ${p || 'core'}]\n- enforce-secure-profile: true\n- OP ro‘yxatini tekshiring (/op list)\n- Noma’lum .jar fayllarni o‘chiring`
    },
    {
        name: 'configureProxyRoute',
        title: 'Velocity / BungeeCord Server Marshruti',
        desc: 'Backend serverlar o‘rtasida yo‘naltirish va onlayn balansi sozlamasi.',
        run: (p) => `[Proxy Route -> ${p || 'lobby'}]\ntarget_server: ${p || 'lobby'}\nfallback_server: fallback\nplayer_info_forwarding: MODERN`
    },
    {
        name: 'formatBroadcastBanner',
        title: 'ActionBar / BossBar / Title Generator',
        desc: 'E’lonlar uchun ActionBar, Title va BossBar formatini yaratadi.',
        run: (p) => `actionbar: "&e&lSLAYERTEAMS &8» &f${p || 'Yangi event boshlandi!'}"\ntitle:\n  fade_in: 10\n  stay: 60\n  fade_out: 20`
    }
];

function numLabelText(n) {
    return `#${String(n).padStart(3, '0')}`;
}

const CARDS_150 = Array.from({ length: 150 }, (_, index) => {
    const num = index + 1;
    const cat = CATEGORIES_150[index % CATEGORIES_150.length];
    const base = CORE_METHODS_POOL[index % CORE_METHODS_POOL.length];
    const methodName = `${base.name}_${String(num).padStart(3, '0')}`;
    const title = `${base.title} #${num}`;
    const desc = `${cat}: ${base.desc}`;

    return {
        id: num,
        numLabel: numLabelText(num),
        cat,
        title,
        desc,
        methodName,
        run: (param) => `// [${numLabelText(num)} • ${cat}]\n// Metod: ${methodName}(param = "${param || 'default'}")\n${base.run(param)}`
    };
});

const cards150Grid = document.getElementById('cards150Grid');
const toolSearchInput = document.getElementById('toolSearchInput');
const toolCategoryFilter = document.getElementById('toolCategoryFilter');
const toolsCounter = document.getElementById('toolsCounter');
const toolCardOverlay = document.getElementById('toolCardOverlay');
const closeToolMenuBtn = document.getElementById('closeToolMenuBtn');
const toolMenuCategory = document.getElementById('toolMenuCategory');
const toolMenuTitle = document.getElementById('toolMenuTitle');
const toolMenuDescription = document.getElementById('toolMenuDescription');
const toolMenuMethod = document.getElementById('toolMenuMethod');
const toolMenuParam = document.getElementById('toolMenuParam');
const toolMenuPresets = document.getElementById('toolMenuPresets');
const toolMenuGenerate = document.getElementById('toolMenuGenerate');
const toolMenuCopy = document.getElementById('toolMenuCopy');
const toolMenuDownload = document.getElementById('toolMenuDownload');
const toolMenuOutput = document.getElementById('toolMenuOutput');
const toolMenuGuide = document.getElementById('toolMenuGuide');

let selectedCardObj = CARDS_150[0];

const categoryPresets = {
    'Plugins & API': ['core', 'slayer', 'homes', 'ranks'],
    'GUI & Menus': ['main', 'shop', 'spawn', 'admin'],
    'Performance & TPS': ['survival', 'lobby', 'skyblock', 'proxy'],
    'Permissions & Ranks': ['vip', 'mvp', 'staff', 'default'],
    'Economy & Crates': ['mythic', 'daily', 'vote', 'spawn'],
    'World & Regions': ['spawn', 'pvp', 'shop', 'arena'],
    'YAML & Config Fixer': ['config.yml', 'menu.yml', 'settings.yml', 'latest.log'],
    'Security & AntiCheat': ['core', 'rcon', 'network', 'ops'],
    'Proxy & Network': ['lobby', 'survival', 'skyblock', 'fallback'],
    'Media, MOTD & Text': ['SLAYERTEAMS', 'NEW EVENT', 'VIP', 'SERVER']
};

function generateToolOutput(card = selectedCardObj) {
    if (!card || !toolMenuOutput) return;
    toolMenuOutput.textContent = card.run(toolMenuParam ? toolMenuParam.value.trim() : '');
}

function openToolCardMenu(card) {
    selectedCardObj = card;
    toolMenuCategory.textContent = `${card.numLabel} • ${card.cat}`;
    toolMenuTitle.textContent = card.title.replace(/ #\d+$/, '');
    toolMenuDescription.textContent = card.desc.replace(`${card.cat}: `, '');
    toolMenuMethod.textContent = `method: ${card.methodName}()`;
    toolMenuParam.value = '';
    toolMenuPresets.innerHTML = (categoryPresets[card.cat] || ['default', 'survival', 'lobby'])
        .map((preset) => `<button type="button" data-preset="${preset}">${preset}</button>`)
        .join('');
    toolMenuGuide.innerHTML = `
        <ol>
            <li>Parametr maydoniga kerakli server, hudud, guruh yoki fayl nomini kiriting.</li>
            <li><b>Natija yaratish</b> tugmasini bosib undan foydalanish uchun tayyor shablonni oling.</li>
            <li>Natijani nusxalang yoki saqlang; serverga qo‘llashdan oldin zaxira oling.</li>
        </ol>
        <p><b>Eng kerakli:</b> parametrni to‘g‘ri kiriting, natijani tekshirib, keyin server yoki konfiguratsiyaga qo‘llang.</p>
    `;
    generateToolOutput(card);
    toolCardOverlay.classList.add('open');
    toolCardOverlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('tool-menu-active');
    render150Cards();
    setTimeout(() => toolMenuParam.focus(), 80);
}

function closeToolCardMenu() {
    toolCardOverlay.classList.remove('open');
    toolCardOverlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('tool-menu-active');
}

function render150Cards() {
    if (!cards150Grid) return;
    const query = (toolSearchInput ? toolSearchInput.value : '').trim().toLowerCase();
    const catFilter = toolCategoryFilter ? toolCategoryFilter.value : 'ALL';

    const filtered = CARDS_150.filter((c) => {
        const matchesCat = catFilter === 'ALL' || c.cat === catFilter;
        const matchesQuery =
            !query ||
            c.title.toLowerCase().includes(query) ||
            c.desc.toLowerCase().includes(query) ||
            c.methodName.toLowerCase().includes(query) ||
            c.numLabel.includes(query);
        return matchesCat && matchesQuery;
    });

    if (toolsCounter) {
        toolsCounter.textContent = `${filtered.length} / 150 karta`;
    }

    cards150Grid.innerHTML = '';
    filtered.forEach((card) => {
        const div = document.createElement('article');
        div.className = `mc-tool-card${selectedCardObj && selectedCardObj.id === card.id ? ' selected' : ''}`;
        div.setAttribute('role', 'button');
        div.setAttribute('tabindex', '0');
        div.innerHTML = `
            <div class="mc-card-top">
                <span class="mc-card-num">${card.numLabel}</span>
                <span class="mc-card-cat">${card.cat}</span>
            </div>
            <h5>${card.title}</h5>
            <p>${card.desc}</p>
            <div class="mc-method-badge">fn ${card.methodName}()</div>
        `;
        div.addEventListener('click', () => openToolCardMenu(card));
        div.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                openToolCardMenu(card);
            }
        });
        cards150Grid.appendChild(div);
    });
}

if (toolSearchInput) toolSearchInput.addEventListener('input', render150Cards);
if (toolCategoryFilter) toolCategoryFilter.addEventListener('change', render150Cards);

closeToolMenuBtn?.addEventListener('click', closeToolCardMenu);
toolCardOverlay?.addEventListener('click', (event) => {
    if (event.target === toolCardOverlay) closeToolCardMenu();
});
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeToolCardMenu();
});

toolMenuPresets?.addEventListener('click', (event) => {
    const preset = event.target.closest('[data-preset]');
    if (!preset) return;
    toolMenuParam.value = preset.dataset.preset;
    generateToolOutput();
});

toolMenuParam?.addEventListener('input', () => generateToolOutput(selectedCardObj));
toolMenuGenerate?.addEventListener('click', () => generateToolOutput(selectedCardObj));

toolMenuCopy?.addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(toolMenuOutput.textContent || '');
        toolMenuCopy.textContent = 'Nusxalandi';
        setTimeout(() => { toolMenuCopy.textContent = 'Nusxalash'; }, 1200);
    } catch {
        toolMenuCopy.textContent = 'Nusxalanmadi';
    }
});

toolMenuDownload?.addEventListener('click', () => {
    const blob = new Blob([toolMenuOutput.textContent || ''], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedCardObj.methodName}.txt`;
    link.click();
    URL.revokeObjectURL(url);
});

document.querySelectorAll('[data-tool-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('[data-tool-tab]').forEach((item) => item.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById('toolTabWork').classList.toggle('active', tab.dataset.toolTab === 'work');
        document.getElementById('toolTabGuide').classList.toggle('active', tab.dataset.toolTab === 'guide');
    });
});

if (cards150Grid) render150Cards();
