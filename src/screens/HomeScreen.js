import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    RefreshControl,
    ActivityIndicator,
    Dimensions,
    StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { weatherAPI } from '../services/api';

const { width, height } = Dimensions.get('window');

export default function HomeScreen() {
    const [currentWeather, setCurrentWeather] = useState(null);
    const [statistics, setStatistics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchData = async () => {
        try {
            const [readingsRes, statsRes] = await Promise.all([
                weatherAPI.getLatestReadings(1),
                weatherAPI.getStatistics(24)
            ]);

            if (readingsRes.success && readingsRes.data.length > 0) {
                setCurrentWeather(readingsRes.data[0]);
            }

            if (statsRes.success) {
                setStatistics(statsRes.data);
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 5000);
        return () => clearInterval(interval);
    }, []);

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
            'Cerah': ['#47BFDF', '#4A91E2'],
            'Berawan': ['#536976', '#292E49'],
            'Berawan Sebagian': ['#757F9A', '#D7DDE8'],
            'Mendung': ['#525252', '#3d72b4'],
            'Hujan Ringan': ['#4B79A1', '#283E51'],
            'Hujan Lebat': ['#2C3E50', '#3498DB'],
            'Badai': ['#283048', '#859398'],
            'Kabut': ['#606c88', '#3f4c6b']
        };
        return gradients[condition] || ['#47BFDF', '#4A91E2'];
    };

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#4A90E2" />
                <Text style={styles.loadingText}>Loading weather data...</Text>
            </View>
        );
    }

    const gradientColors = currentWeather
        ? getBackgroundGradient(currentWeather.weather_condition)
        : ['#47BFDF', '#4A91E2'];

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
                            <View style={styles.mainWeather}>
                                <View style={styles.locationContainer}>
                                    <Ionicons name="location-outline" size={20} color="#FFFFFF" />
                                    <Text style={styles.location}>{currentWeather.location}</Text>
                                </View>

                                <View style={styles.currentDate}>
                                    <Text style={styles.dateText}>
                                        {new Date().toLocaleDateString('en-US', {
                                            weekday: 'long',
                                            month: 'long',
                                            day: 'numeric'
                                        })}
                                    </Text>
                                </View>

                                <View style={styles.temperatureSection}>
                                    <Ionicons
                                        name={getWeatherIcon(currentWeather.weather_condition)}
                                        size={120}
                                        color="#FFFFFF"
                                        style={styles.weatherIcon}
                                    />
                                    <Text style={styles.temperature}>
                                        {Math.round(parseFloat(currentWeather.temperature))}°
                                    </Text>
                                    <Text style={styles.condition}>
                                        {currentWeather.weather_condition}
                                    </Text>
                                </View>

                                {statistics && (
                                    <View style={styles.highLowContainer}>
                                        <View style={styles.highLowItem}>
                                            <Ionicons name="arrow-up" size={16} color="#FFFFFF" />
                                            <Text style={styles.highLowText}>
                                                {statistics.temperature.max.toFixed(0)}°
                                            </Text>
                                        </View>
                                        <View style={styles.divider} />
                                        <View style={styles.highLowItem}>
                                            <Ionicons name="arrow-down" size={16} color="#FFFFFF" />
                                            <Text style={styles.highLowText}>
                                                {statistics.temperature.min.toFixed(0)}°
                                            </Text>
                                        </View>
                                    </View>
                                )}
                            </View>

                            <View style={styles.detailsSection}>
                                <View style={styles.detailRow}>
                                    <View style={styles.detailCard}>
                                        <View style={styles.detailHeader}>
                                            <Ionicons name="water-outline" size={20} color="#FFFFFF" />
                                            <Text style={styles.detailLabel}>Humidity</Text>
                                        </View>
                                        <Text style={styles.detailValue}>
                                            {currentWeather.humidity}%
                                        </Text>
                                    </View>

                                    <View style={styles.detailCard}>
                                        <View style={styles.detailHeader}>
                                            <Ionicons name="speedometer-outline" size={20} color="#FFFFFF" />
                                            <Text style={styles.detailLabel}>Pressure</Text>
                                        </View>
                                        <Text style={styles.detailValue}>
                                            {currentWeather.pressure}
                                        </Text>
                                        <Text style={styles.detailUnit}>hPa</Text>
                                    </View>
                                </View>

                                <View style={styles.detailRow}>
                                    <View style={styles.detailCard}>
                                        <View style={styles.detailHeader}>
                                            <Ionicons name="flag-outline" size={20} color="#FFFFFF" />
                                            <Text style={styles.detailLabel}>Wind Speed</Text>
                                        </View>
                                        <Text style={styles.detailValue}>
                                            {currentWeather.wind_speed}
                                        </Text>
                                        <Text style={styles.detailUnit}>km/h</Text>
                                    </View>

                                    <View style={styles.detailCard}>
                                        <View style={styles.detailHeader}>
                                            <Ionicons name="time-outline" size={20} color="#FFFFFF" />
                                            <Text style={styles.detailLabel}>Updated</Text>
                                        </View>
                                        <Text style={styles.detailValue}>
                                            {new Date(currentWeather.recorded_at).toLocaleTimeString('en-US', {
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })}
                                        </Text>
                                    </View>
                                </View>
                            </View>

                            {statistics && (
                                <View style={styles.forecastSection}>
                                    <Text style={styles.sectionTitle}>24-Hour Statistics</Text>

                                    <View style={styles.statCard}>
                                        <View style={styles.statHeader}>
                                            <Text style={styles.statLabel}>Temperature</Text>
                                            <Text style={styles.statCurrent}>
                                                {statistics.temperature.current.toFixed(1)}°C
                                            </Text>
                                        </View>
                                        <View style={styles.statBar}>
                                            <View style={[styles.statBarFill, {
                                                width: '70%',
                                                backgroundColor: '#FF6B6B'
                                            }]} />
                                        </View>
                                        <View style={styles.statRange}>
                                            <Text style={styles.statRangeText}>
                                                {statistics.temperature.min.toFixed(1)}°
                                            </Text>
                                            <Text style={styles.statRangeText}>
                                                Avg {statistics.temperature.avg.toFixed(1)}°
                                            </Text>
                                            <Text style={styles.statRangeText}>
                                                {statistics.temperature.max.toFixed(1)}°
                                            </Text>
                                        </View>
                                    </View>

                                    <View style={styles.statCard}>
                                        <View style={styles.statHeader}>
                                            <Text style={styles.statLabel}>Humidity</Text>
                                            <Text style={styles.statCurrent}>
                                                {statistics.humidity.current.toFixed(0)}%
                                            </Text>
                                        </View>
                                        <View style={styles.statBar}>
                                            <View style={[styles.statBarFill, {
                                                width: '65%',
                                                backgroundColor: '#4ECDC4'
                                            }]} />
                                        </View>
                                        <View style={styles.statRange}>
                                            <Text style={styles.statRangeText}>
                                                {statistics.humidity.min.toFixed(0)}%
                                            </Text>
                                            <Text style={styles.statRangeText}>
                                                Avg {statistics.humidity.avg.toFixed(0)}%
                                            </Text>
                                            <Text style={styles.statRangeText}>
                                                {statistics.humidity.max.toFixed(0)}%
                                            </Text>
                                        </View>
                                    </View>

                                    <View style={styles.statCard}>
                                        <View style={styles.statHeader}>
                                            <Text style={styles.statLabel}>Wind Speed</Text>
                                            <Text style={styles.statCurrent}>
                                                {statistics.wind_speed.current.toFixed(1)} km/h
                                            </Text>
                                        </View>
                                        <View style={styles.statBar}>
                                            <View style={[styles.statBarFill, {
                                                width: '55%',
                                                backgroundColor: '#95E1D3'
                                            }]} />
                                        </View>
                                        <View style={styles.statRange}>
                                            <Text style={styles.statRangeText}>
                                                {statistics.wind_speed.min.toFixed(1)}
                                            </Text>
                                            <Text style={styles.statRangeText}>
                                                Avg {statistics.wind_speed.avg.toFixed(1)}
                                            </Text>
                                            <Text style={styles.statRangeText}>
                                                {statistics.wind_speed.max.toFixed(1)}
                                            </Text>
                                        </View>
                                    </View>

                                    <View style={styles.infoFooter}>
                                        <Ionicons name="information-circle-outline" size={16} color="rgba(255,255,255,0.7)" />
                                        <Text style={styles.infoText}>
                                            Based on {statistics.total_readings} readings
                                        </Text>
                                    </View>
                                </View>
                            )}
                        </>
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
        backgroundColor: '#F5F7FA',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: '#64748B',
        fontWeight: '500',
    },
    mainWeather: {
        paddingHorizontal: 24,
        paddingTop: 60,
        paddingBottom: 40,
        alignItems: 'center',
    },
    locationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    location: {
        fontSize: 28,
        fontWeight: '600',
        color: '#FFFFFF',
        marginLeft: 8,
    },
    currentDate: {
        marginBottom: 32,
    },
    dateText: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.9)',
        fontWeight: '400',
    },
    temperatureSection: {
        alignItems: 'center',
        marginBottom: 24,
    },
    weatherIcon: {
        marginBottom: 16,
    },
    temperature: {
        fontSize: 96,
        fontWeight: '200',
        color: '#FFFFFF',
        letterSpacing: -4,
    },
    condition: {
        fontSize: 24,
        color: '#FFFFFF',
        fontWeight: '400',
        marginTop: 8,
    },
    highLowContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 24,
    },
    highLowItem: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    highLowText: {
        fontSize: 18,
        color: '#FFFFFF',
        fontWeight: '500',
        marginLeft: 4,
    },
    divider: {
        width: 1,
        height: 24,
        backgroundColor: 'rgba(255,255,255,0.4)',
        marginHorizontal: 20,
    },
    detailsSection: {
        paddingHorizontal: 16,
        marginBottom: 24,
    },
    detailRow: {
        flexDirection: 'row',
        marginBottom: 12,
    },
    detailCard: {
        flex: 1,
        backgroundColor: 'rgba(255,255,255,0.15)',
        backdropFilter: 'blur(10px)',
        borderRadius: 16,
        padding: 16,
        marginHorizontal: 6,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    detailHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    detailLabel: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.8)',
        marginLeft: 6,
        fontWeight: '500',
    },
    detailValue: {
        fontSize: 24,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    detailUnit: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.7)',
        marginTop: 2,
    },
    forecastSection: {
        paddingHorizontal: 24,
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#FFFFFF',
        marginBottom: 16,
    },
    statCard: {
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.15)',
    },
    statHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    statLabel: {
        fontSize: 15,
        color: '#FFFFFF',
        fontWeight: '500',
    },
    statCurrent: {
        fontSize: 16,
        color: '#FFFFFF',
        fontWeight: '600',
    },
    statBar: {
        height: 6,
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 3,
        marginBottom: 8,
        overflow: 'hidden',
    },
    statBarFill: {
        height: '100%',
        borderRadius: 3,
    },
    statRange: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    statRangeText: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.7)',
    },
    infoFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 8,
    },
    infoText: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.7)',
        marginLeft: 6,
    },
    bottomPadding: {
        height: 40,
    },
});