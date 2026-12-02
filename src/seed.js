require('dotenv').config();

const { connectDatabase, disconnectDatabase } = require('./config/db');
const Book = require('./models/Book');

const books = [
  {
    title: 'O Senhor dos Anéis: A Sociedade do Anel',
    author: 'J. R. R. Tolkien',
    genre: 'Fantasia',
    year: 1954,
    status: 'lendo',
    rating: 5,
    notes: 'Relendo pela terceira vez. A construção da Terra-média é impressionante.',
  },
  {
    title: '1984',
    author: 'George Orwell',
    genre: 'Distopia',
    year: 1949,
    status: 'lido',
    rating: 5,
    notes: 'Leitura obrigatória. Fica ainda mais atual a cada ano.',
  },
  {
    title: 'Dom Casmurro',
    author: 'Machado de Assis',
    genre: 'Romance',
    year: 1899,
    status: 'lido',
    rating: 4,
    notes: 'Capitu traiu ou não? Vale reler com atenção aos detalhes.',
  },
  {
    title: 'Sapiens: Uma Breve História da Humanidade',
    author: 'Yuval Noah Harari',
    genre: 'Não ficção',
    year: 2011,
    status: 'quero_ler',
    rating: 0,
    notes: '',
  },
  {
    title: 'O Hobbit',
    author: 'J. R. R. Tolkien',
    genre: 'Fantasia',
    year: 1937,
    status: 'lido',
    rating: 5,
    notes: 'Aventura leve e divertida, ótima porta de entrada para Tolkien.',
  },
  {
    title: 'A Revolução dos Bichos',
    author: 'George Orwell',
    genre: 'Fábula',
    year: 1945,
    status: 'quero_ler',
    rating: 0,
    notes: '',
  },
  {
    title: 'Código Limpo',
    author: 'Robert C. Martin',
    genre: 'Tecnologia',
    year: 2008,
    status: 'lendo',
    rating: 4,
    notes: 'Boas práticas que servem para qualquer linguagem.',
  },
];

async function seed() {
  try {
    await connectDatabase(process.env.MONGODB_URI);
    await Book.deleteMany({});
    const created = await Book.insertMany(books);
    console.log(`[seed] ${created.length} livros cadastrados com sucesso.`);
  } catch (error) {
    console.error('[seed] falhou:', error.message);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}

seed();
