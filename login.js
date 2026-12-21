const loginForm = document.getElementById('loginForm');
const passwordInput = document.getElementById('password');
const togglePassBtn = document.getElementById('togglePass');
const loginMessage = document.getElementById('loginMessage');

// Admin bergan parol (o'zingizga moslab o'zgartiring)
const ACCESS_PASSWORD = 'SlayerAdmin2026!';
const AUTH_SESSION_KEY = 'slayer_desktop_auth';

togglePassBtn.addEventListener('click', () => {
    const isHidden = passwordInput.type === 'password';
    passwordInput.type = isHidden ? 'text' : 'password';
    togglePassBtn.textContent = isHidden ? 'Yashirish' : 'Ko‘rish';
});

loginForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const password = passwordInput.value.trim();

    if (!password) {
        loginMessage.classList.remove('success');
        loginMessage.textContent = 'Iltimos, parolni kiriting.';
        return;
    }

    if (password !== ACCESS_PASSWORD) {
        sessionStorage.removeItem(AUTH_SESSION_KEY);
        loginMessage.classList.remove('success');
        loginMessage.textContent = 'Parol noto‘g‘ri.';
        return;
    }

    sessionStorage.setItem(AUTH_SESSION_KEY, 'granted');
    loginMessage.classList.add('success');
    loginMessage.textContent = 'Parol to‘g‘ri! Ish stoliga o‘tilmoqda...';

    setTimeout(() => {
        window.location.href = 'desktop.html';
    }, 600);
});
