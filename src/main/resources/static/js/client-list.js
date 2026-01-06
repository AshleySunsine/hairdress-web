// Конфигурация API
const API_CONFIG = {
    endpoint: '/api/clients/get-all'
};

// Состояние приложения
const state = {
    clients: [],
    currentPage: 1,
    totalPages: 6,
    totalClients: 0,
    limit: 5,
    isLoading: false,
    selectedRowId: null
};

// DOM элементы
// DOM элементы
const elements = {
    tableBody: document.getElementById('tableBody'),
    pagination: document.getElementById('pagination'),
    tableInfo: document.getElementById('tableInfo'),
    refreshBtn: document.getElementById('refreshBtn'),
    notification: document.getElementById('notification'),
    clientActions: document.getElementById('clientActions'), // новый
    editClientBtn: document.getElementById('editClientBtn'), // новый
    deleteClientBtn: document.getElementById('deleteClientBtn'), // новый
    clientDetails: document.getElementById('clientDetails') // новый
};

// Инициализация приложения
document.addEventListener('DOMContentLoaded', () => {
    const lastClientId = localStorage.getItem('lastViewedClientId');
    const lastPage = localStorage.getItem('lastViewedPage');

    if (lastClientId) {
        state.selectedRowId = parseInt(lastClientId);
        state.currentPage = parseInt(lastPage) || 1;

        initEventListeners();
        loadClients();
        clearClientNavigationData();
    } else {
        // Обычная загрузка
        initEventListeners();
        loadClients();
    }
});

function clearClientNavigationData() {
    localStorage.removeItem('lastViewedClientId');
    localStorage.removeItem('lastViewedPage');
}

// Инициализация обработчиков событий
function initEventListeners() {
    elements.refreshBtn.addEventListener('click', loadClients);

    // Обработчики для кнопок действий
    document.getElementById('backBtn').addEventListener('click', () => {
        window.location.href = '/main/clients-handler';
    });
    elements.editClientBtn.addEventListener('click', handleEditClient);
    elements.deleteClientBtn.addEventListener('click', handleDeleteClient);

    // Обновление по F5
    document.addEventListener('keydown', (e) => {
        if (e.key === 'F5') {
            e.preventDefault();
            loadClients();
        }
    });
}

// Загрузка клиентов
async function loadClients() {
    if (state.isLoading) return;

    try {
        state.isLoading = true;
        showLoading(true);
        showNotification('Загрузка данных...', 'info');

        // Используем параметры пагинации Spring Data
        const params = new URLSearchParams({
            page: state.currentPage - 1, // Spring использует 0-based индексацию
            size: state.limit
        });

        const response = await fetch(`${API_CONFIG.endpoint}?${params}`);

        if (!response.ok) {
            throw new Error(`Ошибка HTTP: ${response.status}`);
        }

        const data = await response.json();

        state.clients = data.content || [];
        state.totalPages = data.totalPages || 1;
        state.totalClients = data.totalElements || 0;
        state.currentPage = (data.number || 0) + 1; // Конвертируем в 1-based

        renderTable();
        renderPagination();
        updateTableInfo();

        if (state.selectedRowId) {
            // Найти и выделить строку
            highlightSelectedRow();

            // Загрузить информацию о клиенте
            loadClientInfo(state.selectedRowId);

            // Очистить данные навигации
            clearClientNavigationData();
        }

        showNotification(`Загружено ${state.clients.length} клиентов`, 'success');

    } catch (error) {
        console.error('Ошибка загрузки клиентов:', error);
        showNotification('Ошибка загрузки данных', 'error');
    } finally {
        state.isLoading = false;
        showLoading(false);
    }
}

