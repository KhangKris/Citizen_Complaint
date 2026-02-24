import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, SafeAreaView, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Filter, ChevronRight, BarChart3, AlertTriangle, CheckCircle2, Clock, LogOut } from 'lucide-react-native';
import { useReports } from '../../context/ReportContext';
import { useAuth } from '../../context/AuthContext';

const CATEGORIES = ["Infrastructure", "Lighting", "Environment", "Traffic", "Public Safety", "Other"];

export default function AdminDashboardScreen() {
    const router = useRouter();
    const { reports, loading, fetchReports, stats, fetchStats } = useReports();
    const { user, logout } = useAuth();
    const [activeCategory, setActiveCategory] = useState<string | null>(null);

    useEffect(() => {
        fetchReports(activeCategory ? { category: activeCategory } : {});
        fetchStats();
    }, [activeCategory]);

    const getPriorityColor = (priority: string) => {
        const p = priority?.toLowerCase();
        switch (p) {
            case 'high': return '#ef4444';
            case 'medium': return '#f59e0b';
            case 'low': return '#10b981';
            default: return '#64748b';
        }
    };

    const getStatusIcon = (status: string) => {
        const s = status?.toLowerCase();
        switch (s) {
            case 'resolved':
            case 'completed': return <CheckCircle2 size={16} color="#10b981" />;
            case 'in_progress': return <Clock size={16} color="#3b82f6" />;
            case 'pending':
            case 'potential_duplicate': return <AlertTriangle size={16} color="#f59e0b" />;
            default: return <Clock size={16} color="#64748b" />;
        }
    };

    const formatDate = (val: any) => {
        if (!val) return '—';
        const d = val?.toDate ? val.toDate() : new Date(val);
        return d.toLocaleDateString();
    };

    const renderReportItem = ({ item }: { item: any }) => (
        <TouchableOpacity
            style={styles.reportItem}
            onPress={() => router.push(`/details/${item.id}`)}
        >
            <View style={styles.itemHeader}>
                <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(item.priority) }]}>
                    <Text style={styles.priorityText}>{item.priority?.toUpperCase()}</Text>
                </View>
                <Text style={styles.dateText}>{formatDate(item.createdAt)}</Text>
            </View>

            <Text style={styles.reportTitle} numberOfLines={1}>{item.title}</Text>
            <Text style={styles.reportLocation} numberOfLines={1}>📍 {item.semanticLocation}</Text>

            <View style={styles.itemFooter}>
                <View style={styles.statusContainer}>
                    {getStatusIcon(item.status)}
                    <Text style={styles.statusText}>{item.status?.replace('_', ' ').toUpperCase()}</Text>
                </View>
                <Text style={styles.categoryText}>{item.aiCategory}</Text>
                <ChevronRight size={20} color="#cbd5e1" />
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            {loading ? (
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color="#3b82f6" />
                </View>
            ) : (
                <>
                    <View style={styles.adminHeader}>
                        <View>
                            <Text style={styles.adminTitle}>Admin IOC</Text>
                            <Text style={styles.adminSub}>Logged in as {user?.username}</Text>
                        </View>
                        <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
                            <LogOut color="#ef4444" size={20} />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.statsOverview}>
                        <Text style={styles.sectionTitle}>Category Statistics</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statsScroll}>
                            {Object.entries(stats).map(([cat, count]) => (
                                <View key={cat} style={styles.statCard}>
                                    <Text style={styles.statCount}>{String(count)}</Text>
                                    <Text style={styles.statCat}>{String(cat)}</Text>
                                </View>
                            ))}
                        </ScrollView>
                    </View>

                    <View style={styles.listHeader}>
                        <Text style={styles.sectionTitle}>Recent Incidents</Text>
                    </View>

                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
                        <TouchableOpacity
                            style={[styles.filterChip, !activeCategory && styles.activeChip]}
                            onPress={() => setActiveCategory(null)}
                        >
                            <Text style={[styles.filterChipText, !activeCategory && styles.activeChipText]}>All</Text>
                        </TouchableOpacity>
                        {CATEGORIES.map((cat) => (
                            <TouchableOpacity
                                key={cat}
                                style={[styles.filterChip, activeCategory === cat && styles.activeChip]}
                                onPress={() => setActiveCategory(cat)}
                            >
                                <Text style={[styles.filterChipText, activeCategory === cat && styles.activeChipText]}>{cat}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    <FlatList
                        data={reports}
                        renderItem={renderReportItem}
                        keyExtractor={(item) => (item.id || item._id).toString()}
                        contentContainerStyle={styles.listContent}
                        onRefresh={fetchReports}
                        refreshing={loading}
                    />
                </>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    adminHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#fff',
    },
    adminTitle: {
        fontSize: 24,
        fontWeight: '800',
        color: '#0f172a',
    },
    adminSub: {
        fontSize: 14,
        color: '#64748b',
    },
    logoutBtn: {
        padding: 10,
        backgroundColor: '#fee2e2',
        borderRadius: 12,
    },
    statsOverview: {
        padding: 20,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#0f172a',
        marginBottom: 15,
    },
    statsScroll: {
        flexDirection: 'row',
    },
    statCard: {
        backgroundColor: '#f1f5f9',
        padding: 15,
        borderRadius: 16,
        marginRight: 12,
        minWidth: 100,
        alignItems: 'center',
    },
    statCount: {
        fontSize: 22,
        fontWeight: '800',
        color: '#0f172a',
    },
    statCat: {
        fontSize: 12,
        color: '#64748b',
        marginTop: 4,
    },
    listHeader: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 5,
    },
    filterScroll: {
        paddingHorizontal: 20,
        marginBottom: 10,
        flexGrow: 0,
    },
    filterChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#fff',
        marginRight: 10,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    activeChip: {
        backgroundColor: '#3b82f6',
        borderColor: '#3b82f6',
    },
    filterChipText: {
        color: '#64748b',
        fontSize: 14,
        fontWeight: '500',
    },
    activeChipText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    listContent: {
        padding: 15,
    },
    reportItem: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 16,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    itemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    priorityBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    priorityText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    dateText: {
        fontSize: 12,
        color: '#94a3b8',
    },
    reportTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: '#0f172a',
        marginBottom: 4,
    },
    reportLocation: {
        fontSize: 14,
        color: '#64748b',
        marginBottom: 12,
    },
    itemFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#f1f5f9',
        paddingTop: 12,
    },
    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    statusText: {
        marginLeft: 6,
        fontSize: 13,
        color: '#334155',
        fontWeight: '500',
    },
    categoryText: {
        fontSize: 12,
        color: '#3b82f6',
        backgroundColor: '#eff6ff',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
        marginRight: 10,
    },
});
