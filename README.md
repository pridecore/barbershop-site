# BLADE CLUB — барбершоп, Київ

> **Приклад.** Заклад вигаданий: адреса, контакти, майстри, відгуки й записи - для демонстрації. Проєкт з портфоліо розробника, інші роботи: https://github.com/pridecore

Кіно-нуар + хром. Next.js 15 (App Router), TypeScript, Tailwind, GSAP/ScrollTrigger, Lenis, React Three Fiber (+ postprocessing), Motion, Supabase, Telegram Bot API, Resend, Zod + React Hook Form.

## Запуск

```bash
npm install
cp .env.example .env.local     # без ключів сайт працює в ДЕМО-режимі (записи — в пам'яті процесу)
npm run dev                    # http://localhost:3000
npm test                       # перевірка логіки слотів
npm run placeholders           # перегенерувати SVG-плейсхолдери
```

> Шлях проєкту містить кирилицю, тому імпорти в коді — відносні (alias `@/` у webpack не резолвиться), а конфіг — `next.config.mjs`.

## Supabase

1. Створи проєкт → **SQL Editor** → встав і виконай [`supabase/schema.sql`](supabase/schema.sql).
   Подвійне бронювання блокує **exclusion constraint** `no_overlap` (btree_gist): у одного майстра не може бути двох активних записів із перетином часу. Помилка `23P01` → API повертає `409`.
2. У `.env.local`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (Settings → API). Service-key — тільки на сервері.
3. `npm run seed` — майстри, послуги, графіки, ~40 записів (виконані/неявки за 5 днів + майбутні) для живої статистики.
4. **Адмінка:** Authentication → Users → *Add user* (email + пароль), цей email додай до `ADMIN_EMAILS`. Вхід: `/admin/login`. Доступ мають лише email-и з allowlist.

Адмінка: записи за сьогодні/тиждень + фільтр майстра, зміна статусу, статистика за 7 днів (записи, дохід, топ-послуга, % неявок), `/admin/settings` — ціни й тривалість послуг, графік по днях тижня, вихідні.

## Telegram

1. @BotFather → `/newbot` → токен у `TELEGRAM_BOT_TOKEN`.
2. Напиши боту будь-що, дізнайся свій chat id (`https://api.telegram.org/bot<TOKEN>/getUpdates`) → `TELEGRAM_FALLBACK_CHAT_ID` (чат власника). Щоб майстер отримував свої записи окремо — заповни `masters.chat_id`.
3. Вебхук (після деплою):
   ```bash
   curl "https://api.telegram.org/bot<TOKEN>/setWebhook" \
     -d "url=https://YOUR_DOMAIN/api/telegram" -d "secret_token=<TELEGRAM_WEBHOOK_SECRET>"
   ```
Кнопки під повідомленням: **Підтвердити** (статус → `confirmed` + лист клієнту) і **Перенести** (бот підказує зателефонувати клієнту; час змінюється в адмінці).

## Email і нагадування

- `RESEND_API_KEY`, `RESEND_FROM` (домен має бути верифікований у Resend). Листи: підтвердження запису з посиланням на скасування `/cancel/<token>`, підтвердження майстром, нагадування.
- `vercel.json` викликає `/api/cron/reminders` кожні 15 хв; нагадування за 24 год і за 2 год (прапорці `reminded_*` не дають надіслати двічі). Захищено `CRON_SECRET` (Vercel додає `Authorization: Bearer …` автоматично). **Увага:** на Vercel Hobby крони — не частіше разу на добу; для 15-хвилинного кроку потрібен Pro або виклик Supabase scheduled function / зовнішнього cron на цей самий URL.

## Деплой (Vercel)

Імпортуй репозиторій, додай усі змінні з `.env.example`, `NEXT_PUBLIC_SITE_URL` = боєвий домен. Потім `setWebhook` для Telegram.

## 3D-модель і cutout-зображення (зараз — плейсхолдери)

**Бритва.** Hero показує фото-cutout `public/images/razor-hero.webp` (компонент `components/RazorHero.tsx`): нахил за курсором, відблиск по лезу, відліт при скролі. Щоб замінити — поклади новий PNG/WebP із прозорим фоном за тим самим шляхом.

**Cutout-и** (прозорий фон, WebP/PNG; шлях задається в `lib/data.ts` → `masterSrc` / `toolSrc`, змінити розширення в двох функціях):

| Файл | Що має бути |
|---|---|
| `public/images/cutouts/masters/{artem,danylo,marko,ihor}.webp` | 800×1000, майстер по пояс, чорний одяг, контрастне бічне світло (rim), без фону; голова по центру, вільне місце над нею |
| `…/tools/scissors.webp` | перукарські ножиці, 3/4, хром, 600×600 |
| `…/tools/clipper.webp` | машинка для стрижки, вертикально |
| `…/tools/comb.webp` | гребінець (карбон/метал) |
| `…/tools/razor.webp` | небезпечна бритва, відкрита; використовується й як мобільний фолбек hero |
| `…/tools/pomade.webp` | баночка помади, відкрита/закрита |
| `…/tools/spray.webp` | пульверизатор для текстурування |
| `public/images/works/work-{1..5}-{before,after}.webp` | 800×1000, одна й та сама поза/кадр до і після стрижки |

## Як це влаштовано

- **Слоти:** `lib/slots.ts` (чиста функція, `npm test`) = графік майстра (київський час) − зайняті інтервали, з урахуванням тривалості сумарних послуг, кроку 30 хв і запасу 60 хв. `lib/availability.ts` об'єднує майстрів для «будь-який вільний». Сервер при записі **перераховує** ціну, тривалість і доступність — клієнту не довіряє, плюс constraint у БД як остання лінія захисту.
- **Анімації:** тільки `transform`/`opacity`, курсор і lerp-паралакс — через `requestAnimationFrame`. Виняток — маска прожектора (`mask-image` одного елемента) і `clip-path` розрізу/слайдера: свідомий компроміс.
- **Мобільні:** hero без WebGL (статичний хром-cutout із плавною анімацією), курсор вимкнений, горизонтальний pin «Майстрів» стає вертикальним стеком, форма запису має липку нижню панель із сумою та кнопкою.
- **prefers-reduced-motion:** без Lenis, прелоадера, шейдерів і 3D; усі CSS-анімації скорочені.
- **3D і шейдери** — `next/dynamic` (ssr: false), рендер зупиняється поза екраном; WebGL-hover ініціалізується при першому наведенні.

## Що не зроблено / обмеження

- Lighthouse (Performance 85+, A11y 95+) **не вимірювався** — зроби прогін на проді після заміни плейсхолдерів на реальні зображення.
- Rate-limit на `/api/book` немає (є honeypot і серверна валідація). Для проду додай Upstash/Vercel WAF.
- «Перенести» в Telegram — підказка, не автоматичний перенос.
- Звук ножиць у прелоадері синтезований (WebAudio), опційний.