// Отображение таблицы
function renderTable() {
    elements.tableBody.innerHTML = '';

    if (state.clients.length === 0) {
        elements.tableBody.innerHTML = `
            <tr>
                <td colspan="9" class="empty-table">
                    <i class="fas fa-inbox"></i>
                    <p>Клиенты не найдены</p>
                </td>
            </tr>
        `;
        // Скрываем панель действий
        elements.clientActions.style.display = 'none';
        state.selectedRowId = null;
        return;
    }

    // Отображаем ВСЕХ клиентов, полученных с сервера
    // Сервер уже отфильтровал данные по текущей странице
    state.clients.forEach(client => {
        const row = document.createElement('tr');
        if (client.id === state.selectedRowId) {
            row.classList.add('highlighted');
        }

        row.innerHTML = `
            <td class="id-cell">#${client.id}</td>
            <td><strong>${client.name || 'Не указано'}</strong></td>
            <td class="date-cell">${calculateAge(client.birthDate)}</td>
            <td class="comment-cell">${client.comment || '-'}</td>
            <td class="date-cell">${formatDate(client.lastVisitDate)}</td>
            <td class="phone-cell">${client.phone || '-'}</td>
            <td class="username-cell">${client.username ? `@${client.username}` : '-'}</td>
            <td class="date-cell">${formatDateTime(client.createdAt)}</td>
            <td class="date-cell">${formatDateTime(client.updatedAt)}</td>
        `;

        // Обработчик клика по строке
        row.addEventListener('click', () => {
            toggleRowSelection(client.id, row);
        });

        elements.tableBody.appendChild(row);
    });
}

// Подсветка строки
function toggleRowSelection(clientId, row) {
    // Снимаем выделение со всех строк
    document.querySelectorAll('#clientsTable tbody tr').forEach(r => {
        r.classList.remove('highlighted');
    });

    // Добавляем выделение текущей строке
    row.classList.add('highlighted');
    state.selectedRowId = clientId;

    // Показываем кнопки действий
    elements.clientActions.style.display = 'block';

    // Загружаем информацию о клиенте
    loadClientInfo(clientId);

    console.log(`Выбран клиент ID: ${clientId}`);
}

// Выделение выбранной строки в таблице (после перезагрузки данных)
function highlightSelectedRow() {
    if (!state.selectedRowId) return;

    const clientId = state.selectedRowId;

    // Находим строку с нужным clientId
    const rows = document.querySelectorAll('#clientsTable tbody tr');

    for (let row of rows) {
        const idCell = row.querySelector('.id-cell');
        if (idCell) {
            const idText = idCell.textContent;
            const idNumber = parseInt(idText.replace('#', ''));

            if (idNumber === clientId) {
                /*
                // Снимаем выделение со всех строк
                rows.forEach(r => r.classList.remove('highlighted'));
                // Выделяем нужную строку
                row.classList.add('highlighted');

                // Прокручиваем к выделенной строке
                row.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center'
                });
*/
                toggleRowSelection(clientId, row)
                return;
            }
        }
    }

    // Если строка не найдена на текущей странице
    console.log(`Client ${state.selectedRowId} not found on current page`);
    state.selectedRowId = null;
}

// Загрузка информации о клиенте по ID
async function loadClientInfo(clientId) {
    try {
        showLoading(true);
        elements.clientDetails.innerHTML = '<p>Загрузка информации...</p>';

        const response = await fetch(`/api/clients/${clientId}`);

        if (!response.ok) {
            throw new Error(`Ошибка HTTP: ${response.status}`);
        }

        const client = await response.json();

        // Форматируем и отображаем информацию о клиенте
        renderClientInfo(client);

    } catch (error) {
        console.error('Ошибка загрузки информации о клиенте:', error);
        elements.clientDetails.innerHTML = `
            <p style="color: #dc3545;">Ошибка загрузки информации о клиенте</p>
            <p>${error.message}</p>
        `;
    } finally {
        showLoading(false);
    }
}

