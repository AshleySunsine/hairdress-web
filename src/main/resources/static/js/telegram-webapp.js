// telegram-webapp.js
// Общие функции для работы с Telegram WebApp

// Проверяем, запущено ли приложение в Telegram
const isTelegramWebApp = () => {
    return window.Telegram && window.Telegram.WebApp;
};

// Получаем или создаем экземпляр Telegram WebApp
const getTelegramWebApp = () => {
    if (isTelegramWebApp()) {
        return window.Telegram.WebApp;
    } else {
        console.warn('Приложение запущено вне Telegram. Используется режим разработки.');

        // Создаем заглушку для разработки
        return {
            ready: () => {},
            expand: () => console.log('Приложение расширено'),
            initData: '',
            initDataUnsafe: {
                user: {
                    id: 123456789,
                    first_name: 'Тестовый',
                    last_name: 'Пользователь',
                    username: 'test_user'
                }
            },
            MainButton: {
                setText: (text) => console.log('MainButton text set to:', text),
                show: () => console.log('MainButton shown'),
                hide: () => console.log('MainButton hidden'),
                onClick: (callback) => {
                    console.log('MainButton click handler set');
                    window.MainButtonCallback = callback;
                },
                setParams: (params) => console.log('MainButton params:', params)
            },
            BackButton: {
                show: () => console.log('BackButton shown'),
                hide: () => console.log('BackButton hidden'),
                onClick: (callback) => {
                    console.log('BackButton click handler set');
                    window.BackButtonCallback = callback;
                }
            },
            onEvent: (event, handler) => {
                console.log(`Event handler set for: ${event}`);
                window[`${event}Handler`] = handler;
            },
            offEvent: (event, handler) => {
                console.log(`Event handler removed for: ${event}`);
            },
            close: () => console.log('App closing...')
        };
    }
};

// Инициализация приложения
const initTelegramApp = (config = {}) => {
    const tg = getTelegramWebApp();

    // Вызываем ready
    tg.ready();

    // Расширяем на весь экран
    tg.expand();

    // Настраиваем кнопку "Назад" если требуется
    if (config.showBackButton) {
        tg.BackButton.show();
        tg.BackButton.onClick(() => {
            if (config.backButtonCallback) {
                config.backButtonCallback();
            } else {
                history.back();
            }
        });
    } else {
        tg.BackButton.hide();
    }

    // Настраиваем основную кнопку
    if (config.mainButton) {
        tg.MainButton.setText(config.mainButton.text || 'Готово');
        if (config.mainButton.callback) {
            tg.MainButton.onClick(config.mainButton.callback);
        }
        if (config.mainButton.show) {
            tg.MainButton.show();
        } else {
            tg.MainButton.hide();
        }
    } else {
        tg.MainButton.hide();
    }

    return tg;
};

// Получение информации о пользователе
const getUserInfo = () => {
    const tg = getTelegramWebApp();
    return tg.initDataUnsafe.user || null;
};

// Конфигурация сервера
const SERVER_CONFIG = {
    BASE_URL: 'https://localhost:8080', // по умолчанию
    getFullUrl: (endpoint) => {
        // Если window.location.origin доступен и не равен localhost, используем его
        const origin = window.location.origin;
        if (origin && origin !== 'http://localhost:8080') {
            return `${origin}${endpoint}`;
        }
        // Иначе используем BASE_URL
        return `${SERVER_CONFIG.BASE_URL}${endpoint}`;
    }
};

// Общая функция для отправки запросов
const sendPostRequest = async (endpoint, options = {}) => {
    const tg = getTelegramWebApp();

    try {
        const url = SERVER_CONFIG.getFullUrl(endpoint);
        const initData = tg.initData;

        const defaultOptions = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(initData && { 'Telegram-Init-Data': initData })
            }
        };
        const requestOptions = { ...defaultOptions, ...options };

        const response = await fetch(url, requestOptions);

        if (!response.ok) {
            throw new Error(`HTTP ошибка: ${response.status}`);
        }

        return await response.json();

    } catch (error) {
        console.error('Ошибка при выполнении запроса:', error);
        throw error;
    }
};

// Функция для перехода на другую страницу
const navigateTo = (page) => {
    // Если это внешний URL, делаем переход
    if (page.startsWith('/')) {
        window.location.href = page;
    } else {
        // Иначе предполагаем, что это файл в том же каталоге
        window.location.href = `${page}.html`;
    }
};

// Экспортируем функции
window.TelegramWebApp = {
    isTelegramWebApp,
    getTelegramWebApp,
    initTelegramApp,
    getUserInfo,
    SERVER_CONFIG,
    forwardPage,
    sendGetRequest,
    navigateTo
};