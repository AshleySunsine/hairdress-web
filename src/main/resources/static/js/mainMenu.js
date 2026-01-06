// mainMenu.js
// Главное меню приложения

// Инициализация приложения

function initMainMenu() {
    // Инициализируем Telegram WebApp
    const tg = window.TelegramWebApp.initTelegramApp();

    // Показываем информацию о пользователе если доступна
    const user = window.TelegramWebApp.getUserInfo();
    if (user) {
        const userInfoDiv = document.querySelector('.user-info p');
        if (userInfoDiv) {
            userInfoDiv.innerHTML = `Привет, <strong>${user.first_name || 'Пользователь'}</strong>!<br>`
                + 'Рады видеть вас в нашем приложении для управления парикмахерской. '
                + 'Все инструменты для эффективной работы под рукой!';
        }
    }

    // Назначаем обработчики кнопок
    document.getElementById('clientsBtn').addEventListener('click', () => {
        alert("Клиенты");
        window.location.href = '/main/clients-handler';
    });

    document.getElementById('servicesBtn').addEventListener('click', () => {
        window.TelegramWebApp.sendRequest('/main/servicehandler')
            .then(data => {
                showResult(JSON.stringify(data, null, 2));
            })
            .catch(error => {
                showResult(`Ошибка: ${error.message}`, true);
            });
    });

    document.getElementById('reportsBtn').addEventListener('click', () => {
        window.TelegramWebApp.sendRequest('/main/reportshandler')
            .then(data => {
                showResult(JSON.stringify(data, null, 2));
            })
            .catch(error => {
                showResult(`Ошибка: ${error.message}`, true);
            });
    });

    // Функция для отображения результата
    function showResult(message, isError = false) {
        const resultDiv = document.getElementById('result');
        const resultText = document.getElementById('resultText');

        resultText.textContent = message;
        resultText.style.color = isError ? '#e53e3e' : '#2d3748';
        resultDiv.style.display = 'block';
    }

    window.showResult = showResult;
}

// Инициализируем приложение когда страница загрузится
document.addEventListener('DOMContentLoaded', initMainMenu);