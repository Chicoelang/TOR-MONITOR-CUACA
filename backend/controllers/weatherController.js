// ===========================================
// WEATHER CONTROLLER
// Semua logika bisnis untuk weather API
// ===========================================

const { supabase } = require('../config/supabase');

// ===========================================
// GET LATEST READINGS
// GET /api/weather/readings?limit=20
// ===========================================
exports.getLatestReadings = async (req, res, next) => {
    try {
        const limit = parseInt(req.query.limit) || 20;

        const { data, error } = await supabase
            .from('weather_readings')
            .select('*')
            .order('recorded_at', { ascending: false })
            .limit(limit);

        if (error) throw error;

        res.json({
            success: true,
            data: data,
            count: data.length
        });
    } catch (err) {
        next(err);
    }
};

// ===========================================
// GET READING BY ID
// GET /api/weather/readings/:id
// ===========================================
exports.getReadingById = async (req, res, next) => {
    try {
        const { id } = req.params;

        const { data, error } = await supabase
            .from('weather_readings')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;

        if (!data) {
            return res.status(404).json({
                success: false,
                error: 'Reading not found'
            });
        }

        res.json({
            success: true,
            data: data
        });
    } catch (err) {
        next(err);
    }
};

// ===========================================
// ADD NEW READING
// POST /api/weather/readings
// Body: { temperature, humidity, pressure, wind_speed, weather_condition, location }
// ===========================================
exports.addReading = async (req, res, next) => {
    try {
        const { temperature, humidity, pressure, wind_speed, weather_condition, location } = req.body;

        // Validation
        if (!temperature || !humidity || !pressure || !wind_speed || !weather_condition) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields: temperature, humidity, pressure, wind_speed, weather_condition'
            });
        }

        // Insert data
        const { data, error } = await supabase
            .from('weather_readings')
            .insert([{
                temperature: parseFloat(temperature),
                humidity: parseFloat(humidity),
                pressure: parseFloat(pressure),
                wind_speed: parseFloat(wind_speed),
                weather_condition: weather_condition,
                location: location || 'Unknown Location'
            }])
            .select()
            .single();

        if (error) throw error;

        res.status(201).json({
            success: true,
            message: 'Weather reading added successfully',
            data: data
        });
    } catch (err) {
        next(err);
    }
};

// ===========================================
// GET STATISTICS
// GET /api/weather/statistics?hours=24
// ===========================================
exports.getStatistics = async (req, res, next) => {
    try {
        const hours = parseInt(req.query.hours) || 24;
        const timeAgo = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

        const { data, error } = await supabase
            .from('weather_readings')
            .select('temperature, humidity, pressure, wind_speed')
            .gte('recorded_at', timeAgo);

        if (error) throw error;

        if (data.length === 0) {
            return res.json({
                success: true,
                data: null,
                message: 'No data available for the specified time range'
            });
        }

        // Calculate statistics
        const stats = {
            temperature: calculateStats(data.map(d => parseFloat(d.temperature))),
            humidity: calculateStats(data.map(d => parseFloat(d.humidity))),
            pressure: calculateStats(data.map(d => parseFloat(d.pressure))),
            wind_speed: calculateStats(data.map(d => parseFloat(d.wind_speed))),
            total_readings: data.length,
            time_range: `${hours} hours`
        };

        res.json({
            success: true,
            data: stats
        });
    } catch (err) {
        next(err);
    }
};

// ===========================================
// GET ALL LOCATIONS
// GET /api/weather/locations
// ===========================================
exports.getAllLocations = async (req, res, next) => {
    try {
        // Get all unique locations
        const { data: locations, error: locError } = await supabase
            .from('weather_readings')
            .select('location')
            .order('recorded_at', { ascending: false });

        if (locError) throw locError;

        // Get unique locations
        const uniqueLocations = [...new Set(locations.map(item => item.location))];

        // Get latest reading for each location
        const locationsData = await Promise.all(
            uniqueLocations.map(async (location) => {
                const { data, error } = await supabase
                    .from('weather_readings')
                    .select('*')
                    .eq('location', location)
                    .order('recorded_at', { ascending: false })
                    .limit(1)
                    .single();

                if (error) {
                    console.error(`Error fetching data for ${location}:`, error);
                    return null;
                }

                return data;
            })
        );

        // Filter out null values
        const filteredData = locationsData.filter(item => item !== null);

        res.json({
            success: true,
            data: filteredData,
            count: filteredData.length
        });
    } catch (err) {
        next(err);
    }
};

// ===========================================
// GET READINGS BY LOCATION
// GET /api/weather/locations/:location?limit=20
// ===========================================
exports.getReadingsByLocation = async (req, res, next) => {
    try {
        const { location } = req.params;
        const limit = parseInt(req.query.limit) || 20;

        const { data, error } = await supabase
            .from('weather_readings')
            .select('*')
            .eq('location', location)
            .order('recorded_at', { ascending: false })
            .limit(limit);

        if (error) throw error;

        res.json({
            success: true,
            data: data,
            count: data.length,
            location: location
        });
    } catch (err) {
        next(err);
    }
};

// ===========================================
// GET ALL ALERTS
// GET /api/weather/alerts
// ===========================================
exports.getAlerts = async (req, res, next) => {
    try {
        const { data, error } = await supabase
            .from('weather_alerts')
            .select('*')
            .order('created_at', { ascending: true });

        if (error) throw error;

        res.json({
            success: true,
            data: data,
            count: data.length
        });
    } catch (err) {
        next(err);
    }
};

// ===========================================
// UPDATE ALERT
// PUT /api/weather/alerts/:id
// Body: { threshold_min, threshold_max, is_active }
// ===========================================
exports.updateAlert = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { threshold_min, threshold_max, is_active } = req.body;

        // Build update object
        const updateData = {};
        if (threshold_min !== undefined) updateData.threshold_min = parseFloat(threshold_min);
        if (threshold_max !== undefined) updateData.threshold_max = parseFloat(threshold_max);
        if (is_active !== undefined) updateData.is_active = is_active;

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                error: 'No update data provided'
            });
        }

        const { data, error } = await supabase
            .from('weather_alerts')
            .update(updateData)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        if (!data) {
            return res.status(404).json({
                success: false,
                error: 'Alert not found'
            });
        }

        res.json({
            success: true,
            message: 'Alert updated successfully',
            data: data
        });
    } catch (err) {
        next(err);
    }
};

// ===========================================
// HELPER FUNCTION: Calculate Statistics
// ===========================================
function calculateStats(values) {
    if (values.length === 0) {
        return { min: 0, max: 0, avg: 0, current: 0 };
    }

    const sorted = [...values].sort((a, b) => a - b);

    return {
        min: Math.min(...values),
        max: Math.max(...values),
        avg: values.reduce((a, b) => a + b, 0) / values.length,
        current: values[values.length - 1]
    };
}