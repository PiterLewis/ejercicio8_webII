import { Router } from 'express';
import * as podcastsController from '../controllers/podcasts.controller.js';
import { authMiddleware } from '../middleware/session.middleware.js';
import { checkRole } from '../middleware/rol.middleware.js';
import { validateCreatePodcast, validateUpdatePodcast } from '../validators/podcast.validator.js';

const router = Router();

/**
 * @openapi
 * /api/podcasts/admin/all:
 *   get:
 *     tags:
 *       - Podcasts
 *     summary: Listar todos los podcasts (incluye no publicados) — solo admin
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista completa de podcasts
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Podcast'
 *       401:
 *         description: Token requerido
 *       403:
 *         description: Sin permisos suficientes
 */
router.get('/admin/all', authMiddleware, checkRole('admin'), podcastsController.getAllPodcasts);

/**
 * @openapi
 * /api/podcasts:
 *   get:
 *     tags:
 *       - Podcasts
 *     summary: Listar podcasts publicados con paginación
 *     parameters:
 *       - name: page
 *         in: query
 *         description: Número de página (por defecto 1)
 *         schema:
 *           type: integer
 *           example: 1
 *       - name: limit
 *         in: query
 *         description: Resultados por página (por defecto 10)
 *         schema:
 *           type: integer
 *           example: 10
 *     responses:
 *       200:
 *         description: Lista paginada de podcasts publicados
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Podcast'
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     total:
 *                       type: integer
 *                     pages:
 *                       type: integer
 */
router.get('/', podcastsController.getPodcasts);

/**
 * @openapi
 * /api/podcasts/{id}:
 *   get:
 *     tags:
 *       - Podcasts
 *     summary: Obtener un podcast por ID
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Podcast encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Podcast'
 *       404:
 *         description: Podcast no encontrado
 */
router.get('/:id', podcastsController.getPodcastById);

/**
 * @openapi
 * /api/podcasts:
 *   post:
 *     tags:
 *       - Podcasts
 *     summary: Crear podcast — requiere autenticación
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, description]
 *             properties:
 *               title:
 *                 type: string
 *                 example: Mi podcast de tecnología
 *               description:
 *                 type: string
 *                 example: Un podcast sobre las últimas tendencias tech
 *               category:
 *                 type: string
 *                 enum: [tech, science, history, comedy, news]
 *               duration:
 *                 type: number
 *                 example: 3600
 *               episodes:
 *                 type: number
 *                 example: 10
 *     responses:
 *       201:
 *         description: Podcast creado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Podcast'
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: Token requerido
 */
router.post('/', authMiddleware, validateCreatePodcast, podcastsController.createPodcast);

/**
 * @openapi
 * /api/podcasts/{id}:
 *   put:
 *     tags:
 *       - Podcasts
 *     summary: Actualizar podcast propio — requiere autenticación
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *               duration:
 *                 type: number
 *               episodes:
 *                 type: number
 *     responses:
 *       200:
 *         description: Podcast actualizado
 *       401:
 *         description: Token requerido
 *       403:
 *         description: Solo el autor puede editar este podcast
 *       404:
 *         description: Podcast no encontrado
 */
router.put('/:id', authMiddleware, validateUpdatePodcast, podcastsController.updatePodcast);

/**
 * @openapi
 * /api/podcasts/{id}:
 *   delete:
 *     tags:
 *       - Podcasts
 *     summary: Eliminar podcast — solo admin
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Podcast eliminado
 *       401:
 *         description: Token requerido
 *       403:
 *         description: Sin permisos suficientes
 *       404:
 *         description: Podcast no encontrado
 */
router.delete('/:id', authMiddleware, checkRole('admin'), podcastsController.deletePodcast);

/**
 * @openapi
 * /api/podcasts/{id}/publish:
 *   patch:
 *     tags:
 *       - Podcasts
 *     summary: Publicar o despublicar podcast — solo admin
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Estado de publicación cambiado
 *       401:
 *         description: Token requerido
 *       403:
 *         description: Sin permisos suficientes
 *       404:
 *         description: Podcast no encontrado
 */
router.patch('/:id/publish', authMiddleware, checkRole('admin'), podcastsController.togglePublish);

export default router;
