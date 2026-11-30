# ЄТренер (eCoach)

Офлайн-перший персональний фітнес-тренер для Android на Expo SDK 58, React Native 0.88 і TypeScript (`strict: true`).
Пакет: `com.ecoach.app`.

## Запуск

```bash
npm install
npx expo start            # Expo Go / dev build (натисніть «a» для Android)
npx expo start --web      # швидкий перегляд у браузері (SecureStore на вебі — лише в пам'яті)
npx tsc --noEmit          # перевірка типів
```

Релізний APK/AAB (R8-мініфікація увімкнена):

```bash
npx eas-cli@latest build -p android --profile production
```

## Структура

```
src/
  theme/        theme.ts — кольори, відступи, типографіка
  security/     secureStorage.ts, safeAsyncStorage.ts, validation.ts (Zod), biometric.ts
  services/     aiCoachService.ts — шар ШІ-тренера через HTTPS-проксі
  store/        Zustand: profile, subscription, settings, workout, usePrograms
  types/        доменні типи
  data/         exercises.ts + exercisesExtra.ts — 38 вправ: техніка, вплив на здоров'я, протипоказання, анімація
                programs.ts — бібліотека тренувальних днів і адаптивні програми під 2–6 днів на тиждень
  utils/        nutrition.ts (Міффлін — Сан-Жеор, КБЖВ, вода 35 мл/кг), workoutPlan.ts, date.ts
  components/   BrandLogo, ErrorBoundary, AdBanner, ProPaywallModal, ExerciseHelpModal, ui,
                mannequin/ — SVG-манекен на Reanimated (кінематика + IK у worklet, підсвітка м'язів)
  screens/      Onboarding, Dashboard, Programs, WorkoutBuilder, WorkoutPlayer, SessionReport,
                Progress (календар з гантельками), Coach (ШІ-чат), Profile, Lock
  navigation/   React Navigation: bottom tabs + native stack
  i18n/         UA / EN
```

## Програми тренувань

- **Вкладка «Програми»** — вибір кількості тренувань на тиждень (2–6), мети та **основної програми**, яка показується на головній.
- **Адаптивні програми**: розклад збирається під кількість днів, повторення й відпочинок — під мету (схуднення → більше повторень і кардіо),
  кількість вправ і підходів — під рівень, вправи з протипоказаннями замінюються безпечними («Або: …» — альтернативи).
- **План ЄТренера** (безкоштовно): чоловікам — 2–3 дні Full Body, 4 — Upper/Lower, 5–6 — Push/Pull/Legs;
  жінкам — на основі програми «Для дівчат» (ноги й сідниці частіше, плюс верх, прес і кардіо).
- **PRO-програми**: Upper/Lower (2–5 днів), Push/Pull/Legs (3–6), Full Body (2–4), Ноги та сідниці (3–5).
  Якщо PRO вимкнено, основною автоматично стає План ЄТренера.
- На головній підсвічується **наступне тренування** — після останнього завершеного дня цієї програми.
- **Конструктор**: 1–7 днів, назви днів, підходи/повторення (`10`, `8-12`, `max`), порядок вправ, пошук і фільтр за м'язами,
  старт із шаблону, редагування збережених програм, **власні вправи** (без анімації, назва + м'язи + опис).
- У кожному описі вправи — нагадування звернутися до чергового тренера при болю чи сумнівах щодо техніки.

## Безпека

| Загроза | Захист |
|---|---|
| Крадіжка медичних даних з пристрою | Профіль, історія ваги, `isPro`, `aiRequestsUsed` і налаштування біометрії зберігаються в `expo-secure-store` (Android Keystore, `WHEN_UNLOCKED_THIS_DEVICE_ONLY`) |
| Підробка ліміту ШІ / PRO | Лічильник і статус — тільки в SecureStore, а не в AsyncStorage. У продакшні PRO має перевірятися сервером |
| Пошкоджений або підроблений кеш | Кожне читання з AsyncStorage і SecureStore проходить через Zod; невалідні дані скидаються без падіння застосунку |
| Некоректний ввід | Zod-схеми: вік 14–100, вага 30–300 кг, зріст 120–230 см, робоча вага 0–500 кг, повтори 0–100 |
| Prompt-injection / XSS у чаті | Ліміт 500 символів, NFKC-нормалізація, видалення керівних, невидимих і bidi-символів, HTML-тегів і символів шаблонів; детектор фраз ін'єкцій; текст рендериться лише через `<Text>` |
| Витік API-ключів | Ключів у коді немає. `EXPO_PUBLIC_AI_PROXY_URL` — лише публічна HTTPS-адреса проксі (Edge Function); лише HTTPS, таймаут, валідація відповіді |
| Чужий доступ до розблокованого телефона | Опція «Захист входу біометрією / PIN» (`expo-local-authentication`), повторне блокування після 30 с у фоні |
| Витік стектрейсу | `ErrorBoundary` показує безпечний екран відновлення |
| Резервні копії та реверс-інжиніринг | `allowBackup: false`, `enableMinifyInReleaseBuilds` + `enableShrinkResourcesInReleaseBuilds` (R8), `usesCleartextTraffic: false`, заблоковані зайві дозволи |

> У SDK 58 параметр `enableProguardInReleaseBuilds` перейменовано на `enableMinifyInReleaseBuilds` (`expo-build-properties`).

## ШІ-тренер

Без `.env.local` чат працює офлайн: локальні відповіді з урахуванням рівня, цілі й травм.
Для реального LLM скопіюйте `.env.example` → `.env.local` і вкажіть HTTPS-адресу свого проксі.
Проксі приймає `{ message, context: { level, goal, healthIssues, language }, history }` і повертає `{ reply }`.
Ключ провайдера, системний промпт і серверні ліміти зберігаються лише на бекенді.

## Demo для захисту

Профіль → «Demo: Активувати / Скинути PRO». Скидання також обнуляє лічильник ШІ-запитів.
