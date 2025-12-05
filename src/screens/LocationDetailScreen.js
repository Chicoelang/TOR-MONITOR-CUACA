import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    RefreshControl,
    ActivityIndicator,
    StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { weatherAPI } from '../services/api';

export default function LocationDetailScreen({ route }) {
    const { location } = route.params;
    const [readings, setReadings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchData = async () => {
        try {
            const response = await weatherAPI.getReadingsByLocation(location, 10);
            if (response.success) {
                setReadings(response.data);
            }
        } catch (error) {
            console.error('Error fetching location data:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 5000);
        return () => clearInterval(interval);
    }, [location]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchData();
    };

    const getWeatherIcon = (condition) => {
        const iconMap = {
            'Cerah': 'sunny',
            'Berawan': 'partly-sunny',
            'Berawan Sebagian': 'cloudy',
            'Mendung': 'cloud',
            'Hujan Ringan': 'rainy',
            'Hujan Lebat': 'thunderstorm',
            'Badai': 'thunderstorm',
            'Kabut': 'cloud'
        };
        return iconMap[condition] || 'cloud';
    };

    const getBackgroundGradient = (condition) => {
        const gradients = {
            'Cerah': ['#56CCF2', '#2F80ED'],
            'Berawan': ['#757F9A', '#D7DDE8'],
            'Berawan Sebagian': ['#4B79A1', '#283E51'],
            'Mendung': ['#606c88', '#3f4c6b'],
            'Hujan Ringan': ['#4CA1AF', '#2C3E50'],
            'Hujan Lebat': ['#373B44', '#4286f4'],
            'Badai': ['#283048', '#859398'],
            'Kabut': ['#757F9A', '#D7DDE8']
        };
        return gradients[condition] || ['#56CCF2', '#2F80ED'];
    };

    const calculateStats = () => {
        if (readings.length === 0) return null;

        const temps = readings.map(r => parseFloat(r.temperature));
        const humids = readings.map(r => parseFloat(r.humidity));
        const pressures = readings.map(r => parseFloat(r.pressure));
        const winds = readings.map(r => parseFloat(r.wind_speed));

        return {
            temperature: {
                min: Math.min(...temps),
                max: Math.max(...temps),
                avg: temps.reduce((a, b) => a + b, 0) / temps.length
            },
            humidity: {
                min: Math.min(...humids),
                max: Math.max(...humids),
                avg: humids.reduce((a, b) => a + b, 0) / humids.length
            },
            pressure: {
                min: Math.min(...pressures),
                max: Math.max(...pressures),
                avg: pressures.reduce((a, b) => a + b, 0) / pressures.length
            },
            wind_speed: {
                min: Math.min(...winds),
                max: Math.max(...winds),
                avg: winds.reduce((a, b) => a + b, 0) / winds.length
            }
        };
    };

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#4A90E2" />
            </View>
        );
    }

    const currentWeather = readings[0];
    const stats = calculateStats();
    const gradientColors = currentWeather
        ? getBackgroundGradient(currentWeather.weather_condition)
        : ['#56CCF2', '#2F80ED'];

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            <LinearGradient
                colors={gradientColors}
                style={styles.gradient}
            >
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor="#FFFFFF"
                        />
                    }
                >
                    {currentWeather && (
                        <>
                            <View style={styles.header}>
                                <Text style={styles.locationName}>{location}</Text>
                                <Text style={styles.dateTime}>
                                    {new Date(currentWeather.recorded_at).toLocaleDateString('en-US', {
                                        weekday: 'long',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </Text>
                            </View>

                            <View style={styles.mainWeather}>
                                <Ionicons
                                    name={getWeatherIcon(currentWeather.weather_condition)}
                                    size={100}
                                    color="#FFFFFF"
                                />
                                <Text style={styles.temperature}>
                                    {Math.round(parseFloat(currentWeather.temperature))}°
                                </Text>
                                <Text style={styles.condition}>
                                    {currentWeather.weather_condition}
                                </Text>
                            </View>

                            <View style={styles.detailsGrid}>
                                <View style={styles.detailBox}>
                                    <Ionicons name="water-outline" size={24} color="#FFFFFF" />
                                    <Text style={styles.detailValue}>{currentWeather.humidity}%</Text>
                                    <Text style={styles.detailLabel}>Humidity</Text>
                                </View>

                                <View style={styles.detailBox}>
                                    <Ionicons name="speedometer-outline" size={24} color="#FFFFFF" />
                                    <Text style={styles.detailValue}>{currentWeather.pressure}</Text>
                                    <Text style={styles.detailLabel}>Pressure (hPa)</Text>
                                </View>

                                <View style={styles.detailBox}>
                                    <Ionicons name="flag-outline" size={24} color="#FFFFFF" />
                                    <Text style={styles.detailValue}>{currentWeather.wind_speed}</Text>
                                    <Text style={styles.detailLabel}>Wind (km/h)</Text>
                                </View>
                            </View>
                        </>
                    )}

                    {stats && (
                        <View style={styles.statsSection}>
                            <Text style={styles.sectionTitle}>Statistics (Last 10 Readings)</Text>

                            <View style={styles.statsGrid}>
                                <View style={styles.statCard}>
                                    <Text style={styles.statLabel}>Temperature</Text>
                                    <Text style={styles.statValue}>
                                        {stats.temperature.avg.toFixed(1)}°C
                                    </Text>
                                    <Text style={styles.statRange}>
                                        {stats.temperature.min.toFixed(1)}° - {stats.temperature.max.toFixed(1)}°
                                    </Text>
                                </View>

                                <View style={styles.statCard}>
                                    <Text style={styles.statLabel}>Humidity</Text>
                                    <Text style={styles.statValue}>
                                        {stats.humidity.avg.toFixed(0)}%
                                    </Text>
                                    <Text style={styles.statRange}>
                                        {stats.humidity.min.toFixed(0)}% - {stats.humidity.max.toFixed(0)}%
                                    </Text>
                                </View>

                                <View style={styles.statCard}>
                                    <Text style={styles.statLabel}>Pressure</Text>
                                    <Text style={styles.statValue}>
                                        {stats.pressure.avg.toFixed(0)}
                                    </Text>
                                    <Text style={styles.statRange}>
                                        {stats.pressure.min.toFixed(0)} - {stats.pressure.max.toFixed(0)}
                                    </Text>
                                </View>

                                <View style={styles.statCard}>
                                    <Text style={styles.statLabel}>Wind Speed</Text>
                                    <Text style={styles.statValue}>
                                        {stats.wind_speed.avg.toFixed(1)}
                                    </Text>
                                    <Text style={styles.statRange}>
                                        {stats.wind_speed.min.toFixed(1)} - {stats.wind_speed.max.toFixed(1)}
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.historySection}>
                                <Text style={styles.historyTitle}>Recent Readings</Text>
                                {readings.slice(0, 5).map((reading, index) => (
                                    <View key={reading.id} style={styles.historyItem}>
                                        <View style={styles.historyLeft}>
                                            <Text style={styles.historyTime}>
                                                {new Date(reading.recorded_at).toLocaleTimeString('en-US', {
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </Text>
                                            <Text style={styles.historyCondition}>
                                                {reading.weather_condition}
                                            </Text>
                                        </View>
                                        <Text style={styles.historyTemp}>
                                            {Math.round(parseFloat(reading.temperature))}°
                                        </Text>
                                    </View>
                                ))}
                            </View>
                        </View>
                    )}

                    <View style={styles.bottomPadding} />
                </ScrollView>
            </LinearGradient>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    gradient: {
        flex: 1,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        paddingHorizontal: 24,
        paddingTop: 20,
        paddingBottom: 20,
        alignItems: 'center',
    },
    locationName: {
        fontSize: 32,
        fontWeight: '600',
        color: '#FFFFFF',
        marginBottom: 8,
    },
    dateTime: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.9)',
    },
    mainWeather: {
        alignItems: 'center',
        paddingVertical: 32,
    },
    temperature: {
        fontSize: 80,
        fontWeight: '200',
        color: '#FFFFFF',
        marginTop: 16,
        letterSpacing: -2,
    },
    condition: {
        fontSize: 24,
        color: '#FFFFFF',
        marginTop: 8,
    },
    detailsGrid: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        marginBottom: 24,
    },
    detailBox: {
        flex: 1,
        backgroundColor: 'rgba(255,255,255,0.15)',
        borderRadius: 16,
        padding: 16,
        marginHorizontal: 4,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    detailValue: {
        fontSize: 20,
        fontWeight: '600',
        color: '#FFFFFF',
        marginTop: 8,
        marginBottom: 4,
    },
    detailLabel: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.8)',
        textAlign: 'center',
    },
    statsSection: {
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        padding: 24,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#1E293B',
        marginBottom: 16,
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginHorizontal: -6,
    },
    statCard: {
        width: '48%',
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        padding: 16,
        marginHorizontal: '1%',
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    statLabel: {
        fontSize: 13,
        color: '#64748B',
        marginBottom: 8,
        fontWeight: '500',
    },
    statValue: {
        fontSize: 24,
        fontWeight: '700',
        color: '#1E293B',
        marginBottom: 4,
    },
    statRange: {
        fontSize: 12,
        color: '#94A3B8',
    },
    historySection: {
        marginTop: 24,
    },
    historyTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1E293B',
        marginBottom: 16,
    },
    historyItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    historyLeft: {
        flex: 1,
    },
    historyTime: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1E293B',
        marginBottom: 4,
    },
    historyCondition: {
        fontSize: 13,
        color: '#64748B',
    },
    historyTemp: {
        fontSize: 28,
        fontWeight: '600',
        color: '#1E293B',
    },
    bottomPadding: {
        height: 40,
    },
});