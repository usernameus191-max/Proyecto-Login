import express from 'express';
import { requireSessionOrJwt, requireRole } from '../middleware/auth.js';

const router = express.Router();

// API endpoint para obtener perfil de usuario
router.get('/profile', requireSessionOrJwt, requireRole('normal'), (req, res) => {
  res.json({ message: 'Welcome user', user: req.user });
});

// Vista del dashboard de usuario
router.get('/dashboard', requireSessionOrJwt, requireRole('normal'), (req, res) => {
  res.render('userDashboard', { user: req.user });
});

export default router;
