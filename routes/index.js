var express = require('express');
var createError = require('http-errors');
var Book = require('../models/book');
var requireAuth = require('../middleware/require-auth');

var router = express.Router();

var REQUIRED = { title: 'Title', authors: 'Author(s)', published: 'Date of Publication', publisher: 'Publisher' };

function bookFromForm(body) {
  function clean(v) { return (v || '').trim(); }
  return {
    title: clean(body.title),
    authors: clean(body.authors),
    published: clean(body.published),
    publisher: clean(body.publisher),
    owned: body.owned === 'on',
    ddc: clean(body.ddc),
    lcc: clean(body.lcc),
    isbn10: clean(body.isbn10),
    isbn13: clean(body.isbn13)
  };
}

function validate(book) {
  return Object.keys(REQUIRED).filter(function (f) { return !book[f]; })
    .map(function (f) { return REQUIRED[f] + ' is required.'; });
}

/* GET home page. */
router.get('/', function(req, res, next) {
  res.render('index', { title: 'Home', active: 'home' });
});

router.get('/books', async function (req, res, next) {
  try {
    var books = await Book.list();
    res.render('books', { title: 'My Books', active: 'books', books: books });
  } catch (err) { next(err); }
});

// CRUD Functionality (create, update and delete require login)
router.get('/books/add', requireAuth, function (req, res) {
  res.render('add-book', { title: 'Add a Book', active: 'add', book: {}, errors: [] });
});


router.post('/books/add', requireAuth, async function (req, res, next) {
  try {
    var book = bookFromForm(req.body);
    var errors = validate(book);
    if (errors.length) {
      return res.status(400).render('add-book', { title: 'Add a Book', active: 'add', book: book, errors: errors });
    }
    await Book.create(book);
    res.redirect('/books');
  } catch (err) { next(err); }
});

router.get('/books/edit/:id', requireAuth, async function (req, res, next) {
  try {
    var book = await Book.findById(req.params.id);
    if (!book) return next(createError(404, 'Book not found'));
    res.render('edit-book', { title: 'Edit Book', active: 'books', book: book, errors: [] });
  } catch (err) { next(err); }
});

router.post('/books/edit/:id', requireAuth, async function (req, res, next) {
  try {
    var book = bookFromForm(req.body);
    book.id = req.params.id;
    var errors = validate(book);
    if (errors.length) {
      return res.status(400).render('edit-book', { title: 'Edit Book', active: 'books', book: book, errors: errors });
    }
    var updated = await Book.update(req.params.id, book);
    if (!updated) return next(createError(404, 'Book not found'));
    res.redirect('/books');
  } catch (err) { next(err); }
});

router.post('/books/delete/:id', requireAuth, async function (req, res, next) {
  try {
    await Book.remove(req.params.id);
    res.redirect('/books');
  } catch (err) { next(err); }
});

module.exports = router;
