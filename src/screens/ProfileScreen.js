import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Linking,
    StatusBar,
    Modal,
    TextInput,
    Alert,
    Platform,
    AsyncStorage,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';

// Storage utility that works for both mobile and web
const storageUtil = {
    getItem: async (key) => {
        try {
            if (Platform.OS === 'web') {
                return localStorage.getItem(key);
            } else {
                return await AsyncStorage.getItem(key);
            }
        } catch (error) {
            console.error('Error getting item:', error);
            return null;
        }
    },
    setItem: async (key, value) => {
        try {
            if (Platform.OS === 'web') {
                localStorage.setItem(key, value);
            } else {
                await AsyncStorage.setItem(key, value);
            }
        } catch (error) {
            console.error('Error setting item:', error);
        }
    },
};

export default function ProfileScreen() {
    const [username, setUsername] = useState('yummygummy');
    const [tempUsername, setTempUsername] = useState('yummygummy');
    const [avatar, setAvatar] = useState('person-circle-outline');
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const appVersion = '1.0.0';
    const backendUrl = Constants.expoConfig?.extra?.backendUrl || 'http://localhost:3000';

    const avatarOptions = [
        { name: 'person-circle-outline', label: 'Default' },
        { name: 'happy-outline', label: 'Happy' },
        { name: 'star-outline', label: 'Star' },
        { name: 'heart-outline', label: 'Heart' },
        { name: 'flower-outline', label: 'Flower' },
        { name: 'flame-outline', label: 'Flame' },
    ];

    // Load profile data from storage
    useEffect(() => {
        loadProfileData();
    }, []);

    const loadProfileData = async () => {
        try {
            const savedUsername = await storageUtil.getItem('userUsername');
            const savedAvatar = await storageUtil.getItem('userAvatar');
            
            if (savedUsername) setUsername(savedUsername);
            if (savedAvatar) setAvatar(savedAvatar);
        } catch (error) {
            console.error('Error loading profile:', error);
        }
    };

    const handleSaveProfile = async () => {
        if (tempUsername.trim() === '') {
            Alert.alert('Error', 'Username cannot be empty');
            return;
        }
        
        try {
            // Save to storage
            await storageUtil.setItem('userUsername', tempUsername);
            await storageUtil.setItem('userAvatar', avatar);
            
            // Update state
            setUsername(tempUsername);
            setIsEditModalOpen(false);
            Alert.alert('Success', 'Profile updated successfully!');
        } catch (error) {
            Alert.alert('Error', 'Failed to save profile');
            console.error('Error saving profile:', error);
        }
    };

    const handleEditOpen = () => {
        setTempUsername(username);
        setIsEditModalOpen(true);
    };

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
                    <View style={styles.profileSection}>
                        <View style={styles.avatarContainer}>
                            <Ionicons name={avatar} size={64} color="#4A90E2" />
                        </View>
                        <View style={styles.profileInfo}>
                            <Text style={styles.username}>{username}</Text>
                            <Text style={styles.userRole}>Weather Monitor User</Text>
                        </View>
                        <TouchableOpacity
                            style={styles.editButton}
                            onPress={handleEditOpen}
                        >
                            <Ionicons name="pencil" size={20} color="#FFFFFF" />
                        </TouchableOpacity>
                    </View>
                    <View style={styles.divider} />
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

            {/* Edit Profile Modal */}
            <Modal
                visible={isEditModalOpen}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setIsEditModalOpen(false)}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Edit Profile</Text>
                            <TouchableOpacity
                                onPress={() => setIsEditModalOpen(false)}
                                style={styles.closeButton}
                            >
                                <Ionicons name="close" size={24} color="#1E293B" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView
                            style={styles.modalScroll}
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={styles.modalScrollContent}
                        >
                            <View style={styles.modalForm}>
                                {/* Username Section */}
                                <View style={styles.formSection}>
                                    <Text style={styles.formLabel}>Username</Text>
                                    <TextInput
                                        style={styles.textInput}
                                        value={tempUsername}
                                        onChangeText={setTempUsername}
                                        placeholder="Enter your username"
                                        placeholderTextColor="#CBD5E1"
                                    />
                                </View>

                                {/* Avatar Selection */}
                                <View style={styles.formSection}>
                                    <Text style={styles.formLabel}>Choose Avatar</Text>
                                    <View style={styles.avatarGrid}>
                                        {avatarOptions.map((option) => (
                                            <TouchableOpacity
                                                key={option.name}
                                                style={[
                                                    styles.avatarOption,
                                                    avatar === option.name && styles.avatarOptionSelected
                                                ]}
                                                onPress={() => setAvatar(option.name)}
                                            >
                                                <Ionicons
                                                    name={option.name}
                                                    size={32}
                                                    color={avatar === option.name ? '#4A90E2' : '#94A3B8'}
                                                />
                                                <Text style={styles.avatarLabel}>{option.label}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                </View>
                            </View>
                        </ScrollView>

                        {/* Buttons - Fixed at bottom */}
                        <View style={styles.buttonGroup}>
                            <TouchableOpacity
                                style={styles.cancelButton}
                                onPress={() => setIsEditModalOpen(false)}
                            >
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.saveButton}
                                onPress={handleSaveProfile}
                            >
                                <Text style={styles.saveButtonText}>Save Changes</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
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
    profileSection: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
        width: '100%',
        paddingHorizontal: 20,
    },
    avatarContainer: {
        marginRight: 12,
    },
    profileInfo: {
        flex: 1,
    },
    username: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1E293B',
        marginBottom: 2,
    },
    userRole: {
        fontSize: 13,
        color: '#64748B',
        fontWeight: '500',
    },
    divider: {
        height: 1,
        backgroundColor: '#F1F5F9',
        width: '100%',
        marginBottom: 20,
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
    editButton: {
        backgroundColor: '#4A90E2',
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContainer: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: '90%',
        minHeight: '50%',
        display: 'flex',
        flexDirection: 'column',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 20,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1E293B',
    },
    closeButton: {
        padding: 8,
    },
    modalScroll: {
        flex: 1,
        paddingHorizontal: 20,
    },
    modalScrollContent: {
        paddingVertical: 20,
    },
    modalForm: {
        paddingBottom: 20,
    },
    formSection: {
        marginBottom: 24,
    },
    formLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1E293B',
        marginBottom: 8,
    },
    textInput: {
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 15,
        color: '#1E293B',
    },
    avatarGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    avatarOption: {
        width: '30%',
        aspectRatio: 1,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarOptionSelected: {
        borderColor: '#4A90E2',
        backgroundColor: '#EFF6FF',
    },
    avatarLabel: {
        fontSize: 11,
        color: '#64748B',
        marginTop: 6,
        fontWeight: '500',
    },
    buttonGroup: {
        flexDirection: 'row',
        gap: 12,
        paddingHorizontal: 20,
        paddingVertical: 20,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
        backgroundColor: '#FFFFFF',
    },
    cancelButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#E2E8F0',
        alignItems: 'center',
    },
    cancelButtonText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#64748B',
    },
    saveButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        backgroundColor: '#4A90E2',
        alignItems: 'center',
    },
    saveButtonText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#FFFFFF',
    },
});