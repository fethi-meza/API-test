const { readDB, writeDB } = require('../utils/db');

exports.getAllCategories = (req, res) => res.json(readDB('categories'));
exports.getCategory = (req, res) => {
  const categories = readDB('categories');
  const cat = categories.find(c => c.id === Number(req.params.id));
  if (!cat) return res.status(404).json({ error: 'Not found' });
  res.json(cat);
};
exports.createCategory = (req, res) => {
  const categories = readDB('categories');
  const cat = { id: categories.length+1, ...req.body };
  categories.push(cat);
  writeDB('categories', categories);
  res.status(201).json(cat);
};
exports.updateCategory = (req, res) => {
  const categories = readDB('categories');
  const cat = categories.find(c => c.id === Number(req.params.id));
  if (!cat) return res.status(404).json({ error: 'Not found' });
  Object.assign(cat, req.body);
  writeDB('categories', categories);
  res.json(cat);
};
exports.deleteCategory = (req, res) => {
  let categories = readDB('categories');
  categories = categories.filter(c => c.id !== Number(req.params.id));
  writeDB('categories', categories);
  res.status(204).send();
};
