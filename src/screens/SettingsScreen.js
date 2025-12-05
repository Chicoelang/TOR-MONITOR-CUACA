import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    Switch,
    Alert,
    ActivityIndicator,
    StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { weatherAPI } from '../services/api';

export default function SettingsScreen() {
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const fetchAlerts = async () => {
        try {
            const response = await weatherAPI.getAlerts();
            if (response.success) {
                setAlerts(response.data);
            }
        } catch (error) {
            console.error('Error fetching alerts:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAlerts();
    }, []);

    const handleUpdateAlert = async (id, field, value) => {
        setSaving(true);
        try {
            const data = { [field]: value };
            const response = await weatherAPI.updateAlert(id, data);

            if (response.success) {
                setAlerts(prev =>
                    prev.map(alert =>
                        alert.id === id ? { ...alert, [field]: value } : alert
                    )
                );
                Alert.alert('Success', 'Alert settings updated successfully');
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to update alert settings');
        } finally {
            setSaving(false);
        }
    };

    const getAlertConfig = (type) => {
        const configs = {
            temperature: {
                icon: 'thermometer-outline',
                label: 'Temperature',
                unit: '°C',
                color: '#EF4444'
            },
            humidity: {
                icon: 'water-outline',
                label: 'Humidity',
                unit: '%',
                color: '#3B82F6'
            },
            wind_speed: {
                icon: 'flag-outline',
                label: 'Wind Speed',
                unit: 'km/h',
                color: '#10B981'
            }
        };
        return configs[type] || configs.temperature;
    };

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#4A90E2" />
                <Text style={styles.loadingText}>Loading settings...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Alert Settings</Text>
                    <Text style={styles.headerSubtitle}>
                        Configure thresholds for weather notifications
                    </Text>
                </View>

                {alerts.map((alert) => {
                    const config = getAlertConfig(alert.alert_type);

                    return (
                        <View key={alert.id} style={styles.alertCard}>
                            <View style={styles.alertHeader}>
                                <View style={styles.alertTitleRow}>
                                    <View style={[styles.iconCircle, { backgroundColor: config.color }]}>
                                        <Ionicons
                                            name={config.icon}
                                            size={22}
                                            color="#FFFFFF"
                                        />
                                    </View>
                                    <Text style={styles.alertTitle}>{config.label}</Text>
                                </View>
                                <Switch
                                    value={alert.is_active}
                                    onValueChange={(value) =>
                                        handleUpdateAlert(alert.id, 'is_active', value)
                                    }
                                    trackColor={{ false: '#E2E8F0', true: config.color + '40' }}
                                    thumbColor={alert.is_active ? config.color : '#CBD5E1'}
                                    disabled={saving}
                                />
                            </View>

                            <View style={styles.thresholdContainer}>
                                <View style={styles.inputGroup}>
                                    <Text style={styles.inputLabel}>Minimum</Text>
                                    <View style={[styles.inputWrapper, alert.is_active && { borderColor: config.color }]}>
                                        <TextInput
                                            style={styles.input}
                                            value={alert.threshold_min?.toString()}
                                            onChangeText={(text) => {
                                                const newAlerts = [...alerts];
                                                const index = newAlerts.findIndex(a => a.id === alert.id);
                                                newAlerts[index].threshold_min = parseFloat(text) || 0;
                                                setAlerts(newAlerts);
                                            }}
                                            onBlur={() =>
                                                handleUpdateAlert(
                                                    alert.id,
                                                    'threshold_min',
                                                    alert.threshold_min
                                                )
                                            }
                                            keyboardType="numeric"
                                            editable={!saving && alert.is_active}
                                            placeholderTextColor="#CBD5E1"
                                        />
                                        <Text style={styles.unit}>{config.unit}</Text>
                                    </View>
                                </View>

                                <View style={styles.inputGroup}>
                                    <Text style={styles.inputLabel}>Maximum</Text>
                                    <View style={[styles.inputWrapper, alert.is_active && { borderColor: config.color }]}>
                                        <TextInput
                                            style={styles.input}
                                            value={alert.threshold_max?.toString()}
                                            onChangeText={(text) => {
                                                const newAlerts = [...alerts];
                                                const index = newAlerts.findIndex(a => a.id === alert.id);
                                                newAlerts[index].threshold_max = parseFloat(text) || 0;
                                                setAlerts(newAlerts);
                                            }}
                                            onBlur={() =>
                                                handleUpdateAlert(
                                                    alert.id,
                                                    'threshold_max',
                                                    alert.threshold_max
                                                )
                                            }
                                            keyboardType="numeric"
                                            editable={!saving && alert.is_active}
                                            placeholderTextColor="#CBD5E1"
                                        />
                                        <Text style={styles.unit}>{config.unit}</Text>
                                    </View>
                                </View>
                            </View>

                            {alert.is_active && (
                                <View style={styles.rangeIndicator}>
                                    <Ionicons name="information-circle-outline" size={16} color="#64748B" />
                                    <Text style={styles.rangeText}>
                                        Alert triggers when value is below {alert.threshold_min} or above {alert.threshold_max}
                                    </Text>
                                </View>
                            )}
                        </View>
                    );
                })}

                <View style={styles.infoCard}>
                    <View style={styles.infoHeader}>
                        <Ionicons name="information-circle-outline" size={22} color="#3B82F6" />
                        <Text style={styles.infoTitle}>About Alerts</Text>
                    </View>
                    <Text style={styles.infoText}>
                        Weather alerts help you stay informed about extreme conditions.
                        Enable alerts and set custom thresholds to receive notifications
                        when weather parameters exceed your defined limits.
                    </Text>
                </View>
            </ScrollView>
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
    scrollContent: {
        paddingBottom: 24,
    },
    header: {
        paddingHorizontal: 24,
        paddingTop: 24,
        paddingBottom: 24,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: '700',
        color: '#1E293B',
        marginBottom: 8,
    },
    headerSubtitle: {
        fontSize: 15,
        color: '#64748B',
        lineHeight: 22,
    },
    alertCard: {
        backgroundColor: '#FFFFFF',
        marginHorizontal: 16,
        marginBottom: 16,
        borderRadius: 16,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    alertHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    alertTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    iconCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    alertTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1E293B',
    },
    thresholdContainer: {
        flexDirection: 'row',
        gap: 12,
    },
    inputGroup: {
        flex: 1,
    },
    inputLabel: {
        fontSize: 13,
        color: '#64748B',
        fontWeight: '600',
        marginBottom: 8,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#E2E8F0',
        paddingHorizontal: 12,
        height: 48,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: '#1E293B',
        fontWeight: '600',
    },
    unit: {
        fontSize: 13,
        fontWeight: '600',
        color: '#64748B',
        marginLeft: 4,
    },
    rangeIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 12,
        padding: 12,
        backgroundColor: '#F8FAFC',
        borderRadius: 8,
    },
    rangeText: {
        flex: 1,
        fontSize: 12,
        color: '#64748B',
        marginLeft: 8,
        lineHeight: 18,
    },
    infoCard: {
        backgroundColor: '#FFFFFF',
        marginHorizontal: 16,
        padding: 20,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#DBEAFE',
    },
    infoHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    infoTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1E293B',
        marginLeft: 10,
    },
    infoText: {
        fontSize: 14,
        color: '#475569',
        lineHeight: 22,
    },
});