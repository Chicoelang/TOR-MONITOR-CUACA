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
    const [groupedData, setGroupedData] = useState([]);

    const groupReadingsByLocationAndTime = (data) => {
        // Group by location
        const locationGroups = {};
        
        data.forEach(item => {
            if (!locationGroups[item.location]) {
                locationGroups[item.location] = [];
            }
            locationGroups[item.location].push(item);
        });

        // For each location, create 10 time slots with 5-minute intervals
        const grouped = [];
        
        Object.entries(locationGroups).forEach(([location, items]) => {
            // Sort by time descending
            items.sort((a, b) => new Date(b.recorded_at) - new Date(a.recorded_at));
            
            if (items.length === 0) return;
            
            // Get the latest reading's time as base
            const latestTime = new Date(items[0].recorded_at);
            
            // Create 10 time slots, each 5 minutes apart
            for (let i = 0; i < 10; i++) {
                // Calculate time for this slot (going backwards)
                const slotTime = new Date(latestTime);
                slotTime.setMinutes(slotTime.getMinutes() - (i * 5));
                slotTime.setSeconds(0, 0);
                
                // Find readings that fall within this time slot (±2.5 minutes tolerance)
                const slotStart = new Date(slotTime);
                slotStart.setMinutes(slotStart.getMinutes() - 2.5);
                
                const slotEnd = new Date(slotTime);
                slotEnd.setMinutes(slotEnd.getMinutes() + 2.5);
                
                const slotReadings = items.filter(item => {
                    const itemTime = new Date(item.recorded_at);
                    return itemTime >= slotStart && itemTime <= slotEnd;
                });
                
                // If we have readings for this slot, add them
                if (slotReadings.length > 0) {
                    grouped.push({
                        type: 'header',
                        location,
                        timeKey: slotTime.toISOString(),
                        time: slotTime,
                        slotNumber: i + 1,
                    });
                    
                    slotReadings.forEach(item => {
                        grouped.push({
                            type: 'item',
                            data: item,
                        });
                    });
                }
            }
        });

        return grouped;
    };

    const fetchReadings = async () => {
        try {
            const response = await weatherAPI.getLatestReadings(50);
            if (response.success) {
                setReadings(response.data);
                setGroupedData(groupReadingsByLocationAndTime(response.data));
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

    const createTemperatureChart = (readings) => {
        if (readings.length === 0) return null;

        // Get temperature values
        const temps = readings.map(r => parseFloat(r.temperature));
        const minTemp = Math.min(...temps);
        const maxTemp = Math.max(...temps);
        const tempRange = maxTemp - minTemp || 1;

        return (
            <View style={styles.chartContainer}>
                <Text style={styles.chartTitle}>Temperature Trend</Text>
                <View style={styles.chartBars}>
                    {temps.map((temp, index) => {
                        // Calculate height relative to max temp
                        const heightPercent = ((temp - minTemp) / tempRange) * 100;
                        return (
                            <View key={index} style={styles.barWrapper}>
                                <View
                                    style={[
                                        styles.bar,
                                        {
                                            height: Math.max(heightPercent * 1.5, 5),
                                            backgroundColor: temp > (minTemp + tempRange * 0.66) ? '#EF4444' : 
                                                           temp > (minTemp + tempRange * 0.33) ? '#F97316' : '#3B82F6'
                                        }
                                    ]}
                                />
                                <Text style={styles.barLabel}>{temp.toFixed(0)}°</Text>
                            </View>
                        );
                    })}
                </View>
                <View style={styles.chartLegend}>
                    <Text style={styles.chartLabel}>Min: {minTemp.toFixed(1)}°</Text>
                    <Text style={styles.chartLabel}>Avg: {(temps.reduce((a, b) => a + b) / temps.length).toFixed(1)}°</Text>
                    <Text style={styles.chartLabel}>Max: {maxTemp.toFixed(1)}°</Text>
                </View>
            </View>
        );
    };

    const renderItem = ({ item, index }) => {
        if (item.type === 'header') {
            // Find all readings for this time slot
            const slotReadings = [];
            for (let i = index + 1; i < groupedData.length; i++) {
                if (groupedData[i].type === 'header') break;
                if (groupedData[i].type === 'item') {
                    slotReadings.push(groupedData[i].data);
                }
            }

            return (
                <View style={styles.sectionHeader}>
                    <View>
                        <Text style={styles.sectionLocation}>{item.location}</Text>
                        <Text style={styles.sectionTime}>
                            {item.time.toLocaleTimeString('en-US', {
                                hour: '2-digit',
                                minute: '2-digit'
                            })} - {new Date(item.time.getTime() + 5 * 60000).toLocaleTimeString('en-US', {
                                hour: '2-digit',
                                minute: '2-digit'
                            })}
                        </Text>
                    </View>
                    {/* Show chart only for the first slot */}
                    {item.slotNumber === 1 && slotReadings.length > 0 && createTemperatureChart(slotReadings)}
                </View>
            );
        }

        const itemData = item.data;
        return (
            <TouchableOpacity
                style={styles.card}
                onPress={() => navigation.navigate('HistoryDetail', {
                    readingId: itemData.id
                })}
                activeOpacity={0.7}
            >
                <View style={styles.timeSection}>
                    <Text style={styles.dateText}>{formatDate(itemData.recorded_at)}</Text>
                    <Text style={styles.timeText}>
                        {new Date(itemData.recorded_at).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit'
                        })}
                    </Text>
                </View>

                <View style={styles.weatherSection}>
                    <Ionicons
                        name={getWeatherIcon(itemData.weather_condition)}
                        size={40}
                        color="#2C3E50"
                    />
                    <View style={styles.weatherInfo}>
                        <Text style={styles.temperature}>
                            {Math.round(parseFloat(itemData.temperature))}°
                        </Text>
                        <Text style={styles.condition}>{itemData.weather_condition}</Text>
                    </View>
                </View>

                <View style={styles.locationSection}>
                    <Ionicons name="location-outline" size={16} color="#64748B" />
                    <Text style={styles.locationText}>{itemData.location}</Text>
                </View>

                <View style={styles.detailsSection}>
                    <View style={styles.detailItem}>
                        <Ionicons name="water-outline" size={14} color="#64748B" />
                        <Text style={styles.detailText}>{itemData.humidity}%</Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Ionicons name="speedometer-outline" size={14} color="#64748B" />
                        <Text style={styles.detailText}>{itemData.pressure}</Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Ionicons name="flag-outline" size={14} color="#64748B" />
                        <Text style={styles.detailText}>{itemData.wind_speed}</Text>
                    </View>
                </View>

                <View style={styles.arrow}>
                    <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
                </View>
            </TouchableOpacity>
        );
    };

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
                data={groupedData}
                renderItem={renderItem}
                keyExtractor={(item, index) => {
                    if (item.type === 'header') {
                        return `header-${item.location}-${item.timeKey}`;
                    }
                    return `item-${item.data.id}`;
                }}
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
    sectionHeader: {
        paddingVertical: 12,
        paddingHorizontal: 4,
        marginTop: 16,
        marginBottom: 8,
        borderBottomWidth: 2,
        borderBottomColor: '#4A90E2',
    },
    sectionLocation: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1E293B',
        marginBottom: 4,
    },
    sectionTime: {
        fontSize: 13,
        color: '#4A90E2',
        fontWeight: '600',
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
    chartContainer: {
        marginTop: 12,
        padding: 12,
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        width: '100%',
    },
    chartTitle: {
        fontSize: 13,
        fontWeight: '600',
        color: '#1E293B',
        marginBottom: 12,
    },
    chartBars: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-around',
        height: 120,
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
        paddingVertical: 8,
        paddingHorizontal: 4,
        marginBottom: 8,
    },
    barWrapper: {
        alignItems: 'center',
        flex: 1,
    },
    bar: {
        width: '80%',
        borderRadius: 4,
        marginBottom: 4,
    },
    barLabel: {
        fontSize: 10,
        color: '#64748B',
        fontWeight: '600',
    },
    chartLegend: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '100%',
    },
    chartLabel: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
    },
});