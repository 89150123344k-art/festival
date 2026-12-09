// 1. Массив с данными (9 событий, 3 направления)
// Время указано в формате "ЧЧ:ММ", чтобы его было легко сравнивать
const eventsData = [
    { id: 1, title: "Введение в React", track: "Frontend", start: "10:00", end: "11:30" },
    { id: 2, title: "Продвинутый CSS", track: "Frontend", start: "11:30", end: "13:00" },
    { id: 3, title: "Python для начинающих", track: "Backend", start: "10:00", end: "11:30" }, // Конфликт с 1
    { id: 4, title: "Базы данных", track: "Backend", start: "11:30", end: "13:00" },
    { id: 5, title: "Мастерство Figma", track: "Design", start: "13:00", end: "14:30" },
    { id: 6, title: "Тренды UI/UX", track: "Design", start: "14:30", end: "16:00" },
    { id: 7, title: "Глубокое погружение в JS", track: "Frontend", start: "14:00", end: "15:30" }, // Конфликт с 6
    { id: 8, title: "Проектирование API", track: "Backend", start: "15:00", end: "16:30" }, // Конфликт с 7
    { id: 9, title: "Портфолио ревью", track: "Design", start: "16:30", end: "18:00" }
];

// 2. Глобальные переменные состояния
let mySchedule = []; // Массив, где хранятся объекты выбранных событий
let currentFilter = 'all'; // Текущий фильтр

// Получаем элементы страницы
const container = document.getElementById('events-container');
const scheduleList = document.getElementById('schedule-list');
const errorBox = document.getElementById('error-box');
const summaryText = document.getElementById('summary-text');

// 3. Функция отрисовки карточек
function renderEvents() {
    container.innerHTML = ''; // Очищаем контейнер перед отрисовкой

    // Проходимся циклом по всем событиям
    for (let i = 0; i < eventsData.length; i++) {
        let event = eventsData[i];

        // Если фильтр не "все" и направление не совпадает — пропускаем событие
        if (currentFilter !== 'all' && event.track !== currentFilter) {
            continue; // Переходим к следующей итерации цикла
        }

        // Проверяем, добавлено ли уже это событие в расписание
        let isSelected = false;
        for (let j = 0; j < mySchedule.length; j++) {
            if (mySchedule[j].id === event.id) {
                isSelected = true;
                break;
            }
        }

        // Проверяем, конфликтует ли оно с выбранными
        let hasConflict = checkConflict(event);

        // Создаем карточку
        let card = document.createElement('div');
        card.className = 'card';
        
        // Добавляем классы состояний
        if (isSelected) card.classList.add('is-selected');
        if (hasConflict && !isSelected) card.classList.add('has-conflict');

        // Заполняем HTML внутри карточки
        card.innerHTML = `
            <div>
                <div class="card-track">${event.track}</div>
                <div class="card-title">${event.title}</div>
                <div class="card-time">${event.start} — ${event.end}</div>
            </div>
        `;

        // Создаем кнопку
        let btn = document.createElement('button');
        btn.className = 'add-btn';
        if (isSelected) {
            btn.classList.add('remove');
            btn.innerText = 'Удалить';
        } else {
            btn.innerText = 'Добавить';
        }

        // Вешаем обработчик клика на кнопку
        // Используем замыкание или передаем id через атрибут (сделаем через onclick)
        btn.onclick = function() {
            toggleEvent(event);
        };

        card.appendChild(btn); // Добавляем кнопку в карточку
        container.appendChild(card); // Добавляем карточку на страницу
    }
}

// 4. Функция проверки конфликтов (Главное правило: конец == начало - это НЕ конфликт)
function checkConflict(newEvent) {
    for (let i = 0; i < mySchedule.length; i++) {
        let existingEvent = mySchedule[i];
        
        // Если ID совпадают, конфликта нет (это то же самое событие)
        if (newEvent.id === existingEvent.id) {
            continue;
        }
// Условие пересечения: Начало нового < Конца старого И Начало старого < Конца нового
        if (newEvent.start < existingEvent.end && existingEvent.start < newEvent.end) {
            return true; // Нашли конфликт
        }
    }
    return false; // Конфликтов нет
}

