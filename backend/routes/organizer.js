const express = require('express');
const router = express.Router();
const Organization = require('../models/Organization');
const User = require('../models/User');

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

// POST /api/organizer/register - Регистрация организатора
router.post('/register', authenticate, async (req, res) => {
  try {
    const { name, description, contactEmail, contactPhone, website, address } = req.body;

    // Валидация
    if (!name || !name.trim()) {
      return res.status(400).json({ 
        error: 'Название организации обязательно' 
      });
    }

    // Проверка, не является ли пользователь уже организатором
    if (req.user.role === 'organizer') {
      return res.status(400).json({ 
        error: 'Вы уже зарегистрированы как организатор' 
      });
    }

    // Проверка, не зарегистрирована ли уже организация для этого пользователя
    const existingOrg = await Organization.findOne({ userId: req.user._id });
    if (existingOrg) {
      return res.status(400).json({ 
        error: 'Организация уже зарегистрирована для этого пользователя' 
      });
    }

    // Создание организации
    const organization = new Organization({
      userId: req.user._id,
      name: name.trim(),
      description: description?.trim(),
      contactEmail: contactEmail?.trim(),
      contactPhone: contactPhone?.trim(),
      website: website?.trim(),
      address,
      status: 'approved', // Автоматическое одобрение для упрощения
    });

    await organization.save();

    // Обновление роли пользователя
    req.user.role = 'organizer';
    await req.user.save();

    res.status(201).json({
      message: 'Регистрация организатора прошла успешно',
      organization: {
        id: organization._id,
        name: organization.name,
        description: organization.description,
        status: organization.status,
      },
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
      },
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: error.message });
  }
});

// GET /api/organizer/profile - Получить профиль организатора
router.get('/profile', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'organizer') {
      return res.status(403).json({ error: 'Доступ запрещен. Требуется роль организатора' });
    }

    const organization = await Organization.findOne({ userId: req.user._id });
    
    if (!organization) {
      return res.status(404).json({ error: 'Организация не найдена' });
    }

    res.json({ organization });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;





