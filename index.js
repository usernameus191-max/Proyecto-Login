import express from 'express';
import path from 'path';
import conectarBD from './bd/bd.js';
import trenesRouter from './routes/trenes.js';
import reservasRouter from './routes/reservas.js';

// 🔹 NUEVAS IMPORTACIONES
import cookieParser from 'cookie-parser';
import session from 'express-session';
import dotenv from 'dotenv';
import authRouter from './routes/auth.js';
import userRouter from './routes/userRoutes.js';
import adminRouter from './routes/adminRoutes.js';
import seed from './seed.js';

// Cargar variables de entorno (.env)
dotenv.config();

const __dirname = path.resolve();
const app = express();

// 🔹 Middlewares
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

// 🔹 Configuración de sesión
app.use(session({
  name: 'sid',
  secret: process.env.SESSION_SECRET || 'secretkeyboardcat',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 2, // 2 horas
    sameSite: true,
    httpOnly: true
  }
}));

// Hacer disponible el usuario de sesión en las vistas (res.locals.user)
app.use((req, res, next) => {
  res.locals.user = req.session && req.session.user ? req.session.user : null;
  next();
});

// 🔹 Archivos estáticos
app.use('/css', express.static(path.join(__dirname, 'public', 'css')));
app.use(express.static(path.join(__dirname, 'public')));

// 🔹 Motor de vistas EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// 🔹 Rutas de autenticación
app.get('/login', (req, res) => {
  // Si ya está logueado, redirigir según su rol
  if(req.session && req.session.user) {
    // Ambos roles van a la página principal
    return res.redirect('/');
  }
  res.render('login');
});

app.get('/register', (req, res) => {
  // Si ya está logueado, redirigir según su rol
  if(req.session && req.session.user) {
    // Ambos roles van a la página principal
    return res.redirect('/');
  }
  res.render('register');
});

app.get('/auth/logout', (req, res) => {
  req.session.destroy(err => {
    if(err) return res.status(500).json({ message: 'error logging out' });
    res.clearCookie('sid');
    res.redirect('/login');
  });
});

// 🔹 Rutas principales
app.get('/', (req, res) => res.render('index'));

// 🔹 Rutas originales del proyecto
app.use('/trenes', trenesRouter);
app.use('/reservas', reservasRouter);

// 🔹 RUTAS DE AUTENTICACIÓN Y ROLES
app.use('/auth', authRouter);   // login / logout
app.use('/user', userRouter);   // rutas del usuario normal
app.use('/admin', adminRouter); // rutas del administrador

// 🔹 Puerto
const PORT = process.env.PORT || 3000;

// 🔹 Conectar a la base de datos y crear usuarios base
conectarBD()
  .then(async () => {
    await seed(); // crea usuario normal y admin si no existen
    app.listen(PORT, () => console.log('✓ Servidor iniciado en puerto ' + PORT));
  })
  .catch(err => console.error('Error iniciando servidor:', err));
