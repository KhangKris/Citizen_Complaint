import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { PlusCircle, FileText, Settings, Activity, ShieldAlert, LogOut } from 'lucide-react-native';
import { useReports } from '../../context/ReportContext';
import { useAuth } from '../../context/AuthContext';

export default function HomeScreen() {
    const router = useRouter();
    const { statistics } = useReports();
    const { user, logout } = useAuth();

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.header}>
                    <View style={styles.headerRow}>
                        <Text style={styles.greeting}>Hi, {user?.username}</Text>
                        <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
                            <LogOut color="#ef4444" size={20} />
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.subtitle}>Help us make the city smarter and safer.</Text>
                </View>

                <View style={styles.statsContainer}>
                    <View style={[styles.statBox, { backgroundColor: '#3b82f6' }]}>
                        <Activity color="#fff" size={24} />
                        <Text style={styles.statNumber}>Active</Text>
                        <Text style={styles.statLabel}>Reports</Text>
                    </View>
                    <View style={[styles.statBox, { backgroundColor: '#ef4444' }]}>
                        <ShieldAlert color="#fff" size={24} />
                        <Text style={styles.statNumber}>High</Text>
                        <Text style={styles.statLabel}>Priority</Text>
                    </View>
                </View>

                <View style={styles.menuGrid}>
                    <TouchableOpacity
                        style={styles.menuItem}
                        onPress={() => router.push('/(citizen)/submit')}
                    >
                        <View style={[styles.iconContainer, { backgroundColor: '#dcfce7' }]}>
                            <PlusCircle color="#16a34a" size={32} />
                        </View>
                        <Text style={styles.menuText}>Submit Report</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.menuItem}
                        onPress={() => router.push('/(citizen)/my-reports')}
                    >
                        <View style={[styles.iconContainer, { backgroundColor: '#dbeafe' }]}>
                            <FileText color="#2563eb" size={32} />
                        </View>
                        <Text style={styles.menuText}>My Reports</Text>
                    </TouchableOpacity>

                    {user?.role === 'admin' && (
                        <TouchableOpacity
                            style={[styles.menuItem, styles.fullWidth]}
                            onPress={() => router.push('/(admin)/dashboard')}
                        >
                            <View style={[styles.iconContainer, { backgroundColor: '#f3e8ff' }]}>
                                <Settings color="#9333ea" size={32} />
                            </View>
                            <Text style={styles.menuText}>Admin Dashboard</Text>
                        </TouchableOpacity>
                    )}
                </View>

                <View style={styles.infoCard}>
                    <Text style={styles.infoTitle}>AI-Driven Processing</Text>
                    <Text style={styles.infoDesc}>
                        Your reports are automatically classified and prioritized using our advanced NLP system to ensure the fastest response time.
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    scrollContent: {
        padding: 20,
    },
    header: {
        marginBottom: 30,
        marginTop: 10,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    logoutBtn: {
        padding: 10,
        backgroundColor: '#fee2e2',
        borderRadius: 12,
    },
    greeting: {
        fontSize: 28,
        fontWeight: '800',
        color: '#0f172a',
    },
    subtitle: {
        fontSize: 16,
        color: '#64748b',
        marginTop: 4,
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 30,
    },
    statBox: {
        flex: 0.48,
        padding: 20,
        borderRadius: 20,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
    },
    statNumber: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 10,
    },
    statLabel: {
        color: '#fff',
        fontSize: 14,
        opacity: 0.9,
    },
    menuGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    menuItem: {
        width: '48%',
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 20,
        alignItems: 'center',
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#f1f5f9',
    },
    fullWidth: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'center',
    },
    iconContainer: {
        padding: 15,
        borderRadius: 15,
        marginBottom: 10,
    },
    menuText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#334155',
    },
    infoCard: {
        backgroundColor: '#0f172a',
        padding: 25,
        borderRadius: 24,
        marginTop: 15,
    },
    infoTitle: {
        color: '#f8fafc',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    infoDesc: {
        color: '#94a3b8',
        fontSize: 14,
        lineHeight: 22,
    },
});
