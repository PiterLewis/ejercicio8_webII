import Podcast from '../models/podcast.model.js';

// GET /api/podcasts — solo publicados, con paginación opcional
export const getPodcasts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [podcasts, total] = await Promise.all([
      Podcast.find({ published: true })
        .populate('author', 'name email')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      Podcast.countDocuments({ published: true })
    ]);

    return res.status(200).json({
      data: podcasts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener podcasts' });
  }
};

// GET /api/podcasts/:id
export const getPodcastById = async (req, res) => {
  try {
    const podcast = await Podcast.findById(req.params.id).populate('author', 'name email');

    if (!podcast) {
      return res.status(404).json({ message: 'Podcast no encontrado' });
    }

    return res.status(200).json(podcast);
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener el podcast' });
  }
};

// POST /api/podcasts — autenticado
export const createPodcast = async (req, res) => {
  try {
    const podcast = await Podcast.create({
      ...req.body,
      author: req.user._id
    });

    return res.status(201).json(podcast);
  } catch (error) {
    return res.status(500).json({ message: 'Error al crear podcast' });
  }
};

// PUT /api/podcasts/:id — autenticado, solo el autor
export const updatePodcast = async (req, res) => {
  try {
    const podcast = await Podcast.findById(req.params.id);

    if (!podcast) {
      return res.status(404).json({ message: 'Podcast no encontrado' });
    }

    if (podcast.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Solo el autor puede editar este podcast' });
    }

    // Solo se permiten actualizar estos campos — author y published los controla el sistema
    const { title, description, category, duration, episodes } = req.body;
    const allowedUpdates = { title, description, category, duration, episodes };

    // Eliminar campos undefined para no sobreescribir con null
    Object.keys(allowedUpdates).forEach(
      (key) => allowedUpdates[key] === undefined && delete allowedUpdates[key]
    );

    const updated = await Podcast.findByIdAndUpdate(
      req.params.id,
      allowedUpdates,
      { new: true, runValidators: true }
    );

    return res.status(200).json(updated);
  } catch (error) {
    return res.status(500).json({ message: 'Error al actualizar podcast' });
  }
};

// DELETE /api/podcasts/:id — solo admin
export const deletePodcast = async (req, res) => {
  try {
    const podcast = await Podcast.findByIdAndDelete(req.params.id);

    if (!podcast) {
      return res.status(404).json({ message: 'Podcast no encontrado' });
    }

    return res.status(200).json({ message: 'Podcast eliminado correctamente' });
  } catch (error) {
    return res.status(500).json({ message: 'Error al eliminar podcast' });
  }
};

// GET /api/podcasts/admin/all — solo admin, incluye no publicados
export const getAllPodcasts = async (req, res) => {
  try {
    const podcasts = await Podcast.find().populate('author', 'name email');
    return res.status(200).json(podcasts);
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener todos los podcasts' });
  }
};

// PATCH /api/podcasts/:id/publish — solo admin
export const togglePublish = async (req, res) => {
  try {
    const podcast = await Podcast.findById(req.params.id);

    if (!podcast) {
      return res.status(404).json({ message: 'Podcast no encontrado' });
    }

    podcast.published = !podcast.published;
    await podcast.save();

    return res.status(200).json(podcast);
  } catch (error) {
    return res.status(500).json({ message: 'Error al cambiar estado de publicación' });
  }
};
