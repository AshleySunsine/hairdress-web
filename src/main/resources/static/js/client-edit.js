document.addEventListener('DOMContentLoaded', async function() {
    const loadingDiv = document.getElementById('loading');
    const errorDiv = document.getElementById('error');
    const errorText = document.getElementById('errorText');
    const formContainer = document.getElementById('formContainer');
    const submitBtn = document.getElementById('submitBtn');
    const phoneInput = document.getElementById('phone');

    let clientId = null;
    let originalData = {};

    try {
        // Получаем ID клиента из localStorage
        clientId = localStorage.getItem('lastViewedClientId');

        if (!clientId) {
            throw new Error('ID клиента не найден. Вернитесь к списку клиентов и выберите клиента для редактирования.');
        }

        // Загружаем данные клиента
        const response = await fetch(`/api/clients/${clientId}`);

        if (!response.ok) {
            throw new Error(`Ошибка загрузки данных: ${response.status} ${response.statusText}`);
        }

        const clientData = await response.json();
        originalData = clientData;

        // Скрываем загрузку и показываем форму
        loadingDiv.style.display = 'none';
        formContainer.style.display = 'block';

        // Заполняем поля данными клиента
        populateForm(clientData);

        // Инициализируем валидацию и логику
        initializeFormLogic();

    } catch (error) {
        loadingDiv.style.display = 'none';
        errorText.textContent = error.message;
        errorDiv.style.display = 'block';
        console.error('Ошибка загрузки данных клиента:', error);
    }

    function populateForm(data) {
        // Заполняем основные поля
        document.getElementById('name').value = data.name || '';
        document.getElementById('comment').value = data.comment || '';

        // Форматируем телефон
        if (data.phone) {
            const cleanPhone = data.phone.replace(/\D/g, '');
            if (cleanPhone.length === 11) {
                const formatted = cleanPhone.replace(
                    /(\d{1})(\d{3})(\d{3})(\d{2})(\d{2})/,
                    '+7 ($2) $3-$4-$5'
                );
                phoneInput.value = formatted;
            } else {
                phoneInput.value = data.phone;
            }
        }

        // Форматируем дату последнего визита
        if (data.lastVisitDate) {
            const date = new Date(data.lastVisitDate);
            const formattedDate = date.toLocaleDateString('ru-RU', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            }).replace(/\//g, '.');
            document.getElementById('lastVisitDate').value = formattedDate;
        }

        // Форматируем дату создания (только для чтения)
        if (data.createdAt || data.timestamp) {
            const createdDate = new Date(data.createdAt || data.timestamp);
            const formattedCreatedDate = createdDate.toLocaleDateString('ru-RU', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            }).replace(/\//g, '.');
            document.getElementById('createdDate').value = formattedCreatedDate;
        }
    }

    function initializeFormLogic() {
        // Изначально делаем кнопку неактивной
        submitBtn.disabled = true;
        submitBtn.classList.add('btn-disabled');

        // Функция для проверки валидности номера телефона
        function validatePhone(phone) {
            const cleanPhone = phone.replace(/\D/g, '');
            return cleanPhone.length === 11 && (cleanPhone.startsWith('7') || cleanPhone.startsWith('8'));
        }

        // Функция для обновления состояния кнопки
        function updateSubmitButton() {
            const phoneValue = phoneInput.value;
            const nameValue = document.getElementById('name').value.trim();
            const isValidPhone = validatePhone(phoneValue);
            const isValidName = nameValue.length >= 2; // Минимум 2 символа для имени

            // Проверяем, были ли изменения в данных
            const currentData = getCurrentFormData();
            const hasChanges = !isEqual(originalData, currentData);

            if (isValidPhone && isValidName && hasChanges) {
                submitBtn.disabled = false;
                submitBtn.classList.remove('btn-disabled');
                submitBtn.classList.add('btn-active');
            } else {
                submitBtn.disabled = true;
                submitBtn.classList.add('btn-disabled');
                submitBtn.classList.remove('btn-active');
            }
        }

        // Функция для сравнения объектов (упрощенная)
        function isEqual(obj1, obj2) {
            const keys1 = Object.keys(obj1);
            const keys2 = Object.keys(obj2);

            if (keys1.length !== keys2.length) return false;

            for (let key of keys1) {
                if (key === 'lastVisitDate') continue; // Пропускаем сравнение даты, так как она в другом формате
                if (key === 'phone') {
                    const phone1 = obj1[key] ? obj1[key].replace(/\D/g, '') : '';
                    const phone2 = obj2[key] ? obj2[key].replace(/\D/g, '') : '';
                    if (phone1 !== phone2) return false;
                } else if (obj1[key] !== obj2[key]) {
                    return false;
                }
            }
            return true;
        }

        // Ограничение для поля name
        const nameInput = document.getElementById('name');
        if (nameInput) {
            nameInput.addEventListener('input', function() {
                if (this.value.length > 255) {
                    this.value = this.value.substring(0, 255);
                }
                updateSubmitButton();
            });
            nameInput.addEventListener('paste', function() {
                setTimeout(() => {
                    if (this.value.length > 255) {
                        this.value = this.value.substring(0, 255);
                    }
                    updateSubmitButton();
                }, 0);
            });
        }

        // Ограничение для поля comment
        const commentInput = document.getElementById('comment');
        if (commentInput) {
            commentInput.addEventListener('input', function() {
                if (this.value.length > 500) {
                    this.value = this.value.substring(0, 500);
                }
                updateSubmitButton();
            });
            commentInput.addEventListener('paste', function() {
                setTimeout(() => {
                    if (this.value.length > 500) {
                        this.value = this.value.substring(0, 500);
                    }
                    updateSubmitButton();
                }, 0);
            });
        }

        // Проверяем телефон при вводе
        if (phoneInput) {
            phoneInput.addEventListener('input', function(e) {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length > 11) {
                    value = value.substring(0, 11);
                }
                if (value.length > 0) {
                    let formatted = value.replace(/(\d{1})(\d{0,3})(\d{0,3})(\d{0,2})(\d{0,2})/,
                        (match, p1, p2, p3, p4, p5) => {
                            let result = '+7';
                            if (p2) result += ' (' + p2;
                            if (p3) result += ') ' + p3;
                            if (p4) result += '-' + p4;
                            if (p5) result += '-' + p5;
                            return result;
                        });
                    e.target.value = formatted;
                }
                updateSubmitButton();
            });
            phoneInput.addEventListener('paste', function(e) {
                setTimeout(() => {
                    let value = this.value.replace(/\D/g, '');
                    if (value.length > 11) {
                        this.value = value.substring(0, 11);
                        this.dispatchEvent(new Event('input'));
                    }
                    updateSubmitButton();
                }, 0);
            });
        }

        // Инициализация календаря для даты последнего визита
        flatpickr("#lastVisitDate", {
            dateFormat: "d.m.Y",
            maxDate: "today",
            onChange: updateSubmitButton
        });

        // Обработка клика по кнопке сохранения
        submitBtn.addEventListener('click', async function() {
            const resultDiv = document.getElementById('result');
            const resultText = document.getElementById('resultText');

            const tg = window.Telegram.WebApp;
            const user = tg.initDataUnsafe?.user;

            const updatedData = {
                ...getCurrentFormData(),
                username: user?.username || user?.first_name || 'Неизвестный',
                userId: user?.id,
                updateTimestamp: new Date().toISOString()
            };

            submitBtn.classList.add('btn-loading');
            submitBtn.disabled = true;

            try {
                const response = await fetch(`/api/clients/${clientId}`, {
                    method: 'PUT', // или PATCH, в зависимости от вашего API
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(updatedData)
                });

                if (response.ok) {
                    const updatedClient = await response.json();
                    resultText.innerHTML = `
                        <div class="success-message">
                            <p><strong>✓ Данные клиента успешно обновлены!</strong></p>
                            <p>Имя: ${updatedClient.name || updatedData.name}</p>
                            ${updatedClient.phone || updatedData.phone ? `<p>Телефон: ${updatedClient.phone || updatedData.phone}</p>` : ''}
                            ${updatedClient.comment || updatedData.comment ? `<p>Заметка: ${updatedClient.comment || updatedData.comment}</p>` : ''}
                            ${updatedClient.lastVisitDate ? `<p>Дата последнего визита: ${formatDate(updatedClient.lastVisitDate)}</p>` : ''}
                        </div>
                    `;
                    resultDiv.style.display = 'block';

                    // Обновляем оригинальные данные
                    originalData = updatedClient;
                    updateSubmitButton();

                    // Через 3 секунды скрываем сообщение
                    setTimeout(() => {
                        resultDiv.style.display = 'none';
                    }, 3000);
                } else {
                    const errorData = await response.json();
                    resultText.innerHTML = `
                        <div class="error-message">
                            <p><strong>✗ Ошибка: ${response.status} ${response.statusText}</strong></p>
                            ${errorData.message ? `<p>${errorData.message}</p>` : ''}
                        </div>
                    `;
                    resultDiv.style.display = 'block';
                    updateSubmitButton();
                }
            } catch (error) {
                resultText.innerHTML = `
                    <div class="error-message">
                        <p><strong>✗ Ошибка при отправке данных</strong></p>
                        <p>${error.message}</p>
                    </div>
                `;
                resultDiv.style.display = 'block';
                updateSubmitButton();
            } finally {
                submitBtn.classList.remove('btn-loading');
            }
        });

        // Инициализируем кнопку после загрузки данных
        updateSubmitButton();
    }

    function getCurrentFormData() {
        const dateInput = document.getElementById('lastVisitDate').value;
        let lastVisitDate = null;

        if (dateInput) {
            const [day, month, year] = dateInput.split('.').map(Number);
            lastVisitDate = new Date(Date.UTC(year, month - 1, day)).toISOString();
        }

        return {
            name: document.getElementById('name').value.trim(),
            comment: document.getElementById('comment').value.trim(),
            phone: document.getElementById('phone').value.replace(/\D/g, ''),
            lastVisitDate: lastVisitDate
        };
    }

    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        }).replace(/\//g, '.');
    }

    // Обработчики кнопок навигации
    document.getElementById('backBtn').addEventListener('click', function() {
        window.location.href = '/clients-handler/client-list-page';
    });

    document.getElementById('cancelBtn').addEventListener('click', function() {
        if (confirm('Отменить изменения? Все несохраненные данные будут потеряны.')) {
            // Возвращаем оригинальные значения
            populateForm(originalData);
            updateSubmitButton();
        }
    });

    // Добавляем в localStorage информацию о редактируемом клиенте
    if (clientId) {
        localStorage.setItem('editingClientId', clientId);
    }
});