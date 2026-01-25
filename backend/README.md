# Backend API для dyplom-app

Backend сервер с MongoDB Atlas для приложения управления событиями.

## 🚀 Быстрый старт

### 1. Установите зависимости

```bash
cd backend
npm install
```

### 2. Настройте переменные окружения

Создайте файл `.env` в папке `backend`:

```env
# MongoDB Connection String
# Замените <db_password> на ваш реальный пароль от MongoDB Atlas
MONGODB_URI=mongodb+srv://ecommerce:ВАШ_ПАРОЛЬ@movemintdb.jbeoa4o.mongodb.net/dyplom-app?retryWrites=true&w=majority&appName=MoveMintDB

# Server Port
PORT=3000

# JWT Secret (для аутентификации)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Environment
NODE_ENV=development
```

**⚠️ Важно:** Замените `ВАШ_ПАРОЛЬ` на реальный пароль от вашего MongoDB Atlas аккаунта.

### 3. Запустите сервер

```bash
# Режим разработки (с автоперезагрузкой)
npm run dev

# Или в продакшене
npm start
```

Сервер будет доступен по адресу: `http://localhost:3000`

## 📡 API Endpoints

### События (Events)

- `GET /api/events` - Получить все события
  - Query параметры: `city`, `search`, `organizerId`, `page`, `limit`
- `GET /api/events/:id` - Получить одно событие
- `POST /api/events` - Создать событие
- `PUT /api/events/:id` - Обновить событие
- `DELETE /api/events/:id` - Удалить событие

### Health Check

- `GET /api/health` - Проверка состояния сервера и базы данных

## 📁 Структура проекта

```
backend/
├── config/
│   └── database.js       # Подключение к MongoDB
├── models/
│   ├── Event.js          # Модель события
│   ├── Booking.js        # Модель бронирования
│   └── User.js           # Модель пользователя
├── routes/
│   └── events.js         # Роуты для событий
├── .env                  # Переменные окружения (создайте сами)
├── server.js             # Главный файл сервера
└── package.json
```

## 🔧 Настройка MongoDB Atlas

1. Убедитесь, что ваш IP адрес добавлен в Network Access в MongoDB Atlas
2. Проверьте, что пользователь `ecommerce` имеет права на чтение/запись
3. Убедитесь, что база данных `dyplom-app` создана (создастся автоматически при первом подключении)

## 🧪 Тестирование

После запуска сервера проверьте подключение:

```bash
curl http://localhost:3000/api/health
```

Должен вернуться ответ:
```json
{
  "status": "OK",
  "message": "Server is running",
  "database": "Connected to MongoDB Atlas"
}
```

## 📝 Примеры запросов

### Создать событие

```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Концерт в Варшаве",
    "description": "Отличный концерт",
    "city": "Warszawa",
    "date": "2025-12-25T19:00:00Z",
    "price": 100,
    "organizerId": "507f1f77bcf86cd799439011"
  }'
```

### Получить все события

```bash
curl http://localhost:3000/api/events
```

### Получить события по городу

```bash
curl "http://localhost:3000/api/events?city=Warszawa"
```

## 🔒 Безопасность

- Не коммитьте файл `.env` в git
- Используйте сильный JWT_SECRET в продакшене
- Настройте CORS для продакшена
- Добавьте rate limiting
- Используйте HTTPS в продакшене

## 🐛 Решение проблем

### Ошибка подключения к MongoDB

1. Проверьте правильность пароля в `.env`
2. Убедитесь, что ваш IP добавлен в Network Access
3. Проверьте connection string

### Порт уже занят

Измените `PORT` в `.env` файле на другой порт (например, 3001)













