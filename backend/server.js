// ===========================================
// WEATHER MONITORING API SERVER
// ===========================================

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { testConnection } = require('./config/supabase');
const weatherRoutes = require('./routes/weather');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

// ===========================================
// MIDDLEWARE
// ===========================================

// CORS configuration
const corsOptions = {
    origin: process.env.ALLOWED_ORIGINS
        ? process.env.ALLOWED_ORIGINS.split(',')
        : '*',
    credentials: true,
    optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// ===========================================
// ROUTES
// ===========================================

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        message: 'Weather Monitoring API',
        version: '1.0.0',
        status: 'running',
        endpoints: {
            readings: {
                getAll: 'GET /api/weather/readings?limit=20',
                getById: 'GET /api/weather/readings/:id',
                create: 'POST /api/weather/readings'
            },
            statistics: {
                get: 'GET /api/weather/statistics?hours=24'
            },
            locations: {
                getAll: 'GET /api/weather/locations',
                getByLocation: 'GET /api/weather/locations/:location?limit=20'
            },
            alerts: {
                getAll: 'GET /api/weather/alerts',
                update: 'PUT /api/weather/alerts/:id'
            }
        },
        documentation: 'See README.md for detailed API documentation'
    });
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// API routes
app.use('/api/weather', weatherRoutes);

// ===========================================
// ERROR HANDLING
// ===========================================

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// ===========================================
// START SERVER
// ===========================================

async function startServer() {
    try {
        // Test database connection
        console.log('🔌 Testing database connection...');
        const connected = await testConnection();

        if (!connected) {
            console.error('❌ Failed to connect to database. Please check your credentials.');
            process.exit(1);
        }

        // Start server
        app.listen(PORT, () => {
            console.log('\n' + '='.repeat(50));
            console.log('🌤️  WEATHER MONITORING API');
            console.log('='.repeat(50));
            console.log(`🚀 Server running on port ${PORT}`);
            console.log(`📡 API endpoint: http://192.168.47.86:${PORT}`);
            console.log(`🏥 Health check: http://192.168.47.86:${PORT}/health`);
            console.log(`📚 API docs: http://192.168.47.86:${PORT}`);
            console.log('='.repeat(50) + '\n');
            console.log('💡 Press CTRL+C to stop the server\n');
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\n👋 Shutting down server gracefully...');
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\n👋 Shutting down server gracefully...');
    process.exit(0);
});

// Start the server
startServer();