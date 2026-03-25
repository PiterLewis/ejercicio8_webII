import mongoose from 'mongoose';

const podcastSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'El título es requerido'],
      trim: true,
      minlength: [3, 'Mínimo 3 caracteres']
    },
    description: {
      type: String,
      required: [true, 'La descripción es requerida'],
      trim: true,
      minlength: [10, 'Mínimo 10 caracteres']
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'El autor es requerido']
    },
    category: {
      type: String,
      enum: {
        values: ['tech', 'science', 'history', 'comedy', 'news'],
        message: '{VALUE} no es una categoría válida'
      }
    },
    duration: {
      type: Number,
      min: [60, 'Duración mínima 60 segundos']
    },
    episodes: {
      type: Number,
      default: 1
    },
    published: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

const Podcast = mongoose.model('Podcast', podcastSchema);

export default Podcast;
