const fs = require('fs');
const path = require('path');

function readDB(collection) {
  const file = path.join(__dirname, `../db/${collection}.json`);
  if (!fs.existsSync(file)) fs.writeFileSync(file, '[]');
  return JSON.parse(fs.readFileSync(file));
}

function writeDB(collection, data) {
  const file = path.join(__dirname, `../db/${collection}.json`);
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

module.exports = { readDB, writeDB };
