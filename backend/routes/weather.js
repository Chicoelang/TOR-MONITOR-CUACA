// ===========================================
// WEATHER ROUTES
// Semua endpoint untuk weather API
// ===========================================

const express = require('express');
const router = express.Router();
const weatherController = require('../controllers/weatherController');

// ===========================================
// WEATHER READINGS ROUTES
// ===========================================

// GET all readings with pagination
// Example: GET /api/weather/readings?limit=50
router.get('/readings', weatherController.getLatestReadings);

// GET single reading by ID
// Example: GET /api/weather/readings/123e4567-e89b-12d3-a456-426614174000
router.get('/readings/:id', weatherController.getReadingById);

// POST new reading
// Example: POST /api/weather/readings
// Body: { temperature, humidity, pressure, wind_speed, weather_condition, location }
router.post('/readings', weatherController.addReading);

// ===========================================
// STATISTICS ROUTE
// ===========================================

// GET weather statistics
// Example: GET /api/weather/statistics?hours=24
router.get('/statistics', weatherController.getStatistics);

// ===========================================
// LOCATION ROUTES
// ===========================================

// GET all locations with latest data
// Example: GET /api/weather/locations
router.get('/locations', weatherController.getAllLocations);

// GET readings by location
// Example: GET /api/weather/locations/Jakarta?limit=20
router.get('/locations/:location', weatherController.getReadingsByLocation);

// ===========================================
// ALERT SETTINGS ROUTES
// ===========================================

// GET all alert settings
// Example: GET /api/weather/alerts
router.get('/alerts', weatherController.getAlerts);

// UPDATE alert setting
// Example: PUT /api/weather/alerts/123e4567-e89b-12d3-a456-426614174000
// Body: { threshold_min: 0, threshold_max: 35, is_active: true }
router.put('/alerts/:id', weatherController.updateAlert);

module.exports = router;