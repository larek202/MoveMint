const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Event = require('../models/Event');
const jwt = require('jsonwebtoken');

// Простое middleware аутентификации (как в events.js)
const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ error: 'Токен не предоставлен' });
    }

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

// GET /api/favorites - получить избранное пользователя
router.get('/', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('favorites');
    const ids = (user.favorites || []).map((f) => f._id);
    res.json({ ids, events: user.favorites || [] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/favorites/:eventId - добавить в избранное
router.post('/:eventId', authenticate, async (req, res) => {
  try {
    const { eventId } = req.params;
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: 'Событие не найдено' });
    }

    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { favorites: eventId },
    });

    const user = await User.findById(req.user._id).populate('favorites');
    const ids = (user.favorites || []).map((f) => f._id);
    res.json({ ids, events: user.favorites || [] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/favorites/:eventId - убрать из избранного
router.delete('/:eventId', authenticate, async (req, res) => {
  try {
    const { eventId } = req.params;
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { favorites: eventId },
    });

    const user = await User.findById(req.user._id).populate('favorites');
    const ids = (user.favorites || []).map((f) => f._id);
    res.json({ ids, events: user.favorites || [] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;












