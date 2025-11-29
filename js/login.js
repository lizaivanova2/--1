// Переключение между вкладками
document.addEventListener('DOMContentLoaded', function() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const forms = document.querySelectorAll('.auth-form');

    tabButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const targetTab = this.getAttribute('data-tab');

            // Удаляем активный класс у всех кнопок и форм
            tabButtons.forEach(b => b.classList.remove('active'));
            forms.forEach(f => f.classList.remove('active'));

            // Добавляем активный класс выбранным элементам
            this.classList.add('active');
            document.getElementById(targetTab + 'Form').classList.add('active');
        });
    });

    // Обработка формы входа
    document.getElementById('loginFormElement').addEventListener('submit', async function(e) {
        e.preventDefault();
        const messageDiv = document.getElementById('loginMessage');
        
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        try {
            const response = await fetch('http://localhost:3000/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (response.ok) {
                messageDiv.textContent = 'Вход выполнен успешно!';
                messageDiv.className = 'message success';
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1500);
            } else {
                messageDiv.textContent = data.message || 'Ошибка входа';
                messageDiv.className = 'message error';
            }
        } catch (error) {
            messageDiv.textContent = 'Ошибка подключения к серверу';
            messageDiv.className = 'message error';
            console.error('Ошибка:', error);
        }
    });

    // Обработка формы регистрации
    document.getElementById('registerFormElement').addEventListener('submit', async function(e) {
        e.preventDefault();
        const messageDiv = document.getElementById('registerMessage');
        
        const name = document.getElementById('registerName').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;
        const passwordConfirm = document.getElementById('registerPasswordConfirm').value;

        // Проверка совпадения паролей
        if (password !== passwordConfirm) {
            messageDiv.textContent = 'Пароли не совпадают';
            messageDiv.className = 'message error';
            return;
        }

        try {
            const response = await fetch('http://localhost:3000/api/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();

            if (response.ok) {
                messageDiv.textContent = 'Регистрация успешна! Выполняется вход...';
                messageDiv.className = 'message success';
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1500);
            } else {
                messageDiv.textContent = data.message || 'Ошибка регистрации';
                messageDiv.className = 'message error';
            }
        } catch (error) {
            messageDiv.textContent = 'Ошибка подключения к серверу';
            messageDiv.className = 'message error';
            console.error('Ошибка:', error);
        }
    });
});

