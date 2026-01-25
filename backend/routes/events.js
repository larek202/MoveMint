const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const User = require('../models/User');
const Organization = require('../models/Organization');

// Middleware для проверки аутентификации
const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'Токен не предоставлен' });
    }

    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Невалидный или истекший токен' });
    }
    res.status(500).json({ error: error.message });
  }
};

// GET /api/events - Получить все события с фильтрацией
router.get('/', async (req, res) => {
  try {
    const { city, search, organizerId, page = 1, limit = 20 } = req.query;
    
    // Построение запроса
    let query = {};
    
    if (city) {
      query.city = new RegExp(city, 'i');
    }
    
    if (organizerId) {
      query.organizerId = organizerId;
    }
    
    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { city: new RegExp(search, 'i') },
      ];
    }
    
    // Пагинация
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const events = await Event.find(query)
      .populate('organizerId', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const organizerIds = events
      .map((event) => event.organizerId?._id || event.organizerId)
      .filter(Boolean);
    const organizations = organizerIds.length
      ? await Organization.find({ userId: { $in: organizerIds } }).select('userId name')
      : [];
    const orgNameByUserId = organizations.reduce((acc, org) => {
      acc[org.userId.toString()] = org.name;
      return acc;
    }, {});

    const mappedEvents = events.map((event) => {
      const ev = event.toObject ? event.toObject() : event;
      const organizerId = ev.organizerId?._id || ev.organizerId;
      return {
        ...ev,
        organizationName: organizerId ? orgNameByUserId[organizerId.toString()] : undefined,
      };
    });
    
    const total = await Event.countDocuments(query);
    
    res.json({
      events: mappedEvents,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/events/:id - Получить одно событие
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('organizerId', 'name email avatar');
    
    if (!event) {
      return res.status(404).json({ error: 'Событие не найдено' });
    }
    
    const organizerId = event.organizerId?._id || event.organizerId;
    const organization = organizerId
      ? await Organization.findOne({ userId: organizerId }).select(
          'name description contactEmail contactPhone website city logoUrl nip regon facebook instagram address'
        )
      : null;
    const response = event.toObject ? event.toObject() : event;
    res.json({
      ...response,
      organizationName: organization?.name,
      organization,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/events - Создать событие (только для организаторов)
router.post('/', authenticate, async (req, res) => {
  try {
    // Проверка, что пользователь является организатором
    if (req.user.role !== 'organizer') {
      return res.status(403).json({ 
        error: 'Только организаторы могут создавать события' 
      });
    }

    // Создаем событие с автоматическим указанием организатора
    const payload = { ...req.body };
    if (Array.isArray(payload.categories) && payload.categories.length > 0) {
      payload.categories = payload.categories.filter(Boolean);
      // Для совместимости запишем первую категорию в поле category
      payload.category = payload.categories[0];
    }
    const event = new Event({
      ...payload,
      organizerId: req.user._id, // Автоматически подставляем ID организатора из токена
    });
    
    await event.save();
    
    const populatedEvent = await Event.findById(event._id)
      .populate('organizerId', 'name email');
    
    res.status(201).json(populatedEvent);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/events/:id - Обновить событие (только владелец)
router.put('/:id', authenticate, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({ error: 'Событие не найдено' });
    }

    // Проверка, что пользователь является владельцем события
    if (event.organizerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Вы можете редактировать только свои события' });
    }

    const payload = { ...req.body };
    if (Array.isArray(payload.categories) && payload.categories.length > 0) {
      payload.categories = payload.categories.filter(Boolean);
      payload.category = payload.categories[0];
    }

    const updatedEvent = await Event.findByIdAndUpdate(
      req.params.id,
      payload,
      { new: true, runValidators: true }
    ).populate('organizerId', 'name email');
    
    res.json(updatedEvent);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/events/:id - Удалить событие (только владелец)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({ error: 'Событие не найдено' });
    }

    // Проверка, что пользователь является владельцем события
    if (event.organizerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Вы можете удалять только свои события' });
    }

    await Event.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Событие успешно удалено', id: event._id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

