import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const router = express.Router();

// Login (supports sessions and returns JWT too)
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if(!username || !password) {
      return res.status(400).json({ message: 'Usuario y contraseña requeridos' });
    }
    
    const user = await User.findOne({ username });
    if(!user) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const ok = await user.comparePassword(password);
    if(!ok) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    // create session
    req.session.user = {
      id: user._id.toString(),
      username: user.username,
      role: user.role
    };

    // create jwt
    const token = jwt.sign({
      id: user._id.toString(),
      username: user.username,
      role: user.role
    }, process.env.JWT_SECRET || 'jwtsecret', { expiresIn: '2h' });

    console.log(`✓ Login exitoso: ${username} (${user.role})`);
    return res.json({ 
      message: 'logged in', 
      token, 
      user: { 
        username: user.username, 
        role: user.role,
        id: user._id.toString()
      } 
    });
  } catch (err) {
    console.error('Error en login:', err);
    return res.status(500).json({ message: 'Error en el servidor' });
  }
});

// Logout (destroys session)
router.post('/logout', (req, res) => {
  const username = req.session.user?.username || 'desconocido';
  req.session.destroy(err => {
    if(err) return res.status(500).json({ message: 'error al cerrar sesión' });
    res.clearCookie('sid');
    console.log(`✓ Logout exitoso: ${username}`);
    return res.json({ message: 'logged out' });
  });
});

// Register new user (public) - creates a normal user only
router.post('/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    if(!username || !password) return res.status(400).json({ message: 'Usuario y contraseña requeridos' });

    const exists = await User.findOne({ username });
    if(exists) return res.status(409).json({ message: 'El nombre de usuario ya existe' });

    const user = new User({ username, password, role: 'normal' });
    await user.save();

    // create session
    req.session.user = { id: user._id.toString(), username: user.username, role: user.role };

    // create jwt
    const token = jwt.sign({ id: user._id.toString(), username: user.username, role: user.role }, process.env.JWT_SECRET || 'jwtsecret', { expiresIn: '2h' });

    console.log(`✓ Usuario registrado: ${username} (role: ${user.role})`);
    return res.status(201).json({ message: 'registered', token, user: { username: user.username, role: user.role, id: user._id.toString() } });
  } catch (err) {
    console.error('Error en register:', err);
    return res.status(500).json({ message: 'Error en el servidor' });
  }
});

export default router;
