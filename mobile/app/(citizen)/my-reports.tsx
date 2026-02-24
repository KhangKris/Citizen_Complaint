import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight, AlertTriangle, CheckCircle2, Clock } from 'lucide-react-native';
import { useReports } from '../../context/ReportContext';

export default function MyReportsScreen() {
    const router = useRouter();
    const { reports, loading, fetchReports } = useReports();

    useEffect(() => {
        fetchReports();
    }, []);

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
            <View style={styles.header}>
                <Text style={styles.title}>My Submissions</Text>
                <Text style={styles.subtitle}>Track the status of your reported issues</Text>
            </View>

            {loading && reports.length === 0 ? (
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color="#3b82f6" />
                </View>
            ) : (
                <FlatList
                    data={reports}
                    renderItem={renderReportItem}
                    keyExtractor={(item) => (item.id || item._id).toString()}
                    contentContainerStyle={styles.listContent}
                    onRefresh={fetchReports}
                    refreshing={loading}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>You haven't submitted any reports yet.</Text>
                        </View>
                    }
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    header: {
        padding: 20,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        color: '#0f172a',
    },
    subtitle: {
        fontSize: 14,
        color: '#64748b',
        marginTop: 4,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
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
    emptyContainer: {
        alignItems: 'center',
        marginTop: 50,
    },
    emptyText: {
        color: '#64748b',
        fontSize: 16,
    }
});
