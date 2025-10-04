const express = require('express');
const router = express.Router();
const locationController = require('../controllers/locationController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const { validateLocation } = require('../utils/validation');

router.get('/', locationController.getAllLocations);
router.get('/:id', locationController.getLocation);
router.post('/', authMiddleware, adminMiddleware, validateLocation, locationController.createLocation);
router.put('/:id', authMiddleware, adminMiddleware, validateLocation, locationController.updateLocation);
router.delete('/:id', authMiddleware, adminMiddleware, locationController.deleteLocation);

module.exports = router;