// 5. Добавление/Удаление события
function toggleEvent(event) {
    let indexInSchedule = -1;

    // Ищем, есть ли событие уже в расписании
    for (let i = 0; i < mySchedule.length; i++) {
        if (mySchedule[i].id === event.id) {
            indexInSchedule = i;
            break;
        }
    }

    if (indexInSchedule !== -1) {
        // Если найдено (кнопка "Удалить") — удаляем из массива
        mySchedule.splice(indexInSchedule, 1);
        errorBox.style.display = 'none'; // Скрываем ошибку
    } else {
        // Если не найдено (кнопка "Добавить") — проверяем конфликты
        if (checkConflict(event)) {
            // Показываем ошибку
            errorBox.innerText = 'Ошибка! Это событие пересекается по времени с другим в вашем расписании.';
            errorBox.style.display = 'block';
            return; // Выходим из функции, не добавляем
        }
        
        // Если конфликтов нет — добавляем
        mySchedule.push(event);
        errorBox.style.display = 'none';
    }

    // После изменений обновляем интерфейс
    updateScheduleUI();
    renderEvents();
}

// 6. Обновление правой колонки и итога
function updateScheduleUI() {
    scheduleList.innerHTML = ''; // Очищаем список

    if (mySchedule.length === 0) {
        scheduleList.innerHTML = '<li class="empty-msg">Пока ничего не выбрано</li>';
        summaryText.innerText = 'Здесь появится текст для копирования.';
        return;
    }

    // Сортируем выбранные события по времени начала (пузырьковая сортировка для простоты понимания)
    for (let i = 0; i < mySchedule.length; i++) {
        for (let j = 0; j < mySchedule.length - 1; j++) {
            if (mySchedule[j].start > mySchedule[j + 1].start) {
                let temp = mySchedule[j];
                mySchedule[j] = mySchedule[j + 1];
                mySchedule[j + 1] = temp;
            }
        }
    }

    let textForCopy = "Моё расписание:\n";

    // Выводим каждое событие в список
    for (let i = 0; i < mySchedule.length; i++) {
        let ev = mySchedule[i];
        
        // Создаем элемент списка li
        let li = document.createElement('li');
        li.className = 'schedule-item';
        
        // Внутренности li
        li.innerHTML = `
            <div>
                <b>${ev.start} - ${ev.end}</b><br>
                <small>${ev.title}</small>
            </div>
        `;
        
        // Создаем маленькую кнопочку удаления (крестик)
        let delBtn = document.createElement('button');
        delBtn.innerText = '✕';
        delBtn.onclick = function() {
            toggleEvent(ev); // Вызываем ту же функцию, она удалит
        };
        
        li.appendChild(delBtn);
        scheduleList.appendChild(li);

        // Формируем текст для итога
        textForCopy += `• ${ev.start}-${ev.end} — ${ev.title} (${ev.track})\n`;
    }

    // Записываем итог в блок
    summaryText.innerText = textForCopy;
}

// 7. Фильтрация
function filterEvents(track) {
    currentFilter = track;
    
    // Меняем активную кнопку фильтра (визуально)
    let buttons = document.querySelectorAll('.filter-btn');
    for (let i = 0; i < buttons.length; i++) {
        buttons[i].classList.remove('active');
        // Проверяем текст кнопки или data-атрибут, здесь по тексту не сработает, 
        // поэтому сделаем через if в HTML (передали track в onclick)
        if (buttons[i].innerText.toLowerCase() === track.toLowerCase() || (track === 'all' && buttons[i].innerText === 'Все')) {
            buttons[i].classList.add('active');
        }
    }

    renderEvents(); // Перерисовываем карточки
}

// 8. Копирование итога
document.getElementById('copy-btn').onclick = function() {
if (mySchedule.length === 0) return; // Если пусто, ничего не копируем

    let text = summaryText.innerText;
    
    // Используем современный API для копирования
    navigator.clipboard.writeText(text).then(function() {
        let btn = document.getElementById('copy-btn');
        btn.innerText = 'Скопировано!';
        setTimeout(function() {
            btn.innerText = 'Скопировать текст';
        }, 2000);
    });
};

// 9. Изюминка: Автоматический подбор
document.getElementById('magic-btn').onclick = function() {
    mySchedule = []; // Очищаем текущее расписание
    let tracks = ['Frontend', 'Backend', 'Design'];

    // Пытаемся взять по одному событию с каждого направления без конфликтов
    for (let t = 0; t < tracks.length; t++) {
        let currentTrack = tracks[t];

        // Ищем события этого трека
        for (let i = 0; i < eventsData.length; i++) {
            let event = eventsData[i];
            
            if (event.track === currentTrack) {
                // Если нет конфликта с тем, что уже набрали
                if (!checkConflict(event)) {
                    mySchedule.push(event);
                    break; // Берем только одно событие с трека и идем к следующему
                }
            }
        }
    }

    // Обновляем экран
    updateScheduleUI();
    renderEvents();
    errorBox.style.display = 'none';
};

// Запуск при загрузке страницы
renderEvents();