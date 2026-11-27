var mongoose = require('mongoose');

var bookSchema = new mongoose.Schema({
  title:     { type: String, required: true, trim: true },
  authors:   { type: String, required: true, trim: true },
  published: { type: String, required: true }, 
  publisher: { type: String, required: true, trim: true },
  owned:     { type: Boolean, required: true, default: false },
  ddc:       { type: String, trim: true, default: '' },
  lcc:       { type: String, trim: true, default: '' },
  isbn10:    { type: String, trim: true, default: '' },
  isbn13:    { type: String, trim: true, default: '' }
}, { timestamps: true });

var Book = mongoose.model('Book', bookSchema);

function validId(id) { return mongoose.isValidObjectId(id); }

async function list()           { return Book.find().sort({ title: 1 }); }
async function findById(id)     { return validId(id) ? Book.findById(id) : null; }
async function create(data)     { return Book.create(data); }
async function update(id, data) { return validId(id) ? Book.findByIdAndUpdate(id, data, { new: true, runValidators: true }) : null; }
async function remove(id)       { if (validId(id)) await Book.findByIdAndDelete(id); }

module.exports = { list, findById, create, update, remove };