import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Shield, MapPin, Calendar, Building, Info, CheckCircle, UserPlus } from 'lucide-react-native';
import CommonMap from '../../components/CommonMap';
import { useReports } from '../../context/ReportContext';
import { useAuth } from '../../context/AuthContext';
import { reportService } from '../../services/reportService';

export default function ReportDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { updateReportStatus } = useReports();
    const { user } = useAuth();
    const [report, setReport] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDetail = async () => {
            try {
                const data = await reportService.getReportById(id as string);
                setReport(data);
            } catch (error) {
                Alert.alert('Error', 'Could not load report details.');
            } finally {
                setLoading(false);
            }
        };
        fetchDetail();
    }, [id]);

    const handleStatusUpdate = async (newStatus: string) => {
        if (!report) return;
        try {
            const updated = await updateReportStatus(
                id as string,
                newStatus,
                (report as any).assignedDepartment
            );
            setReport(updated);
            Alert.alert('Updated', `Status changed to ${newStatus}`);
        } catch (error) {
            Alert.alert('Error', 'Update failed.');
        }
    };

    const handleDepartmentUpdate = () => {
        if (!report) return;
        const departments = [
            'General Services', 'Public Works', 'Police Dept',
            'Fire Dept', 'Environmental Protection', 'Traffic Management',
        ];
        Alert.alert(
            'Assign Department',
            'Select a department to handle this report:',
            departments.map((dept) => ({
                text: dept,
                onPress: async () => {
                    try {
                        const updated = await updateReportStatus(
                            id as string,
                            (report as any).status,
                            dept
                        );
                        setReport(updated);
                    } catch (error) {
                        Alert.alert('Error', 'Update failed.');
                    }
                },
            }))
        );
    };

    const formatDate = (val: any) => {
        if (!val) return '—';
        // Firestore Timestamp has .toDate(), plain Date/string also works
        const d = val?.toDate ? val.toDate() : new Date(val);
        return d.toLocaleDateString();
    };

    if (loading) return (
        <View style={styles.centered}>
            <ActivityIndicator size="large" color="#3b82f6" />
        </View>
    );

    if (!report) return (
        <View style={styles.centered}>
            <Text>Report not found.</Text>
        </View>
    );

    const r = report as any;

    return (
        <ScrollView style={styles.container}>
            {r.imageUrl ? (
                <Image source={{ uri: r.imageUrl }} style={styles.headerImage} />
            ) : (
                <View style={[styles.headerImage, styles.imagePlaceholder]} />
            )}

            <View style={styles.content}>
                <View style={styles.aiBadge}>
                    <Shield color="#3b82f6" size={16} />
                    <Text style={styles.aiText}>AI Classified: {r.aiCategory}</Text>
                </View>

                <Text style={styles.title}>{r.title}</Text>

                <View style={styles.metaRow}>
                    <View style={styles.metaItem}>
                        <Calendar size={16} color="#64748b" />
                        <Text style={styles.metaText}>{formatDate(r.createdAt)}</Text>
                    </View>
                    <View style={styles.metaItem}>
                        <Shield size={16} color={r.priority === 'High' ? '#ef4444' : '#f59e0b'} />
                        <Text style={[styles.metaText, { fontWeight: 'bold' }]}>
                            {r.priority?.toUpperCase()} Priority
                        </Text>
                    </View>
                </View>

                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Info size={20} color="#0f172a" />
                        <Text style={styles.sectionTitle}>Description</Text>
                    </View>
                    <Text style={styles.description}>{r.description}</Text>
                </View>

                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <MapPin size={20} color="#0f172a" />
                        <Text style={styles.sectionTitle}>Location</Text>
                    </View>
                    <Text style={styles.locationText}>{r.semanticLocation || '—'}</Text>
                    {r.location && (
                        <>
                            <CommonMap
                                style={styles.detailMap}
                                scrollEnabled={false}
                                zoomEnabled={false}
                                region={{
                                    latitude: r.location.latitude,
                                    longitude: r.location.longitude,
                                    latitudeDelta: 0.005,
                                    longitudeDelta: 0.005,
                                }}
                                markerCoordinate={{
                                    latitude: r.location.latitude,
                                    longitude: r.location.longitude,
                                }}
                            />
                            <Text style={styles.coords}>
                                GPS: {r.location.latitude?.toFixed(6)}, {r.location.longitude?.toFixed(6)}
                            </Text>
                        </>
                    )}
                </View>

                {user?.role === 'admin' ? (
                    <View style={styles.actions}>
                        <Text style={styles.actionTitle}>Administrative Actions</Text>
                        <View style={styles.sectionHeader}>
                            <Building size={20} color="#0f172a" />
                            <Text style={styles.sectionTitle}>Assignment</Text>
                            <TouchableOpacity style={styles.editBtn} onPress={handleDepartmentUpdate}>
                                <UserPlus size={16} color="#3b82f6" />
                                <Text style={styles.editBtnText}>Assign</Text>
                            </TouchableOpacity>
                        </View>
                        <View style={styles.deptCard}>
                            <Text style={styles.deptLabel}>Department:</Text>
                            <Text style={styles.deptValue}>{r.assignedDepartment || 'Unassigned'}</Text>
                        </View>
                        <View style={styles.buttonRow}>
                            <TouchableOpacity
                                style={[styles.actionButton, { backgroundColor: '#3b82f6' }]}
                                onPress={() => handleStatusUpdate('in_progress')}
                            >
                                <Text style={styles.actionButtonText}>Start Work</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.actionButton, { backgroundColor: '#10b981' }]}
                                onPress={() => handleStatusUpdate('resolved')}
                            >
                                <Text style={styles.actionButtonText}>Resolve</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                ) : (
                    <View style={styles.citizenStatus}>
                        <Text style={styles.statusLabel}>Current Progress:</Text>
                        <View style={[
                            styles.statusBadge,
                            { backgroundColor: r.status === 'pending' ? '#f59e0b' : '#3b82f6' }
                        ]}>
                            <Text style={styles.statusBadgeText}>{r.status?.toUpperCase()}</Text>
                        </View>
                    </View>
                )}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    headerImage: { width: '100%', height: 250 },
    imagePlaceholder: { backgroundColor: '#e2e8f0' },
    content: {
        padding: 20, backgroundColor: '#fff',
        borderTopLeftRadius: 30, borderTopRightRadius: 30, marginTop: -30,
    },
    aiBadge: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#eff6ff',
        alignSelf: 'flex-start', paddingHorizontal: 15, paddingVertical: 8,
        borderRadius: 20, marginBottom: 20,
    },
    aiText: { marginLeft: 8, color: '#1e40af', fontWeight: 'bold', fontSize: 14 },
    title: { fontSize: 24, fontWeight: '800', color: '#0f172a', marginBottom: 15 },
    metaRow: { flexDirection: 'row', marginBottom: 25 },
    metaItem: { flexDirection: 'row', alignItems: 'center', marginRight: 20 },
    metaText: { marginLeft: 8, color: '#64748b', fontSize: 14 },
    section: { marginBottom: 25 },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
    sectionTitle: { marginLeft: 10, fontSize: 18, fontWeight: 'bold', color: '#0f172a' },
    description: { fontSize: 16, lineHeight: 24, color: '#334155' },
    locationText: { fontSize: 16, color: '#334155', marginBottom: 4 },
    detailMap: {
        width: '100%',
        height: 180,
        borderRadius: 16,
        marginVertical: 10,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    coords: { fontSize: 12, color: '#94a3b8' },
    deptCard: {
        flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#f8fafc',
        padding: 15, borderRadius: 12, marginBottom: 15,
    },
    deptLabel: { color: '#64748b', fontWeight: '500' },
    deptValue: { color: '#0f172a', fontWeight: 'bold' },
    actions: { marginTop: 10, marginBottom: 40, padding: 20, backgroundColor: '#f1f5f9', borderRadius: 20 },
    actionTitle: { fontSize: 16, fontWeight: 'bold', color: '#0f172a', marginBottom: 15 },
    buttonRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
    actionButton: { flex: 0.48, paddingVertical: 15, borderRadius: 12, alignItems: 'center' },
    actionButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    editBtn: { flexDirection: 'row', alignItems: 'center', marginLeft: 'auto' },
    editBtnText: { color: '#3b82f6', fontSize: 14, fontWeight: 'bold', marginLeft: 5 },
    citizenStatus: { marginTop: 20, padding: 20, backgroundColor: '#f8fafc', borderRadius: 15, alignItems: 'center' },
    statusLabel: { fontSize: 16, color: '#64748b', marginBottom: 10 },
    statusBadge: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20 },
    statusBadgeText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});
