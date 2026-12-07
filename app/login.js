/* post-for-you — login (redesign)
   Preserved from the original:
   - fields [name=user] / [name=pass], button [name=submit]
   - POST ./login.php with user + pass
   - on success stores token + username in localStorage and goes to index.html
   - if a token already exists, goes straight to index.html
   Changed: typo in the error message fixed, inline error shown when present,
   and a "view demo" link that opens the feed in demo mode (no backend needed). */

const username = document.querySelector('[name=user]');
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
    if (!username.value.trim() || !password.value) {
        showError('Preencha usuário e senha.');
        return;
    }
    submit.disabled = true;

    var params = new URLSearchParams();
    params.append('user', username.value);
    params.append('pass', password.value);
    axios.post('./login.php', params).then(
        res => {
            const data = res.data;

            localStorage.setItem('token', data.token);
            localStorage.setItem('user', data.username);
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
