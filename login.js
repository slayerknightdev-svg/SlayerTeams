const loginForm = document.getElementById('loginForm');
const passwordInput = document.getElementById('password');
const togglePassBtn = document.getElementById('togglePass');
const loginMessage = document.getElementById('loginMessage');

const ACCESS_PASSWORDS = {
    admin: 'SlayerAdmin2026!',
    'dev-akmal': 'AkmalDev2026!',
    'dev-timur': 'TimurDev2026!'
};
const AUTH_SESSION_KEY = 'slayer_desktop_auth';
const ACCOUNT_SESSION_KEY = 'slayer_desktop_account';

togglePassBtn.addEventListener('click', () => {
    const isHidden = passwordInput.type === 'password';
    passwordInput.type = isHidden ? 'text' : 'password';
    togglePassBtn.setAttribute('aria-label', isHidden ? 'Parolni yashirish' : 'Parolni ko‘rsatish');
});

loginForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const password = passwordInput.value.trim();
    const account = loginForm.querySelector('input[name="account"]:checked')?.value;
    const expectedPassword = ACCESS_PASSWORDS[account];

    if (!password) {
        loginMessage.classList.remove('success');
        loginMessage.textContent = 'Iltimos, parolni kiriting.';
        return;
    }

    if (password !== expectedPassword) {
        sessionStorage.removeItem(AUTH_SESSION_KEY);
        sessionStorage.removeItem(ACCOUNT_SESSION_KEY);
        loginMessage.classList.remove('success');
        loginMessage.textContent = 'Parol noto‘g‘ri.';
        return;
    }

    sessionStorage.setItem(AUTH_SESSION_KEY, 'granted');
    sessionStorage.setItem(ACCOUNT_SESSION_KEY, account);
    loginMessage.classList.add('success');
    loginMessage.textContent = 'Parol to‘g‘ri! Ish stoliga o‘tilmoqda...';

    setTimeout(() => {
        window.location.href = 'desktop.html';
    }, 600);
});
