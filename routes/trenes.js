import express from 'express';
import Tren from '../models/Tren.js';
import { requireSessionOrJwt, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Listar trenes (solo admin)
router.get('/', requireSessionOrJwt, requireRole('admin'), async (req, res) => {
  const trenes = await Tren.find().lean();
  res.render('trenes', { trenes });
});

// Crear tren - formulario (solo admin)
router.get('/nuevo', requireSessionOrJwt, requireRole('admin'), (req, res) => res.render('nuevoTren'));

// Crear tren - acción (solo admin)
router.post('/', requireSessionOrJwt, requireRole('admin'), async (req, res) => {
  const { nombre, codigo, totalAsientos } = req.body;
  const tren = new Tren({ nombre, codigo, totalAsientos, asientosDisponibles: Number(totalAsientos) });
  await tren.save();
  res.redirect('/trenes');
});

// Editar tren - formulario (solo admin)
router.get('/editar/:id', requireSessionOrJwt, requireRole('admin'), async (req, res) => {
  const tren = await Tren.findById(req.params.id).lean();
  res.render('editarTren', { tren });
});

// Actualizar tren (solo admin)
router.post('/editar/:id', requireSessionOrJwt, requireRole('admin'), async (req, res) => {
  const { nombre, totalAsientos } = req.body;
  const tren = await Tren.findById(req.params.id);
  if (!tren) return res.redirect('/trenes');
  const diferencia = Number(totalAsientos) - tren.totalAsientos;
  tren.nombre = nombre;
  tren.totalAsientos = Number(totalAsientos);
  tren.asientosDisponibles = tren.asientosDisponibles + diferencia;
  await tren.save();
  res.redirect('/trenes');
});

// Eliminar tren (solo admin)
router.post('/eliminar/:id', requireSessionOrJwt, requireRole('admin'), async (req, res) => {
  await Tren.findByIdAndDelete(req.params.id);
  res.redirect('/trenes');
});

export default router;
