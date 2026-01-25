require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');

// Импорт роутов
const eventRoutes = require('./routes/events');
const authRoutes = require('./routes/auth');
const organizerRoutes = require('./routes/organizer');
const uploadRoutes = require('./routes/upload');
const favoriteRoutes = require('./routes/favorites');
const bookingRoutes = require('./routes/bookings');
const likeRoutes = require('./routes/likes');
const pushTokenRoutes = require('./routes/pushTokens');
const pushTestRoutes = require('./routes/pushTest');
const Like = require('./models/Like');
const User = require('./models/User');
const { startReminderScheduler } = require('./utils/pushReminders');

const app = express();

// Подключение к MongoDB
connectDB();

// Jednorazowa (idempotentna) migracja starych "favorites" z User do kolekcji "likes"
const migrateFavoritesToLikes = async () => {
  try {
    const users = await User.find({ favorites: { $exists: true, $not: { $size: 0 } } }).select('favorites _id');
    let created = 0;
    for (const user of users) {
      for (const favId of user.favorites) {
        if (!favId) continue;
        await Like.updateOne(
          { userId: user._id, eventId: favId },
          { $setOnInsert: { userId: user._id, eventId: favId, createdAt: new Date() } },
          { upsert: true }
        );
        created += 1;
      }
    }
    if (created) {
      console.log(`🩹 Migrated favorites to likes: ${created} records`);
    }
  } catch (e) {
    console.warn('⚠️ Favorites→Likes migration failed:', e.message);
  }
};

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Логирование запросов (для разработки)
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });
}

// Роуты
app.use('/api/events', eventRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/organizer', organizerRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/likes', likeRoutes);
app.use('/api/push-tokens', pushTokenRoutes);
app.use('/api/push-test', pushTestRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Serwer działa',
    database: 'Połączono z MongoDB Atlas'
  });
});

// Обработка 404
app.use((req, res) => {
  res.status(404).json({ error: 'Nie znaleziono endpointu' });
});

// Обработка ошибок
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Wewnętrzny błąd serwera',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 API available at http://localhost:${PORT}/api`);
  console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
});

startReminderScheduler();

// Opcjonalna migracja favorites→likes (włącz przez RUN_FAV_MIGRATION=true)
if (process.env.RUN_FAV_MIGRATION === 'true') {
  migrateFavoritesToLikes()
    .then(() => console.log('🩹 Favorites→Likes migration completed'))
    .catch((e) => console.warn('⚠️ Favorites→Likes migration error:', e.message));
}

