# Ялинка з облич: сторінка гостя

## 1. Завантажте код у GitHub (з комп’ютера)
1. Розпакуйте yalynka-guest.zip.
2. У репозиторії натисніть Add file → Upload files
   (у порожньому репозиторії: посилання "uploading an existing file").
3. Відкрийте папку guest і перетягніть її ВМІСТ, а не саму папку.
   package.json має лежати в корені репозиторію.
4. Натисніть Commit changes.

Файл .env.local з ключами в репозиторій не додавайте.

## 2. Створіть базу в Supabase
1. На supabase.com створіть новий проєкт.
2. У SQL Editor вставте весь вміст supabase/schema.sql і натисніть Run.
3. Скопіюйте Project URL (кнопка Connect) та publishable key
   (Project Settings → API Keys). Secret key не використовуйте.

## 3. Опублікуйте на Vercel
1. Увійдіть на vercel.com через GitHub.
2. Add New → Project → виберіть свій репозиторій → Import.
3. Додайте Environment Variables:
   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
4. Натисніть Deploy.

## 4. Перевірте
1. Відкрийте отримане посилання на телефоні та відправте селфі.
2. У Supabase має з’явитися рядок у таблиці guests і файл у Storage → selfies.
3. Зробіть QR-код із цього посилання.

## Важливо
- Бакет публічний: фото відкриється кожному, хто має пряме посилання.
- Після свята видаліть політики "guest insert" і "guest upload",
  щоб ніхто не міг додавати нові фото.
