import express from 'express';
import { requireSessionOrJwt, requireRole } from '../middleware/auth.js';
import User from '../models/User.js';

const router = express.Router();

// Admin users list
router.get('/users', requireSessionOrJwt, requireRole('admin'), async (req, res) => {
  try {
    const users = await User.find().select('username role createdAt _id').lean();
    res.render('adminUsers', { users, user: req.user });
  } catch (err) {
    console.error('Error obteniendo usuarios:', err);
    res.status(500).json({ message: 'Error obteniendo usuarios' });
  }
});

// API: obtener usuarios (JSON)
router.get('/api/users', requireSessionOrJwt, requireRole('admin'), async (req, res) => {
  try {
    const users = await User.find().select('username role createdAt _id').lean();
    res.json(users);
  } catch (err) {
    console.error('Error:', err);
    res.status(500).json({ message: 'Error' });
  }
});

// API: eliminar usuario
router.delete('/api/users/:id', requireSessionOrJwt, requireRole('admin'), async (req, res) => {
  try {
    const userId = req.params.id;
    
    // No permitir eliminar el propio admin
    if (userId === req.user.id) {
      return res.status(403).json({ message: 'No puedes eliminar tu propia cuenta' });
    }

    const user = await User.findByIdAndDelete(userId);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

    console.log(`✓ Usuario eliminado: ${user.username} (ID: ${userId})`);
    res.json({ message: 'Usuario eliminado', user });
  } catch (err) {
    console.error('Error eliminando usuario:', err);
    res.status(500).json({ message: 'Error eliminando usuario' });
  }
});

// API: cambiar rol de usuario
router.put('/api/users/:id/role', requireSessionOrJwt, requireRole('admin'), async (req, res) => {
  try {
    const userId = req.params.id;
    const { role } = req.body;

    // Validar rol
    if (!['normal', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Rol inválido' });
    }

    // No permitir cambiar el rol del propio admin
    if (userId === req.user.id && role !== 'admin') {
      return res.status(403).json({ message: 'No puedes cambiar tu propio rol de admin' });
    }

    const user = await User.findByIdAndUpdate(userId, { role }, { new: true }).select('username role _id');
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

    console.log(`✓ Rol actualizado: ${user.username} → ${role}`);
    res.json({ message: 'Rol actualizado', user });
  } catch (err) {
    console.error('Error actualizando rol:', err);
    res.status(500).json({ message: 'Error actualizando rol' });
  }
});

export default router;