// Отображение пагинации
function renderPagination() {
    elements.pagination.innerHTML = '';

    if (state.totalPages <= 1) return;

    // Кнопка "Назад"
    const prevButton = document.createElement('button');
    prevButton.className = 'page-btn';
    prevButton.innerHTML = '<i class="fas fa-chevron-left"></i>';
    prevButton.disabled = state.currentPage === 1;
    prevButton.addEventListener('click', () => {
        if (state.currentPage > 1) {
            state.currentPage--;
            loadClients(); // Загружаем новую страницу с сервера
        }
    });
    elements.pagination.appendChild(prevButton);

    // Номера страниц
    const maxVisiblePages = 5;
    let startPage = Math.max(1, state.currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(state.totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    // Первая страница
    if (startPage > 1) {
        const firstButton = document.createElement('button');
        firstButton.className = 'page-btn';
        firstButton.textContent = '1';
        firstButton.addEventListener('click', () => {
            state.currentPage = 1;
            loadClients(); // Загружаем новую страницу с сервера
        });
        elements.pagination.appendChild(firstButton);

        if (startPage > 2) {
            const dots = document.createElement('span');
            dots.textContent = '...';
            dots.style.padding = '6px 8px';
            elements.pagination.appendChild(dots);
        }
    }

    // Основные страницы
    for (let i = startPage; i <= endPage; i++) {
        const pageButton = document.createElement('button');
        pageButton.className = `page-btn ${i === state.currentPage ? 'active' : ''}`;
        pageButton.textContent = i;
        pageButton.addEventListener('click', () => {
            state.currentPage = i;
            loadClients(); // Загружаем новую страницу с сервера
        });
        elements.pagination.appendChild(pageButton);
    }

    // Последняя страница
    if (endPage < state.totalPages) {
        if (endPage < state.totalPages - 1) {
            const dots = document.createElement('span');
            dots.textContent = '...';
            dots.style.padding = '6px 8px';
            elements.pagination.appendChild(dots);
        }

        const lastButton = document.createElement('button');
        lastButton.className = 'page-btn';
        lastButton.textContent = state.totalPages;
        lastButton.addEventListener('click', () => {
            state.currentPage = state.totalPages;
            loadClients(); // Загружаем новую страницу с сервера
        });
        elements.pagination.appendChild(lastButton);
    }

    // Кнопка "Вперед"
    const nextButton = document.createElement('button');
    nextButton.className = 'page-btn';
    nextButton.innerHTML = '<i class="fas fa-chevron-right"></i>';
    nextButton.disabled = state.currentPage === state.totalPages;
    nextButton.addEventListener('click', () => {
        if (state.currentPage < state.totalPages) {
            state.currentPage++;
            loadClients(); // Загружаем новую страницу с сервера
        }
    });
    elements.pagination.appendChild(nextButton);
}


// Обновление информации о таблице
function updateTableInfo() {
    const start = (state.currentPage - 1) * state.limit + 1;
    const end = Math.min(state.currentPage * state.limit, state.totalClients);

    elements.tableInfo.textContent =
        `Показано ${start}-${end} из ${state.totalClients} клиентов (Страница ${state.currentPage} из ${state.totalPages})`;
}

// Вспомогательные функции
function formatDate(dateString) {
    if (!dateString) return '-';

    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '-';

    return date.toLocaleDateString('ru-RU', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });
}

function formatDateTime(dateString) {
    if (!dateString) return '-';

    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '-';

    return date.toLocaleDateString('ru-RU', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function showNotification(message, type = 'info') {
    elements.notification.textContent = message;
    elements.notification.className = `notification ${type} show`;

    setTimeout(() => {
        elements.notification.classList.remove('show');
    }, 3000);
}

function showLoading(show) {
    if (show) {
        document.body.classList.add('loading');
        elements.tableInfo.textContent = 'Загрузка...';
    } else {
        document.body.classList.remove('loading');
    }
}

// Экспорт для отладки
if (typeof window !== 'undefined') {
    window.appState = state;
    window.loadClients = loadClients;
}

function calculateAge(birthDateString) {
    if (!birthDateString) return '-';

    const birthDate = new Date(birthDateString);
    if (isNaN(birthDate.getTime())) return '-';

    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }

    if (age <= 0) return '-';

    // Определение правильной формы слова
    const lastDigit = age % 10;
    const lastTwoDigits = age % 100;

    if (lastTwoDigits >= 11 && lastTwoDigits <= 19) {
        return `${age} лет`;
    }

    switch(lastDigit) {
        case 1: return `${age} год`;
        case 2:
        case 3:
        case 4: return `${age} года`;
        default: return `${age} лет`;
    }
}

// Отображение информации о клиенте
function renderClientInfo(client) {
    const formattedInfo = `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
            <div>
                <p><strong>ID:</strong> ${client.id || '-'}</p>
                <p><strong>Имя:</strong> ${client.name || 'Не указано'}</p>
                <p><strong>Дата рождения:</strong> ${formatDate(client.birthDate)}</p>
                <p><strong>Возраст:</strong> ${calculateAge(client.birthDate)}</p>
                <p><strong>Телефон:</strong> ${client.phone || '-'}</p>
            </div>
            <div>
                <p><strong>Username:</strong> ${client.username ? '@' + client.username : '-'}</p>
                <p><strong>Комментарий:</strong> ${client.comment || '-'}</p>
                <p><strong>Последний визит:</strong> ${formatDateTime(client.lastVisitDate)}</p>
                <p><strong>Создан:</strong> ${formatDateTime(client.createdAt)}</p>
                <p><strong>Обновлен:</strong> ${formatDateTime(client.updatedAt)}</p>
            </div>
        </div>
        <div style="margin-top: 20px; padding-top: 15px; border-top: 1px solid #dee2e6;">
            <p><strong>Полная информация:</strong></p>
            <pre style="
                background: #fff;
                padding: 15px;
                border-radius: 5px;
                font-size: 12px;
                max-height: 200px;
                overflow-y: auto;
            ">${JSON.stringify(client, null, 2)}</pre>
        </div>
    `;
    elements.clientDetails.innerHTML = formattedInfo;
}

// Обработчик кнопки "Удалить"
function handleDeleteClient() {
    if (!state.selectedRowId) {
        showNotification('Сначала выберите клиента', 'warning');
        return;
    }

    if (confirm(`Вы уверены, что хотите удалить клиента ID: ${state.selectedRowId}?`)) {
        showNotification(`Удаление клиента ID: ${state.selectedRowId}`, 'info');
        console.log('Нажата кнопка "Удалить" для клиента ID:', state.selectedRowId);
        deleteClientInfo(state.selectedRowId);
        // Скрываем панель действий
        elements.clientActions.style.display = 'none';
        state.selectedRowId = null;

        // Перезагружаем таблицу
        loadClients();
    }
}

// Удаление клиента по ID
async function deleteClientInfo(clientId) {
    try {
        showLoading(true);

        const response = await fetch(`/api/clients/${clientId}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error(`Ошибка HTTP: ${response.status}`);
        }
        showNotification(`Клиент ID: ${clientId} успешно удален`, 'success');
    } catch (error) {
        console.error('Ошибка удаления клиента:', error);
        showNotification(`Ошибка удаления: ${error.message}`, 'error');
    } finally {
        showLoading(false);
    }
}


// Обработчик кнопки "Редактировать"
function handleEditClient() {
    if (!state.selectedRowId) {
        showNotification('Сначала выберите клиента', 'warning');
        return;
    }

    showNotification(`Редактирование клиента ID: ${state.selectedRowId}`, 'info');
    console.log('Нажата кнопка "Редактировать" для клиента ID:', state.selectedRowId);


    localStorage.setItem('lastViewedClientId', state.selectedRowId);
    localStorage.setItem('lastViewedPage', state.currentPage);

    window.location.href = '/clients-handler/client-edit-page';
}

