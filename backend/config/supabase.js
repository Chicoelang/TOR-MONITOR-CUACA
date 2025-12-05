// ===========================================
// SUPABASE CONFIGURATION
// ===========================================

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Validate environment variables
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ ERROR: Missing Supabase credentials!');
    console.error('Please check your .env file and ensure:');
    console.error('  - SUPABASE_URL is set');
    console.error('  - SUPABASE_SERVICE_ROLE_KEY is set');
    process.exit(1);
}

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});

// Test connection
async function testConnection() {
    try {
        const { data, error } = await supabase
            .from('weather_readings')
            .select('id')
            .limit(1);

        if (error) throw error;
        console.log('✅ Supabase connection successful');
        return true;
    } catch (error) {
        console.error('❌ Supabase connection failed:', error.message);
        return false;
    }
}

module.exports = { supabase, testConnection };