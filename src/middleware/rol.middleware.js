export const checkRole = (rolRequerido) => (req, res, next) => {
  if (req.user.role !== rolRequerido) {
    return res.status(403).json({ message: 'Sin permisos suficientes' });
  }
  next();
};
