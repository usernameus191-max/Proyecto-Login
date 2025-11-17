import jwt from 'jsonwebtoken';

// Try to authenticate from session (req.session.user) OR Authorization: Bearer <token>
export async function requireSessionOrJwt(req, res, next){
  // check session first
  if(req.session && req.session.user){
    console.log(`✓ Acceso autorizado por sesión: ${req.session.user.username} (${req.session.user.role})`);
    req.user = req.session.user;
    return next();
  }
  // check jwt
  const auth = req.headers.authorization;
  if(auth && auth.startsWith('Bearer ')){
    const token = auth.split(' ')[1];
    try{
      const payload = jwt.verify(token, process.env.JWT_SECRET || 'jwtsecret');
      console.log(`✓ Acceso autorizado por JWT: ${payload.username} (${payload.role})`);
      req.user = { id: payload.id, username: payload.username, role: payload.role };
      return next();
    }catch(err){
      console.log('✗ Token JWT inválido o expirado');
      return res.status(401).json({ message: 'Token inválido o expirado' });
    }
  }
  // not authenticated
  console.log(`✗ Acceso denegado - No autenticado`);
  if(req.accepts('html')) return res.redirect('/login');
  return res.status(401).json({ message: 'No autenticado' });
}

// role check - 'normal' or 'admin'
export function requireRole(role){
  return (req, res, next) => {
    if(!req.user) {
      console.log('✗ Acceso denegado - Usuario no definido');
      return res.status(401).json({ message: 'No autenticado' });
    }
    
    const userRole = req.user.role;
    const username = req.user.username;
    
    if(role === 'normal'){
      // both normal and admin allowed
      if(userRole === 'normal' || userRole === 'admin') {
        console.log(`✓ Autorización permitida: ${username} tiene rol ${userRole}, accediendo a ruta para ${role}`);
        return next();
      }
    }else if(role === 'admin'){
      if(userRole === 'admin') {
        console.log(`✓ Autorización permitida: ${username} es admin, accediendo a ruta de administrador`);
        return next();
      }
    }
    
    // forbidden
    console.log(`✗ Acceso denegado: ${username} (${userRole}) intentó acceder a ruta de ${role}`);
    if(req.accepts('html')) return res.redirect('/login');
    return res.status(403).json({ message: 'Acceso denegado - Rol insuficiente' });
  }
}
