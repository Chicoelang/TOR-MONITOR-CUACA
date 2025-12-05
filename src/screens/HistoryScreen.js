import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    RefreshControl,
    ActivityIndicator,
    StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { weatherAPI } from '../services/api';

export default function HistoryScreen({ navigation }) {
    const [readings, setReadings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchReadings = async () => {
        try {
            const response = await weatherAPI.getLatestReadings(50);
            if (response.success) {
                setReadings(response.data);
            }
        } catch (error) {
            console.error('Error fetching readings:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchReadings();
        const interval = setInterval(fetchReadings, 10000);
        return () => clearInterval(interval);
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchReadings();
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

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        if (date.toDateString() === today.toDateString()) {
            return 'Today';
        } else if (date.toDateString() === yesterday.toDateString()) {
            return 'Yesterday';
        } else {
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }
    };

    const renderItem = ({ item, index }) => (
        <TouchableOpacity
            style={[styles.card, index === 0 && styles.firstCard]}
            onPress={() => navigation.navigate('HistoryDetail', {
                readingId: item.id
            })}
            activeOpacity={0.7}
        >
            <View style={styles.timeSection}>
                <Text style={styles.dateText}>{formatDate(item.recorded_at)}</Text>
                <Text style={styles.timeText}>
                    {new Date(item.recorded_at).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit'
                    })}
                </Text>
            </View>

            <View style={styles.weatherSection}>
                <Ionicons
                    name={getWeatherIcon(item.weather_condition)}
                    size={40}
                    color="#2C3E50"
                />
                <View style={styles.weatherInfo}>
                    <Text style={styles.temperature}>
                        {Math.round(parseFloat(item.temperature))}°
                    </Text>
                    <Text style={styles.condition}>{item.weather_condition}</Text>
                </View>
            </View>

            <View style={styles.locationSection}>
                <Ionicons name="location-outline" size={16} color="#64748B" />
                <Text style={styles.locationText}>{item.location}</Text>
            </View>

            <View style={styles.detailsSection}>
                <View style={styles.detailItem}>
                    <Ionicons name="water-outline" size={14} color="#64748B" />
                    <Text style={styles.detailText}>{item.humidity}%</Text>
                </View>
                <View style={styles.detailItem}>
                    <Ionicons name="speedometer-outline" size={14} color="#64748B" />
                    <Text style={styles.detailText}>{item.pressure}</Text>
                </View>
                <View style={styles.detailItem}>
                    <Ionicons name="flag-outline" size={14} color="#64748B" />
                    <Text style={styles.detailText}>{item.wind_speed}</Text>
                </View>
            </View>

            <View style={styles.arrow}>
                <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
            </View>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#4A90E2" />
                <Text style={styles.loadingText}>Loading history...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />

            <FlatList
                data={readings}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#4A90E2"
                    />
                }
                contentContainerStyle={styles.listContainer}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="time-outline" size={64} color="#CBD5E1" />
                        <Text style={styles.emptyText}>No history available</Text>
                        <Text style={styles.emptySubtext}>
                            Weather data will appear here
                        </Text>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: '#64748B',
        fontWeight: '500',
    },
    listContainer: {
        padding: 16,
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    firstCard: {
        marginTop: 4,
    },
    timeSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    dateText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#1E293B',
    },
    timeText: {
        fontSize: 13,
        color: '#94A3B8',
    },
    weatherSection: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    weatherInfo: {
        marginLeft: 16,
    },
    temperature: {
        fontSize: 28,
        fontWeight: '600',
        color: '#1E293B',
    },
    condition: {
        fontSize: 14,
        color: '#64748B',
        marginTop: 2,
    },
    locationSection: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    locationText: {
        fontSize: 13,
        color: '#64748B',
        marginLeft: 4,
        fontWeight: '500',
    },
    detailsSection: {
        flexDirection: 'row',
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
    },
    detailItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 16,
    },
    detailText: {
        fontSize: 12,
        color: '#64748B',
        marginLeft: 4,
        fontWeight: '500',
    },
    arrow: {
        position: 'absolute',
        right: 16,
        top: '50%',
        marginTop: -9,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 80,
    },
    emptyText: {
        fontSize: 18,
        color: '#475569',
        marginTop: 16,
        fontWeight: '600',
    },
    emptySubtext: {
        fontSize: 14,
        color: '#94A3B8',
        marginTop: 8,
    },
});