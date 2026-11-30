# Travel Planner

Навчальний SPA для планування подорожі: пошук міста → деталі й погода →
збережені місця → власний маршрут із датами та нотатками. Інтерфейс українською,
просте адаптивне оформлення SCSS + BEM.

[Репозиторій](https://github.com/SwagDispenser/travel-planner).
Адреса після першого успішного deployment:
[Travel Planner](https://SwagDispenser.github.io/travel-planner/).
Публікація потребує ввімкненого GitHub Pages і push конфігурації deployment.

## Запуск

Потрібні Node.js **22.22.0 або новіша версія** та npm. API key не потрібен.
За наявності nvm: `nvm install` і `nvm use` читають `.nvmrc`.

```bash
npm ci
npm run dev
```

Vite виводить адресу локального сервера, зазвичай `http://localhost:5173/`.

```bash
npm run typecheck
npm run lint
npm run build
npm run preview
```

`build` виконує TypeScript check і створює `dist/`. Production preview відкривається
за адресою `http://localhost:4173/travel-planner/`. Сторінки завантажуються через
lazy routes; на час завантаження є повідомлення, а при помилці — повторення.
Автоматичні тести не запускаються.

## Стек і архітектура

React 19, TypeScript strict, React Router, TanStack Query, Zustand,
React Hook Form + Zod, Vite, SCSS + BEM.

Структура **feature-first**:

```text
src/
  app/              # router, QueryClient, layout, загальні стилі
  features/
    destinations/   # пошук і деталі міст, Repository, моделі й query hooks
    weather/        # пов’язаний прогноз і Weather Repository
    saved/          # збережені ID міст, Zustand + persist
    itinerary/      # власні зупинки, форми, CRUD, Zustand, local Repository
  pages/            # головна, 404, помилка відкриття сторінки
  shared/
    api/            # HTTP-клієнт, timeout, HTTP-помилки
    model/          # тимчасові повідомлення UI
    ui/             # PageHeading, EmptyState, ErrorState, Pagination та інші
```

Залежності: **UI → query hooks → Repository → HTTP-клієнт → API**.
DTO перевіряються через Zod і перетворюються на UI-моделі у data-access.
Компоненти не виконують `fetch` напряму. Погода приймає координати й не залежить
від моделі міста; сторінка деталей поєднує ці функції.

| Стан | Де зберігається |
| --- | --- |
| Міста та прогноз | Кеш TanStack Query, без копії в Zustand |
| Застосований пошук, сортування, сторінка | Query params URL |
| Збережені ID міст | Zustand + persist, localStorage `travel-planner-saved` |
| Власні зупинки та їхній порядок | Zustand, local Repository `travel-planner-itinerary` |
| Введення та помилки форми | React Hook Form + Zod |
| Повідомлення та підтвердження видалення | Неперсистентний Zustand state |

## API та можливості

Два пов’язані зовнішні ресурси:

- [Open-Meteo Geocoding](https://open-meteo.com/en/docs/geocoding-api): пошук міст і деталі за ID.
- [Open-Meteo Forecast](https://open-meteo.com/en/docs): прогноз на 7 днів за координатами міста.

Геодані — [GeoNames](https://www.geonames.org/). Пошук показує населені пункти
з максимум 100 збігів API. Сортування за відповідністю, назвою або населенням
і пагінація по 9 записів працюють у межах цієї вибірки; обмеження зазначено в UI.
Відсутнє населення чи погодний показник показуються як «Немає даних», нулі зберігаються.
Прогноз містить мінімум/максимум температури в °C, умови та ймовірність опадів.
Дати відповідають місцевому часу міста; це прогноз найближчих днів.

Кеш актуальний 5 хвилин. HTTP timeout — 15 секунд. Запити отримують AbortSignal;
застарілі запити скасовуються. Є loading, empty, error, success, офлайн-повідомлення
та ручне повторення. Помилка погоди не приховує місто; помилка міста в маршруті
не приховує власні дати й нотатки. `alert` не використовується.

## Маршрути й форми

| Маршрут | Призначення |
| --- | --- |
| `/` | Головна та пояснення сценарію |
| `/destinations?q=Paris&sort=population&page=2` | Пошук, сортування, пагінація |
| `/destinations/:destinationId` | Деталі та пов’язаний прогноз |
| `/saved` | Збережені місця |
| `/itinerary` | Власний маршрут |
| `/itinerary/new?destination=2988507` | Створення зупинки для вибраного міста |
| `/itinerary/:stopId/edit` | Редагування зупинки |
| `*` | Сторінка 404 |

Локально використовуються звичайні browser routes. У production — hash routes:
`/travel-planner/#/destinations/2988507` та
`/travel-planner/#/destinations?q=Paris&sort=population&page=2`.
Це забезпечує пряме відкриття й reload на GitHub Pages без серверних rewrite rules.
Параметри списку передаються в деталі, щоб повернутися до тих самих результатів;
`from=saved` та `from=itinerary` повертають до відповідного розділу.

Обидві форми використовують React Hook Form + Zod. Пошук — 2–100 символів
після trim. Зупинка — назва 2–80 символів, обов’язкові календарні дати,
від’їзд не раніше прибуття, нотатки до 1000 символів.

Зупинки — власна client-owned сутність, оскільки API не підтримують її mutation.
Є створення, редагування, видалення з підтвердженням та зміна порядку.
Перед створенням перевіряється доступність міста. `useMutation` керує pending,
error і success; список залишається в Zustand. Під час mutation кнопки заблоковані.
Помилка залишає дані у формі та дозволяє повторити операцію; автоматичного повторення немає.

localStorage-записи перевіряються через Zod. Маршрут записується перед оновленням
Zustand: помилка сховища не застосовує зміну. Збережені ID при блокуванні сховища
можуть працювати в пам’яті до reload із явним повідомленням. Дані належать цьому
браузеру й origin; синхронізації між пристроями немає. У маршруті зберігаються
тільки UUID, ID міста, власна назва, дати, нотатки та порядок.

## GitHub Pages

Workflow: `.github/workflows/deploy.yml`. Deployment запускається після push
у **`deploy/github-pages`** або **`main`**, також доступний ручний запуск.
Він встановлює Node.js із `.nvmrc`, виконує `npm ci`, ESLint і production build,
публікує `dist/` через офіційні GitHub Pages Actions. Автотести у workflow відсутні.

Для першої публікації:

1. У [Settings → Pages](https://github.com/SwagDispenser/travel-planner/settings/pages)
   вибрати **Build and deployment → Source → GitHub Actions**.
2. Зробити коміт і push гілки `deploy/github-pages`.
3. Дочекатися успішного workflow в [Actions](https://github.com/SwagDispenser/travel-planner/actions).
4. Відкрити адресу, яку повернув deployment.

Якщо environment `github-pages` обмежує гілки, у Settings → Environments
додати `deploy/github-pages` до дозволених deployment branches.
Після merge у `main` наступні публікації можуть запускатися з `main`.

## Перевірка перед захистом

Пошук → сортування → друга сторінка → деталі → reload → повернення до списку.
Зберегти місто → `/saved` → reload → видалити. Додати дві зупинки → перевірити
валідацію дат → відредагувати → змінити порядок → reload → скасувати видалення →
підтвердити видалення. Перевірити порожні результати, невідомий ID міста/зупинки,
404, повторення запиту при мережевій помилці та вузький екран.
