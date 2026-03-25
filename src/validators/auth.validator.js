import { check, validationResult } from 'express-validator';

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

export const validateRegister = [
  check('name')
    .notEmpty().withMessage('El nombre es requerido')
    .isLength({ min: 2 }).withMessage('El nombre debe tener al menos 2 caracteres'),
  check('email')
    .notEmpty().withMessage('El email es requerido')
    .isEmail().withMessage('Formato de email no válido'),
  check('password')
    .notEmpty().withMessage('La contraseña es requerida')
    .isLength({ min: 8 }).withMessage('La contraseña debe tener al menos 8 caracteres'),
  handleValidationErrors
];

export const validateChangePassword = [
  check('currentPassword')
    .notEmpty().withMessage('La contraseña actual es requerida'),
  check('newPassword')
    .notEmpty().withMessage('La nueva contraseña es requerida')
    .isLength({ min: 8 }).withMessage('La nueva contraseña debe tener al menos 8 caracteres'),
  handleValidationErrors
];

export const validateLogin = [
  check('email')
    .notEmpty().withMessage('El email es requerido')
    .isEmail().withMessage('Formato de email no válido'),
  check('password')
    .notEmpty().withMessage('La contraseña es requerida'),
  handleValidationErrors
];
