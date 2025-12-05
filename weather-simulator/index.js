const axios = require('axios');
require('dotenv').config();

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3000';
const INTERVAL = parseInt(process.env.INTERVAL) || 5000;

// Weather conditions
const weatherConditions = [
    'Cerah', 'Berawan', 'Hujan Ringan', 'Hujan Lebat',
    'Berawan Sebagian', 'Mendung', 'Badai', 'Kabut'
];

// Locations
const locations = [
    'Jakarta', 'Semarang', 'Surabaya', 'Bandung',
    'Yogyakarta', 'Bali', 'Medan', 'Makassar'
];

let baseTemp = 28;
let baseHumidity = 70;
let basePressure = 1013;
let baseWindSpeed = 10;
let currentLocationIndex = 0;

function generateWeatherData() {
    // Simulate realistic weather changes
    baseTemp += (Math.random() - 0.5) * 2;
    baseTemp = Math.max(20, Math.min(38, baseTemp));

    baseHumidity += (Math.random() - 0.5) * 5;
    baseHumidity = Math.max(30, Math.min(95, baseHumidity));

    basePressure += (Math.random() - 0.5) * 3;
    basePressure = Math.max(990, Math.min(1030, basePressure));

    baseWindSpeed += (Math.random() - 0.5) * 3;
    baseWindSpeed = Math.max(0, Math.min(50, baseWindSpeed));

    // Change location occasionally
    if (Math.random() < 0.2) {
        currentLocationIndex = Math.floor(Math.random() * locations.length);
    }

    const weatherCondition = weatherConditions[
        Math.floor(Math.random() * weatherConditions.length)
    ];

    return {
        temperature: parseFloat(baseTemp.toFixed(2)),
        humidity: parseFloat(baseHumidity.toFixed(2)),
        pressure: parseFloat(basePressure.toFixed(2)),
        wind_speed: parseFloat(baseWindSpeed.toFixed(2)),
        weather_condition: weatherCondition,
        location: locations[currentLocationIndex]
    };
}

async function sendWeatherData() {
    try {
        const data = generateWeatherData();

        console.log('\n📊 Sending weather data:');
        console.log(`   🌡️  Temperature: ${data.temperature}°C`);
        console.log(`   💧 Humidity: ${data.humidity}%`);
        console.log(`   🔽 Pressure: ${data.pressure} hPa`);
        console.log(`   💨 Wind Speed: ${data.wind_speed} km/h`);
        console.log(`   ☁️  Condition: ${data.weather_condition}`);
        console.log(`   📍 Location: ${data.location}`);

        const response = await axios.post(
            `${BACKEND_URL}/api/weather/readings`,
            data
        );

        if (response.data.success) {
            console.log('   ✅ Data sent successfully!');
        }
    } catch (err) {
        console.error('   ❌ Error:', err.message);
        if (err.code === 'ECONNREFUSED') {
            console.error('   💡 Make sure the backend server is running!');
        }
    }
}

console.log('🌤️  Weather Simulator Started');
console.log(`📡 Backend URL: ${BACKEND_URL}`);
console.log(`⏱️  Interval: ${INTERVAL}ms\n`);

// Send initial data
sendWeatherData();

// Send data periodically
setInterval(sendWeatherData, INTERVAL);