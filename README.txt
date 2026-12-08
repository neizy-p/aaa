Деплой: vercel --prod  (или импорт репозитория в Vercel)
Static-папка: public (Output Directory = public), либо переместите index.html в корень.

Environment Variables в Vercel:
  UPSTREAM_URL    https://api.openai.com/v1   (API, на который идёт проксирование)
  UPSTREAM_KEY    ключ апстрима (хранится только на сервере)
  TOKEN_SECRET    длинная случайная строка для подписи токенов
  ADMIN_PASSWORD  пароль для создания токенов
  REVOKED_IDS     (необязательно) id отозванных токенов через запятую

Base URL: https://snowy-api.vercel.app/v1
