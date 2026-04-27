# Проект: интерактивная карта восстановленных земель

Готовый MVP-проект на **Yandex Maps** с подгрузкой данных из **Google Sheets** через **Google Apps Script**.

Почему Yandex Maps:
- проще и дешевле для старта, чем Mapbox;
- удобный API для маркеров, кластеров и балунов;
- хорошая работа в RU/CIS-сценариях.

## Что уже сделано

- Веб-карта с кластерами и карточками по точкам (`index.html`, `app.js`, `styles.css`).
- Автообновление данных каждый час (`setInterval` на 60 минут).
- Кнопка ручного обновления.
- Блок статистики по лабораторным показателям.
- Серверный скрипт Google Apps Script (`google-apps-script/Code.gs`) для отдачи данных из Google Sheets в JSON.
- Шаблон CSV с колонками (`data-template.csv`).

## Структура таблицы Google Sheets

Создайте лист с именем `land_data` и колонками:

`projectName, region, status, labDate, areaHa, ph, humus, contaminationMgKg, lat, lon, antHill, comment`

Можно просто импортировать `data-template.csv`.

## Как создать Google Form + Sheets

1. Создайте Google Form (поля в соответствии с колонками выше).
2. В Google Form откройте вкладку **Ответы** -> **Связать с таблицей**.
3. В связанной таблице приведите имена колонок к формату из раздела выше.
4. Добавьте поле `antHill` (наличие муравейника), рекомендуемые значения: `Да` / `Нет`.
5. Убедитесь, что значения `lat/lon` приходят как числа (например, `53.2145` и `63.6246`).

## Как настроить Google Apps Script

1. Откройте Google Sheets -> **Расширения** -> **Apps Script**.
2. Вставьте код из `google-apps-script/Code.gs`.
3. Нажмите **Deploy** -> **New deployment** -> тип **Web app**.
4. Настройки:
   - Execute as: `Me`
   - Who has access: `Anyone`
5. Скопируйте URL Web App.

## Как подключить URL к карте

1. Откройте файл `settings.js`.
2. В параметре `sourceAppsScriptUrl` укажите URL вашего Web App.
3. Параметр `dataUrl` оставьте как `/api/data` (это локальный прокси для обхода CORS).
4. Сохраните.

## Локальный запуск

Самый простой вариант:

1. Откройте папку проекта `land-restoration-map`.
2. Запустите локальный сервер-прокси:
   - `node server.js`
3. Откройте в браузере:
   - `http://localhost:8080`

## Публичный доступ для всех (рекомендуется Render)

Чтобы карту мог открыть любой человек, проект нужно разместить в интернете.

1. Загрузите папку `land-restoration-map` в GitHub (новый репозиторий).
2. Откройте [Render](https://render.com) -> **New +** -> **Web Service**.
3. Подключите ваш GitHub-репозиторий и выберите ветку.
4. Параметры сервиса:
   - Runtime: `Node`
   - Build Command: оставить пустым
   - Start Command: `npm start`
5. Нажмите **Create Web Service**.
6. Render выдаст публичный URL, например:
   - `https://land-restoration-map.onrender.com`

После деплоя ссылка будет открываться у всех пользователей с телефона и ПК.

## Обновление каждый час

Уже реализовано в `settings.js`:

- `updateIntervalMs: 60 * 60 * 1000`

При необходимости можно изменить интервал (например, 30 минут).

## Интеграция с Excel

Рекомендуемый вариант: Excel -> Power Automate -> Google Sheets.

То есть:
- пользователь продолжает работать в Excel;
- Power Automate копирует/синхронизирует строки в Google Sheets;
- карта берет данные только из Google Sheets.

Так архитектура остается простой и надежной.
