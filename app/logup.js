/* post-for-you — signup (redesign)
   Preserved from the original:
   - fields [name=user] / [name=email] / [name=pass], button [name=submit]
   - POST ./logup.php with user + pass + email
   - on success stores token + user in localStorage and goes to index.html
   - if a token already exists, goes straight to index.html
   Changed: typo in the error message fixed, inline error shown when present,
   and a "view demo" link that opens the feed in demo mode (no backend needed). */

const username = document.querySelector('[name=user]');
const email = document.querySelector('[name=email]');
const password = document.querySelector('[name=pass]');
const submit = document.querySelector('[name=submit]');
const errorBox = document.querySelector('.auth-error');
const demoLink = document.getElementById('demo-login');

const token = localStorage.getItem('token');

if (token) {
    window.location = './index.html';
}

function showError(msg) {
    if (errorBox) {
        errorBox.textContent = msg;
        errorBox.classList.add('show');
    } else {
        alert(msg);
    }
}

submit.onclick = () => {
    if (!username.value.trim() || !password.value || !email.value.trim()) {
        showError('Preencha usuário, e-mail e senha.');
        return;
    }
    submit.disabled = true;

    var params = new URLSearchParams();
    params.append('user', username.value);
    params.append('pass', password.value);
    params.append('email', email.value);
    axios.post('./logup.php', params).then(
        res => {
            const data = res.data;

            localStorage.setItem('token', data.token);
            localStorage.setItem('user', data.user);
            localStorage.removeItem('pfy_demo');

            window.location = './index.html';
        }
    ).catch(
        err => {
            submit.disabled = false;
            showError('Algo deu errado, tente novamente. Verifique se o servidor PHP está no ar.');
        }
    );
};

if (demoLink) {
    demoLink.addEventListener('click', () => {
        localStorage.setItem('pfy_demo', '1');
        localStorage.setItem('user', 'danilo');
        window.location = './index.html';
    });
}
