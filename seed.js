import User from './models/User.js';

async function seed() {
  try {
    // Verificar si ya existen usuarios
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      console.log('✓ Usuarios ya existen en la BD');
      return;
    }

    // Crear usuario normal
    const userNormal = await User.create({
      username: 'usuario',
      password: 'usuario123',
      role: 'normal'
    });
    console.log('✓ Usuario normal creado:', userNormal.username);

    // Crear usuario admin
    const userAdmin = await User.create({
      username: 'admin',
      password: 'admin123',
      role: 'admin'
    });
    console.log('✓ Usuario admin creado:', userAdmin.username);
  } catch (err) {
    console.error('Error en seed:', err);
  }
}

export default seed;
