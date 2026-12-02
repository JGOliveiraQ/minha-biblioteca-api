const mongoose = require('mongoose');

const BOOK_STATUS = ['quero_ler', 'lendo', 'lido'];

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'O título é obrigatório.'],
      trim: true,
      maxlength: [120, 'O título deve ter no máximo 120 caracteres.'],
    },
    author: {
      type: String,
      required: [true, 'O autor é obrigatório.'],
      trim: true,
      maxlength: [120, 'O autor deve ter no máximo 120 caracteres.'],
    },
    genre: {
      type: String,
      trim: true,
      maxlength: [60, 'O gênero deve ter no máximo 60 caracteres.'],
      default: 'Não informado',
    },
    year: {
      type: Number,
      min: [0, 'O ano deve ser maior ou igual a 0.'],
      max: [2100, 'O ano deve ser menor ou igual a 2100.'],
      default: null,
    },
    status: {
      type: String,
      enum: {
        values: BOOK_STATUS,
        message: 'Status inválido. Use quero_ler, lendo ou lido.',
      },
      default: 'quero_ler',
    },
    rating: {
      type: Number,
      min: [0, 'A avaliação mínima é 0.'],
      max: [5, 'A avaliação máxima é 5.'],
      default: 0,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'As anotações devem ter no máximo 1000 caracteres.'],
      default: '',
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Expõe "id" em vez de "_id" no JSON devolvido pela API.
bookSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    return ret;
  },
});

bookSchema.index({ title: 'text', author: 'text' });

const Book = mongoose.model('Book', bookSchema);

module.exports = Book;
module.exports.BOOK_STATUS = BOOK_STATUS;
