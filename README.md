# UI тесты Testboard

Учебный проект школы QA Авито на **JavaScript и Playwright Test** для сайта [Testboard](https://testboard.avito.com/).

Сделайте **один форк** этого репозитория в свой аккаунт. В нём вы напишете первый UI-тест, затем примените Page Object и выполните лабораторную. Готовых решений в исходной заготовке нет.

Все задания доступны заранее для подготовки. **Сейчас выполняйте и сдавайте только первую практику по автоматизации UI.** Архитектуру и лабораторную можно изучить заранее; к их выполнению и сдаче переходите после соответствующих занятий и объявления преподавателя. Продолжайте работу в этом же форке.

## Задания

| Задание | Когда выполнять | Что нужно сделать | Результат |
| --- | --- | --- | --- |
| [Практика по автоматизации UI](docs/01-first-test.md) | **Сейчас** | Проверить ошибки пустой формы входа | Один тест с двумя проверками |
| [Практика по архитектуре](docs/02-architecture.md) | **Для ознакомления — следующее занятие** | После изучения ООП и архитектуры перенести первый тест на Page Object и добавить два сценария | Три независимых теста, helper и настройки |
| [Лабораторная работа](docs/03-laboratory.md) | **Для ознакомления — после блока практик** | Проверить создание объявлений и избранное, реализовать подготовку и очистку данных | Ещё минимум 12 UI-тестов, включая пять негативных; максимум 15 баллов |

Каталоги pages, helpers, configs и fixtures создавайте по мере выполнения соответствующих заданий. Для первой практики достаточно tests/empty-login.spec.js.

## Подготовка

1. Установите [Node.js](https://nodejs.org/en/download) версии 22.15 или новее и [Git](https://git-scm.com/downloads). Используйте WebStorm или VS Code.
2. На странице [qa-course-avito/web-tests-student](https://github.com/qa-course-avito/web-tests-student) нажмите **Fork**, выберите свой аккаунт и затем **Create fork**.
3. В своём форке нажмите **Code** и скопируйте HTTPS-адрес. Клонируйте именно свой репозиторий:

```bash
git clone https://github.com/YOUR_GITHUB_LOGIN/web-tests-student.git
cd web-tests-student
npm ci
npx playwright install chromium
```

В команде замените YOUR_GITHUB_LOGIN на свой GitHub-логин. Если при создании форка изменили имя репозитория, используйте его адрес и название папки. Для отправки изменений настройте [аутентификацию GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/about-authentication-to-github).

Для первой практики и практики по архитектуре учебный аккаунт Testboard и .env не нужны. Файл .env.example и фотография assets/test-photo.png подготовлены для лабораторной; настройку аккаунта, чтение .env и подготовку данных выполняйте на её этапе.

## Запуск и отладка

```bash
# Все тесты проекта
npm test

# Запуск с видимым браузером
npm test -- --headed

# Пошаговая отладка в Playwright Inspector
npm test -- --debug

# Интерактивный режим Playwright
npm test -- --ui

# Открыть HTML-отчёт после запуска
npm run report
```

В исходном tests/empty-login.spec.js оставлен throw с сообщением TODO. До реализации сценария запуск завершится этой ошибкой. Замените заготовку своим тестом и удалите throw.

При падении Playwright сохраняет screenshot и trace в test-results. В HTML-отчёте можно открыть trace; локально его также можно посмотреть командой `npx playwright show-trace`, указав путь к trace.zip. Результаты запусков и данные сессии исключены из Git.

## Первая практика

В [tests/empty-login.spec.js](tests/empty-login.spec.js) реализуйте **один test()**:

1. Откройте главную страницу.
2. Откройте форму входа.
3. Отправьте форму с пустыми email и паролем.
4. Проверьте сообщения **«Email обязателен»** и **«Пароль обязателен»**.

Все пять TODO относятся к одному тесту. Локаторы найдите самостоятельно в DevTools. Подробности и критерии готовности — в [задании первой практики](docs/01-first-test.md).

## Сохранение работы

После выполнения задания проверьте состав изменений, создайте коммит и отправьте его в свой форк:

```bash
git status
git add tests/empty-login.spec.js
git commit -m "Add first UI test"
git push origin main
git rev-parse HEAD
```

Преподавателю передайте ссылку на свой форк и SHA коммита текущего задания. Сохраните тест и продолжайте работу в этом же репозитории после следующих занятий; повторный форк не нужен. Для следующих заданий добавляйте в коммит созданные модули и тесты.

В Git не должны попадать .env, пароли, токены, сохранённые сессии, node_modules и результаты запусков. Перед отправкой проверяйте `git diff --cached`.

## Полезные ссылки

- [Playwright на JavaScript](https://playwright.dev/docs/intro)
- [Локаторы](https://playwright.dev/docs/locators)
- [Проверки expect](https://playwright.dev/docs/test-assertions)
- [Page Object — к практике по архитектуре](https://playwright.dev/docs/pom)
- [Спецификация API Testboard — к лабораторной](https://testboard.avito.com/docs/swagger.json)
- [Как сделать форк репозитория](https://docs.github.com/en/pull-requests/how-tos/work-with-forks/fork-a-repo)

## Лабораторная работа: создание объявлений и избранное

### Настройка

1. Установите зависимости и браузер:

   ```bash
   npm ci
   npx playwright install chromium
   ```

2. Создайте файл `.env` по образцу `.env.example` и заполните:

   - `E2E_USER_EMAIL` — почта учебного аккаунта Testboard
   - `E2E_USER_PASSWORD` — пароль
   - `BASE_URL` — адрес стенда (по умолчанию `https://testboard.avito.com`)

   `.env` исключён из Git (см. `.gitignore`).

3. Фотография для объявления лежит в `assets/test-photo.png`.

### Запуск тестов лабораторной

```bash
# Все тесты лабораторной (create + favorites) с тремя повторами
npx playwright test tests/create tests/favorites --repeat-each=3

# Только тесты создания объявлений
npx playwright test tests/create

# Только тесты избранного
npx playwright test tests/favorites
```

### Запуск всех тестов проекта

```bash
npm test
```

### Просмотр отчёта

```bash
npm run report
```

Или:

```bash
npx playwright show-report
```

### Структура

- `tests/create/` — 5 тестов на создание объявления (1 позитивный + 4 негативных)
- `tests/favorites/` — 5 тестов на избранное (4 позитивных + 1 негативный)
- `pages/` — Page Objects (формы, каталог, карточка, избранное, мои объявления)
- `helpers/` — API-хелперы (`auth.js` — логин, `advertisements.js` — создание/удаление объявлений)
- `fixtures/` — фикстуры `authedPage`, `apiToken`, `testAdvertisement`, `testAdvertisements` с teardown-очисткой
- `configs/` — `environment.js` (baseURL, loadCredentials)

### Подготовка и очистка данных

- Тесты создания работают от имени учебного пользователя через фикстуру `authedPage` (логин через API + внедрение токена в localStorage).
- Тесты избранного работают гостем в браузере; объявления создаются через API от имени учебного аккаунта (фикстуры `testAdvertisement` / `testAdvertisements`) и удаляются в teardown после каждого теста — даже при падении.