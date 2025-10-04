const { readDB, writeDB } = require('../utils/db');

exports.getAllLocations = (req, res) => res.json(readDB('locations'));
exports.getLocation = (req, res) => {
  const locations = readDB('locations');
  const loc = locations.find(l => l.id === Number(req.params.id));
  if (!loc) return res.status(404).json({ error: 'Not found' });
  res.json(loc);
};
exports.createLocation = (req, res) => {
  const locations = readDB('locations');
  const loc = { id: locations.length+1, ...req.body };
  locations.push(loc);
  writeDB('locations', locations);
  res.status(201).json(loc);
};
exports.updateLocation = (req, res) => {
  const locations = readDB('locations');
  const loc = locations.find(l => l.id === Number(req.params.id));
  if (!loc) return res.status(404).json({ error: 'Not found' });
  Object.assign(loc, req.body);
  writeDB('locations', locations);
  res.json(loc);
};
exports.deleteLocation = (req, res) => {
  let locations = readDB('locations');
  locations = locations.filter(l => l.id !== Number(req.params.id));
  writeDB('locations', locations);
  res.status(204).send();
};
