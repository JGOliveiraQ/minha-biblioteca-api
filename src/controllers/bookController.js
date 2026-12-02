const mongoose = require('mongoose');
const Book = require('../models/Book');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { BOOK_STATUS } = require('../models/Book');

// Apenas estes campos podem ser criados/atualizados via API.
const ALLOWED_FIELDS = ['title', 'author', 'genre', 'year', 'status', 'rating', 'notes'];

function pickBookFields(body = {}) {
  return ALLOWED_FIELDS.reduce((data, field) => {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
    return data;
  }, {});
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function assertValidId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Identificador inválido.', 400);
  }
}

/**
 * GET /api/books
 * Filtros opcionais: ?status=lido&search=harry&sort=titulo
 */
const listBooks = asyncHandler(async (req, res) => {
  const { status, search, sort } = req.query;
  const filter = {};

  if (status) {
    if (!BOOK_STATUS.includes(status)) {
      throw new AppError('Status inválido. Use quero_ler, lendo ou lido.', 400);
    }
    filter.status = status;
  }

  if (search && String(search).trim()) {
    const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
    filter.$or = [{ title: regex }, { author: regex }, { genre: regex }];
  }

  const sortOptions = {
    recentes: { createdAt: -1 },
    antigos: { createdAt: 1 },
    titulo: { title: 1 },
    avaliacao: { rating: -1 },
  };

  const books = await Book.find(filter).sort(sortOptions[sort] || sortOptions.recentes);

  res.json(books);
});

/**
 * GET /api/books/stats
 * Resumo usado pelos cards do aplicativo.
 */
const getBookStats = asyncHandler(async (_req, res) => {
  const [summary] = await Book.aggregate([
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        mediaAvaliacao: { $avg: '$rating' },
      },
    },
  ]);

  const grouped = await Book.aggregate([{ $group: { _id: '$status', total: { $sum: 1 } } }]);

  const porStatus = BOOK_STATUS.reduce((acc, status) => ({ ...acc, [status]: 0 }), {});
  grouped.forEach((item) => {
    porStatus[item._id] = item.total;
  });

  res.json({
    total: summary ? summary.total : 0,
    mediaAvaliacao: summary ? Number(summary.mediaAvaliacao.toFixed(1)) : 0,
    porStatus,
  });
});

/**
 * GET /api/books/:id
 */
const getBookById = asyncHandler(async (req, res) => {
  assertValidId(req.params.id);

  const book = await Book.findById(req.params.id);
  if (!book) {
    throw new AppError('Livro não encontrado.', 404);
  }

  res.json(book);
});

/**
 * POST /api/books
 */
const createBook = asyncHandler(async (req, res) => {
  const book = await Book.create(pickBookFields(req.body));
  res.status(201).json(book);
});

/**
 * PUT /api/books/:id
 */
const updateBook = asyncHandler(async (req, res) => {
  assertValidId(req.params.id);

  const data = pickBookFields(req.body);
  if (Object.keys(data).length === 0) {
    throw new AppError('Informe ao menos um campo para atualizar.', 400);
  }

  const book = await Book.findByIdAndUpdate(req.params.id, data, {
    new: true,
    runValidators: true,
    context: 'query',
  });

  if (!book) {
    throw new AppError('Livro não encontrado.', 404);
  }

  res.json(book);
});

/**
 * DELETE /api/books/:id
 */
const deleteBook = asyncHandler(async (req, res) => {
  assertValidId(req.params.id);

  const book = await Book.findByIdAndDelete(req.params.id);
  if (!book) {
    throw new AppError('Livro não encontrado.', 404);
  }

  res.status(204).send();
});

module.exports = {
  listBooks,
  getBookStats,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
};
