// ─────────────────────────
// auth.js – Autenticação via API
// ─────────────────────────

document.getElementById('login-form').addEventListener('submit', async function(e) {
    e.preventDefault();

    const email    = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const errorMsg = document.getElementById('login-error');

    try {
        const res = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (data.ok) {
            sessionStorage.setItem('loggedUser', JSON.stringify(data.user));
            document.getElementById('login-screen').classList.add('hidden');
            document.getElementById('main-screen').classList.remove('hidden');
            errorMsg.style.display = 'none';

            if (typeof window.updateDashboard === 'function') {
                window.updateDashboard();
            }
        } else {
            errorMsg.style.display = 'block';
        }
    } catch (err) {
        console.error('[auth]', err);
        errorMsg.style.display = 'block';
    }
});

document.getElementById('logout-btn').addEventListener('click', function() {
    sessionStorage.removeItem('loggedUser');
    location.reload();
});

// Verifica sessão ao carregar
window.addEventListener('load', () => {
    const loggedUser = sessionStorage.getItem('loggedUser');
    if (loggedUser) {
        document.getElementById('login-screen').classList.add('hidden');
        document.getElementById('main-screen').classList.remove('hidden');
        if (typeof window.updateDashboard === 'function') {
            window.updateDashboard();
        }
    }
});
