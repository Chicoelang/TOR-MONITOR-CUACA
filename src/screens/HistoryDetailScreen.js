import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    ActivityIndicator,
    StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { weatherAPI } from '../services/api';

export default function HistoryDetailScreen({ route }) {
    const { readingId } = route.params;
    const [reading, setReading] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReading();
    }, [readingId]);

    const fetchReading = async () => {
        try {
            const response = await weatherAPI.getReadingById(readingId);
            if (response.success) {
                setReading(response.data);
            }
        } catch (error) {
            console.error('Error fetching reading:', error);
        } finally {
            setLoading(false);
        }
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

    const getParameterInfo = (type, value) => {
        const info = {
            temperature: {
                icon: 'thermometer-outline',
                label: 'Temperature',
                unit: '°C',
                getLevel: (val) => {
                    if (val >= 35) return { level: 'Very Hot', color: '#EF4444' };
                    if (val >= 30) return { level: 'Hot', color: '#F97316' };
                    if (val >= 25) return { level: 'Warm', color: '#F59E0B' };
                    if (val >= 20) return { level: 'Comfortable', color: '#3B82F6' };
                    return { level: 'Cool', color: '#8B5CF6' };
                }
            },
            humidity: {
                icon: 'water-outline',
                label: 'Humidity',
                unit: '%',
                getLevel: (val) => {
                    if (val >= 80) return { level: 'Very Humid', color: '#06B6D4' };
                    if (val >= 60) return { level: 'Humid', color: '#0EA5E9' };
                    if (val >= 40) return { level: 'Normal', color: '#14B8A6' };
                    return { level: 'Dry', color: '#F59E0B' };
                }
            },
            pressure: {
                icon: 'speedometer-outline',
                label: 'Pressure',
                unit: ' hPa',
                getLevel: (val) => {
                    if (val > 1013) return { level: 'High', color: '#8B5CF6' };
                    return { level: 'Normal', color: '#6366F1' };
                }
            },
            wind_speed: {
                icon: 'flag-outline',
                label: 'Wind Speed',
                unit: ' km/h',
                getLevel: (val) => {
                    if (val >= 40) return { level: 'Strong', color: '#DC2626' };
                    if (val >= 25) return { level: 'Moderate', color: '#EA580C' };
                    if (val >= 15) return { level: 'Light', color: '#10B981' };
                    return { level: 'Calm', color: '#6B7280' };
                }
            }
        };
        return info[type];
    };

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#4A90E2" />
            </View>
        );
    }

    if (!reading) {
        return (
            <View style={styles.centerContainer}>
                <Ionicons name="alert-circle-outline" size={64} color="#EF4444" />
                <Text style={styles.errorText}>Reading not found</Text>
            </View>
        );
    }

    const gradientColors = getBackgroundGradient(reading.weather_condition);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            <LinearGradient
                colors={gradientColors}
                style={styles.gradient}
            >
                <ScrollView showsVerticalScrollIndicator={false}>
                    <View style={styles.header}>
                        <Ionicons
                            name={getWeatherIcon(reading.weather_condition)}
                            size={80}
                            color="#FFFFFF"
                        />
                        <Text style={styles.condition}>{reading.weather_condition}</Text>

                        <View style={styles.locationContainer}>
                            <Ionicons name="location-outline" size={18} color="#FFFFFF" />
                            <Text style={styles.location}>{reading.location}</Text>
                        </View>

                        <Text style={styles.dateTime}>
                            {new Date(reading.recorded_at).toLocaleDateString('en-US', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                            })}
                        </Text>
                        <Text style={styles.time}>
                            {new Date(reading.recorded_at).toLocaleTimeString('en-US', {
                                hour: '2-digit',
                                minute: '2-digit',
                                second: '2-digit'
                            })}
                        </Text>
                    </View>

                    <View style={styles.content}>
                        {['temperature', 'humidity', 'pressure', 'wind_speed'].map((type) => {
                            const paramInfo = getParameterInfo(type, parseFloat(reading[type]));
                            const levelInfo = paramInfo.getLevel(parseFloat(reading[type]));

                            return (
                                <View key={type} style={styles.parameterCard}>
                                    <View style={styles.parameterHeader}>
                                        <Ionicons name={paramInfo.icon} size={24} color="#1E293B" />
                                        <Text style={styles.parameterLabel}>{paramInfo.label}</Text>
                                    </View>

                                    <Text style={styles.parameterValue}>
                                        {reading[type]}{paramInfo.unit}
                                    </Text>

                                    <View style={[styles.levelBadge, { backgroundColor: levelInfo.color + '20' }]}>
                                        <Text style={[styles.levelText, { color: levelInfo.color }]}>
                                            {levelInfo.level}
                                        </Text>
                                    </View>
                                </View>
                            );
                        })}

                        <View style={styles.idCard}>
                            <Text style={styles.idLabel}>Reading ID</Text>
                            <Text style={styles.idValue} numberOfLines={1}>{reading.id}</Text>
                        </View>
                    </View>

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
    errorText: {
        fontSize: 18,
        color: '#64748B',
        marginTop: 16,
        fontWeight: '600',
    },
    header: {
        paddingTop: 24,
        paddingBottom: 32,
        paddingHorizontal: 24,
        alignItems: 'center',
    },
    condition: {
        fontSize: 28,
        fontWeight: '600',
        color: '#FFFFFF',
        marginTop: 16,
        marginBottom: 12,
    },
    locationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginBottom: 16,
    },
    location: {
        fontSize: 16,
        color: '#FFFFFF',
        fontWeight: '500',
        marginLeft: 6,
    },
    dateTime: {
        fontSize: 15,
        color: '#FFFFFF',
        marginBottom: 4,
    },
    time: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.8)',
    },
    content: {
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        padding: 24,
    },
    parameterCard: {
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        padding: 20,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    parameterHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    parameterLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1E293B',
        marginLeft: 12,
    },
    parameterValue: {
        fontSize: 36,
        fontWeight: '700',
        color: '#1E293B',
        marginBottom: 12,
    },
    levelBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
    },
    levelText: {
        fontSize: 13,
        fontWeight: '600',
    },
    idCard: {
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        padding: 16,
        marginTop: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderStyle: 'dashed',
    },
    idLabel: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '600',
        marginBottom: 4,
    },
    idValue: {
        fontSize: 11,
        color: '#64748B',
        fontFamily: 'monospace',
    },
    bottomPadding: {
        height: 40,
    },
});