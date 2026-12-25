# My Portfolio

Персональный сайт-портфолио Макара Кабанова. Vite + Tailwind CSS v4, автодеплой на GitHub Pages (`makark.ru`).

## Разработка

```bash
npm install
npm run dev
```

Сборка: `npm run build`, предпросмотр: `npm run preview`.

## Редактирование контента

Весь контент (фото, описание, опыт, блок «Что я сделал», лента и контакты) находится в одном файле: `src/data/portfolio.js`.

- Фото профиля: положите файл в `public/avatar.jpg` (или укажите свой путь в `PROFILE.photo`).
- Медиа для ленты: положите картинки (`jpg`, `png`, `webp`) или видео (`mp4`, `webm`, `mov`) в `public/cases/` и добавьте запись в массив `FEED`.
