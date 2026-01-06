document.addEventListener('DOMContentLoaded', function() {
    const submitBtn = document.getElementById('submitBtn');
    const phoneInput = document.getElementById('phone');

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

        if (isValidPhone && isValidName) {
            submitBtn.disabled = false;
            submitBtn.classList.remove('btn-disabled');
            submitBtn.classList.add('btn-active');
        } else {
            submitBtn.disabled = true;
            submitBtn.classList.add('btn-disabled');
            submitBtn.classList.remove('btn-active');
        }
    }

    // Ограничение для поля name
    const nameInput = document.getElementById('name');
    if (nameInput) {
        nameInput.addEventListener('input', function() {
            if (this.value.length > 255) {
                this.value = this.value.substring(0, 255);
            }
        });
        nameInput.addEventListener('paste', function() {
            setTimeout(() => {
                if (this.value.length > 255) {
                    this.value = this.value.substring(0, 255);
                }
            }, 0);
        });
        // Обновляем кнопку при вводе
        nameInput.addEventListener('input', updateSubmitButton);
    }

    // Ограничение для поля comment
    const commentInput = document.getElementById('comment');
    if (commentInput) {
        commentInput.addEventListener('input', function() {
            if (this.value.length > 255) {
                this.value = this.value.substring(0, 255);
            }
        });
        commentInput.addEventListener('paste', function() {
            setTimeout(() => {
                if (this.value.length > 255) {
                    this.value = this.value.substring(0, 255);
                }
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

    // Обновляем кнопку при вводе в имени
    if (nameInput) {
        nameInput.addEventListener('input', updateSubmitButton);
    }

    // Обработка клика по кнопке отправки
    submitBtn.addEventListener('click', async function() {
        const resultDiv = document.getElementById('result');
        const resultText = document.getElementById('resultText');

        const tg = window.Telegram.WebApp;
        const user = tg.initDataUnsafe?.user;
        const clientData = {
            name: document.getElementById('name').value.trim(),
            comment: document.getElementById('comment').value.trim(),
            phone: document.getElementById('phone').value.replace(/\D/g, ''),
            lastVisitDate: getInstant(),
            username: user?.username || user?.first_name || 'Неизвестный',
            userId: user?.id,
            timestamp: new Date().toISOString()
        };

        submitBtn.classList.add('btn-loading');
        submitBtn.disabled = true;

        try {
            const response = await fetch('/api/clients/create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(clientData)
            });

            if (response.ok) {
                const createdClient = await response.json();
                resultText.innerHTML = `
                    <div class="success-message">
                        <p><strong>✓ Клиент успешно добавлен!</strong></p>
                        <p>Имя: ${createdClient.name || clientData.name}</p>
                        ${createdClient.phone || clientData.phone ? `<p>Телефон: ${createdClient.phone || clientData.phone}</p>` : ''}
                        ${createdClient.comment || clientData.comment ? `<p>Заметка: ${createdClient.comment || clientData.comment}</p>` : ''}
                        ${createdClient.id ? `<p><small>ID клиента: ${createdClient.id}</small></p>` : ''}
                    </div>
                `;
                resultDiv.style.display = 'block';

                // Очищаем поля
                document.getElementById('name').value = '';
                document.getElementById('comment').value = '';
                document.getElementById('phone').value = '';

                // Обновляем кнопку
                updateSubmitButton();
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

    flatpickr("#lastVisitDate", {
        dateFormat: "d.m.Y",
        maxDate: "today"
    });

    function parseDateDMY(str) {
        const [day, month, year] = str.split('.').map(Number);
        return new Date(Date.UTC(year, month - 1, day));
    }

    function getInstant() {
        const input = document.getElementById('lastVisitDate');
        const dateStr = input.value;
        if (!dateStr) return null; // если дата не выбрана
        const dateObj = parseDateDMY(dateStr);
        return dateObj.toISOString(); // Возвращает строку в формате Instant
    }

    // Кнопка "Назад"
    document.getElementById('backBtn').addEventListener('click', function() {
        window.location.href = '/main/clients-handler';
    });
});