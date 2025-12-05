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

export default function LocationsScreen({ navigation }) {
    const [locations, setLocations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchLocations = async () => {
        try {
            const response = await weatherAPI.getAllLocations();
            if (response.success) {
                setLocations(response.data);
            }
        } catch (error) {
            console.error('Error fetching locations:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchLocations();
        const interval = setInterval(fetchLocations, 10000);
        return () => clearInterval(interval);
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchLocations();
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

    const renderLocationCard = ({ item, index }) => {
        return (
            <TouchableOpacity
                style={[styles.card, index === 0 && styles.firstCard]}
                onPress={() => navigation.navigate('LocationDetail', {
                    location: item.location
                })}
                activeOpacity={0.7}
            >
                <View style={styles.cardContent}>
                    <View style={styles.leftSection}>
                        <View style={styles.locationHeader}>
                            <Text style={styles.cityName}>{item.location}</Text>
                            <Text style={styles.updateTime}>
                                {new Date(item.recorded_at).toLocaleTimeString('en-US', {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </Text>
                        </View>

                        <View style={styles.weatherInfo}>
                            <Ionicons
                                name={getWeatherIcon(item.weather_condition)}
                                size={48}
                                color="#2C3E50"
                            />
                            <View style={styles.weatherText}>
                                <Text style={styles.temperature}>
                                    {Math.round(parseFloat(item.temperature))}°
                                </Text>
                                <Text style={styles.condition}>{item.weather_condition}</Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.rightSection}>
                        <View style={styles.detailItem}>
                            <Ionicons name="water-outline" size={16} color="#64748B" />
                            <Text style={styles.detailText}>{item.humidity}%</Text>
                        </View>
                        <View style={styles.detailItem}>
                            <Ionicons name="speedometer-outline" size={16} color="#64748B" />
                            <Text style={styles.detailText}>{item.pressure}</Text>
                        </View>
                        <View style={styles.detailItem}>
                            <Ionicons name="flag-outline" size={16} color="#64748B" />
                            <Text style={styles.detailText}>{item.wind_speed}</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.arrowContainer}>
                    <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
                </View>
            </TouchableOpacity>
        );
    };

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#4A90E2" />
                <Text style={styles.loadingText}>Loading locations...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />

            <FlatList
                data={locations}
                renderItem={renderLocationCard}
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
                        <Ionicons name="location-outline" size={64} color="#CBD5E1" />
                        <Text style={styles.emptyText}>No locations available</Text>
                        <Text style={styles.emptySubtext}>
                            Make sure the weather simulator is running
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
        padding: 20,
        marginBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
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
    cardContent: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    leftSection: {
        flex: 1,
    },
    locationHeader: {
        marginBottom: 12,
    },
    cityName: {
        fontSize: 20,
        fontWeight: '600',
        color: '#1E293B',
        marginBottom: 4,
    },
    updateTime: {
        fontSize: 12,
        color: '#94A3B8',
    },
    weatherInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    weatherText: {
        marginLeft: 12,
    },
    temperature: {
        fontSize: 32,
        fontWeight: '600',
        color: '#1E293B',
    },
    condition: {
        fontSize: 14,
        color: '#64748B',
        marginTop: 2,
    },
    rightSection: {
        justifyContent: 'center',
        alignItems: 'flex-end',
        marginLeft: 16,
    },
    detailItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    detailText: {
        fontSize: 13,
        color: '#64748B',
        marginLeft: 6,
        fontWeight: '500',
    },
    arrowContainer: {
        marginLeft: 12,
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
        textAlign: 'center',
    },
});