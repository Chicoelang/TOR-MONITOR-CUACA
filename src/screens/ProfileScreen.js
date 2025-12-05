import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Linking,
    StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';

export default function ProfileScreen() {
    const appVersion = '1.0.0';
    const backendUrl = Constants.expoConfig?.extra?.backendUrl || 'http://localhost:3000';

    const openURL = (url) => {
        Linking.openURL(url).catch((err) =>
            console.error('Failed to open URL:', err)
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />

            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <View style={styles.iconContainer}>
                        <Ionicons name="cloud-outline" size={48} color="#4A90E2" />
                    </View>
                    <Text style={styles.appName}>Weather Monitoring</Text>
                    <Text style={styles.appVersion}>Version {appVersion}</Text>
                    <View style={styles.statusBadge}>
                        <View style={styles.statusDot} />
                        <Text style={styles.statusText}>System Active</Text>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>About Application</Text>
                    <View style={styles.card}>
                        <Text style={styles.description}>
                            Real-time weather monitoring system that provides accurate weather
                            data across multiple locations. Built with modern technologies to
                            deliver reliable weather information with an intuitive interface.
                        </Text>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Key Features</Text>
                    <View style={styles.card}>
                        <View style={styles.featureItem}>
                            <View style={[styles.featureIcon, { backgroundColor: '#3B82F6' }]}>
                                <Ionicons name="home-outline" size={18} color="#FFFFFF" />
                            </View>
                            <View style={styles.featureText}>
                                <Text style={styles.featureTitle}>Real-time Dashboard</Text>
                                <Text style={styles.featureDesc}>
                                    Live weather updates every 5 seconds
                                </Text>
                            </View>
                        </View>

                        <View style={styles.featureItem}>
                            <View style={[styles.featureIcon, { backgroundColor: '#EF4444' }]}>
                                <Ionicons name="location-outline" size={18} color="#FFFFFF" />
                            </View>
                            <View style={styles.featureText}>
                                <Text style={styles.featureTitle}>Multiple Locations</Text>
                                <Text style={styles.featureDesc}>
                                    Monitor weather across different cities
                                </Text>
                            </View>
                        </View>

                        <View style={styles.featureItem}>
                            <View style={[styles.featureIcon, { backgroundColor: '#F59E0B' }]}>
                                <Ionicons name="time-outline" size={18} color="#FFFFFF" />
                            </View>
                            <View style={styles.featureText}>
                                <Text style={styles.featureTitle}>Complete History</Text>
                                <Text style={styles.featureDesc}>
                                    Access detailed weather records
                                </Text>
                            </View>
                        </View>

                        <View style={styles.featureItem}>
                            <View style={[styles.featureIcon, { backgroundColor: '#8B5CF6' }]}>
                                <Ionicons name="notifications-outline" size={18} color="#FFFFFF" />
                            </View>
                            <View style={styles.featureText}>
                                <Text style={styles.featureTitle}>Alert System</Text>
                                <Text style={styles.featureDesc}>
                                    Customizable weather notifications
                                </Text>
                            </View>
                        </View>

                        <View style={styles.featureItem}>
                            <View style={[styles.featureIcon, { backgroundColor: '#10B981' }]}>
                                <Ionicons name="stats-chart-outline" size={18} color="#FFFFFF" />
                            </View>
                            <View style={styles.featureText}>
                                <Text style={styles.featureTitle}>Statistical Analysis</Text>
                                <Text style={styles.featureDesc}>
                                    Weather trends and visualizations
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Technology Stack</Text>
                    <View style={styles.card}>
                        <View style={styles.techItem}>
                            <Ionicons name="logo-react" size={20} color="#61DAFB" />
                            <View style={styles.techInfo}>
                                <Text style={styles.techLabel}>Frontend</Text>
                                <Text style={styles.techValue}>React Native + Expo</Text>
                            </View>
                        </View>

                        <View style={styles.techItem}>
                            <Ionicons name="server-outline" size={20} color="#68A063" />
                            <View style={styles.techInfo}>
                                <Text style={styles.techLabel}>Backend</Text>
                                <Text style={styles.techValue}>Node.js + Express</Text>
                            </View>
                        </View>

                        <View style={styles.techItem}>
                            <Ionicons name="server-outline" size={20} color="#3ECF8E" />
                            <View style={styles.techInfo}>
                                <Text style={styles.techLabel}>Database</Text>
                                <Text style={styles.techValue}>Supabase (PostgreSQL)</Text>
                            </View>
                        </View>

                        <View style={styles.techItem}>
                            <Ionicons name="git-network-outline" size={20} color="#F05032" />
                            <View style={styles.techInfo}>
                                <Text style={styles.techLabel}>API</Text>
                                <Text style={styles.techValue}>RESTful API</Text>
                            </View>
                        </View>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Configuration</Text>
                    <View style={styles.card}>
                        <View style={styles.configItem}>
                            <View style={styles.configLeft}>
                                <Ionicons name="server-outline" size={18} color="#64748B" />
                                <Text style={styles.configLabel}>Backend URL</Text>
                            </View>
                            <Text style={styles.configValue} numberOfLines={1}>
                                {backendUrl}
                            </Text>
                        </View>

                        <View style={styles.configItem}>
                            <View style={styles.configLeft}>
                                <Ionicons name="refresh-outline" size={18} color="#64748B" />
                                <Text style={styles.configLabel}>Update Interval</Text>
                            </View>
                            <Text style={styles.configValue}>5 seconds</Text>
                        </View>

                        <View style={styles.configItem}>
                            <View style={styles.configLeft}>
                                <Ionicons name="cloud-download-outline" size={18} color="#64748B" />
                                <Text style={styles.configLabel}>Data Sync</Text>
                            </View>
                            <Text style={styles.configValue}>Real-time</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Documentation</Text>
                    <View style={styles.card}>
                        <TouchableOpacity
                            style={styles.linkButton}
                            onPress={() => openURL('https://reactnative.dev/')}
                        >
                            <View style={styles.linkLeft}>
                                <Ionicons name="logo-react" size={22} color="#61DAFB" />
                                <Text style={styles.linkText}>React Native</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
                        </TouchableOpacity>

                        <View style={styles.linkDivider} />

                        <TouchableOpacity
                            style={styles.linkButton}
                            onPress={() => openURL('https://supabase.com/')}
                        >
                            <View style={styles.linkLeft}>
                                <Ionicons name="server-outline" size={22} color="#3ECF8E" />
                                <Text style={styles.linkText}>Supabase</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
                        </TouchableOpacity>

                        <View style={styles.linkDivider} />

                        <TouchableOpacity
                            style={styles.linkButton}
                            onPress={() => openURL('https://expo.dev/')}
                        >
                            <View style={styles.linkLeft}>
                                <Ionicons name="logo-ionic" size={22} color="#000020" />
                                <Text style={styles.linkText}>Expo</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.footer}>
                    <Text style={styles.footerText}>
                        Built with React Native & Supabase
                    </Text>
                </View>

                <View style={styles.copyright}>
                    <Text style={styles.copyrightText}>
                        2024 Weather Monitoring App
                    </Text>
                    <Text style={styles.copyrightSubtext}>All rights reserved</Text>
                </View>

                <View style={styles.bottomPadding} />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    header: {
        backgroundColor: '#FFFFFF',
        paddingVertical: 40,
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    iconContainer: {
        width: 96,
        height: 96,
        borderRadius: 48,
        backgroundColor: '#EFF6FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    appName: {
        fontSize: 24,
        fontWeight: '700',
        color: '#1E293B',
        marginBottom: 4,
    },
    appVersion: {
        fontSize: 14,
        color: '#64748B',
        marginBottom: 12,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#ECFDF5',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#10B981',
        marginRight: 6,
    },
    statusText: {
        fontSize: 12,
        color: '#059669',
        fontWeight: '600',
    },
    section: {
        marginTop: 24,
        paddingHorizontal: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1E293B',
        marginBottom: 12,
        paddingHorizontal: 4,
    },
    card: {
        backgroundColor: '#FFFFFF',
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
    description: {
        fontSize: 15,
        color: '#475569',
        lineHeight: 24,
    },
    featureItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    featureIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    featureText: {
        flex: 1,
        marginLeft: 12,
    },
    featureTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1E293B',
        marginBottom: 2,
    },
    featureDesc: {
        fontSize: 13,
        color: '#64748B',
    },
    techItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    techInfo: {
        marginLeft: 12,
    },
    techLabel: {
        fontSize: 12,
        color: '#94A3B8',
        marginBottom: 2,
    },
    techValue: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1E293B',
    },
    configItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    configLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    configLabel: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '500',
        marginLeft: 10,
    },
    configValue: {
        fontSize: 14,
        color: '#1E293B',
        fontWeight: '600',
        maxWidth: '45%',
    },
    linkButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
    },
    linkLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    linkText: {
        fontSize: 15,
        color: '#1E293B',
        marginLeft: 12,
        fontWeight: '500',
    },
    linkDivider: {
        height: 1,
        backgroundColor: '#F1F5F9',
    },
    footer: {
        alignItems: 'center',
        marginTop: 32,
        paddingTop: 24,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
        marginHorizontal: 16,
    },
    footerText: {
        fontSize: 14,
        color: '#64748B',
    },
    copyright: {
        alignItems: 'center',
        marginTop: 16,
    },
    copyrightText: {
        fontSize: 13,
        color: '#64748B',
        fontWeight: '500',
        marginBottom: 4,
    },
    copyrightSubtext: {
        fontSize: 12,
        color: '#94A3B8',
    },
    bottomPadding: {
        height: 32,
    },
});