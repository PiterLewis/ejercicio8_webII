import { check, validationResult } from 'express-validator';

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

export const validateCreatePodcast = [
  check('title')
    .notEmpty().withMessage('El título es requerido')
    .isLength({ min: 3 }).withMessage('El título debe tener al menos 3 caracteres'),
  check('description')
    .notEmpty().withMessage('La descripción es requerida')
    .isLength({ min: 10 }).withMessage('La descripción debe tener al menos 10 caracteres'),
  check('category')
    .optional()
    .isIn(['tech', 'science', 'history', 'comedy', 'news'])
    .withMessage('Categoría no válida. Opciones: tech, science, history, comedy, news'),
  check('duration')
    .optional()
    .isInt({ min: 60 }).withMessage('La duración mínima es 60 segundos'),
  check('episodes')
    .optional()
    .isInt({ min: 1 }).withMessage('El número de episodios debe ser al menos 1'),
  handleValidationErrors
];

export const validateUpdatePodcast = [
  check('title')
    .optional()
    .isLength({ min: 3 }).withMessage('El título debe tener al menos 3 caracteres'),
  check('description')
    .optional()
    .isLength({ min: 10 }).withMessage('La descripción debe tener al menos 10 caracteres'),
  check('category')
    .optional()
    .isIn(['tech', 'science', 'history', 'comedy', 'news'])
    .withMessage('Categoría no válida. Opciones: tech, science, history, comedy, news'),
  check('duration')
    .optional()
    .isInt({ min: 60 }).withMessage('La duración mínima es 60 segundos'),
  check('episodes')
    .optional()
    .isInt({ min: 1 }).withMessage('El número de episodios debe ser al menos 1'),
  handleValidationErrors
];
