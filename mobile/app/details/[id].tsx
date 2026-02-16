import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Shield, MapPin, Calendar, Building, Info, CheckCircle, ChevronDown, UserPlus } from 'lucide-react-native';
import { useReports } from '../../context/ReportContext';
import { useAuth } from '../../context/AuthContext';
import { reportService } from '../../services/api';

export default function ReportDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { updateReportStatus } = useReports();
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDetail = async () => {
            try {
                const data = await reportService.getReportById(id);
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
            const updated = await updateReportStatus(id, newStatus, (report as any).assigned_department);
            setReport(updated);
            Alert.alert('Updated', `Status changed to ${newStatus}`);
        } catch (error) {
            Alert.alert('Error', 'Update failed.');
        }
    };

    const handleDepartmentUpdate = () => {
        if (!report) return;
        const departments = ["General Services", "Public Works", "Police Dept", "Fire Dept", "Environmental Protection", "Traffic Management"];

        Alert.alert(
            "Assign Department",
            "Select a department to handle this report:",
            departments.map(dept => ({
                text: dept,
                onPress: async () => {
                    try {
                        const updated = await updateReportStatus(id, (report as any).status, dept);
                        setReport(updated);
                    } catch (error) {
                        Alert.alert('Error', 'Update failed.');
                    }
                }
            }))
        );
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
    const { user } = (useAuth() as any);

    return (
        <ScrollView style={styles.container}>
            <Image source={{ uri: r.image_url }} style={styles.headerImage} />

            <View style={styles.content}>
                <View style={styles.aiBadge}>
                    <Shield color="#3b82f6" size={16} />
                    <Text style={styles.aiText}>AI Classified: {r.ai_category}</Text>
                    <Text style={styles.confidence}>{(r.ai_confidence * 100).toFixed(0)}% Match</Text>
                </View>

                <Text style={styles.title}>{r.title}</Text>

                <View style={styles.metaRow}>
                    <View style={styles.metaItem}>
                        <Calendar size={16} color="#64748b" />
                        <Text style={styles.metaText}>{new Date(r.created_at).toLocaleDateString()}</Text>
                    </View>
                    <View style={styles.metaItem}>
                        <Shield size={16} color={r.priority === 'high' ? '#ef4444' : '#f59e0b'} />
                        <Text style={[styles.metaText, { fontWeight: 'bold' }]}>{r.priority?.toUpperCase()} Priority</Text>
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
                    <Text style={styles.locationText}>{r.semantic_location}</Text>
                    {r.location && (
                        <Text style={styles.coords}>
                            GPS: {r.location.coordinates[1].toFixed(6)}, {r.location.coordinates[0].toFixed(6)}
                        </Text>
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
                            <Text style={styles.deptValue}>{r.assigned_department || 'Unassigned'}</Text>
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
                        <View style={[styles.statusBadge, { backgroundColor: r.status === 'pending' ? '#f59e0b' : '#3b82f6' }]}>
                            <Text style={styles.statusBadgeText}>{r.status?.toUpperCase()}</Text>
                        </View>
                    </View>
                )}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerImage: {
        width: '100%',
        height: 250,
    },
    content: {
        padding: 20,
        backgroundColor: '#fff',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        marginTop: -30,
    },
    aiBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#eff6ff',
        alignSelf: 'flex-start',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20,
        marginBottom: 20,
    },
    aiText: {
        marginLeft: 8,
        color: '#1e40af',
        fontWeight: 'bold',
        fontSize: 14,
    },
    confidence: {
        marginLeft: 10,
        color: '#3b82f6',
        fontSize: 12,
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        color: '#0f172a',
        marginBottom: 15,
    },
    metaRow: {
        flexDirection: 'row',
        marginBottom: 25,
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 20,
    },
    metaText: {
        marginLeft: 8,
        color: '#64748b',
        fontSize: 14,
    },
    section: {
        marginBottom: 25,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    sectionTitle: {
        marginLeft: 10,
        fontSize: 18,
        fontWeight: 'bold',
        color: '#0f172a',
    },
    description: {
        fontSize: 16,
        lineHeight: 24,
        color: '#334155',
    },
    locationText: {
        fontSize: 16,
        color: '#334155',
        marginBottom: 4,
    },
    coords: {
        fontSize: 12,
        color: '#94a3b8',
    },
    deptCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        backgroundColor: '#f8fafc',
        padding: 15,
        borderRadius: 12,
        marginBottom: 15,
    },
    deptLabel: {
        color: '#64748b',
        fontWeight: '500',
    },
    deptValue: {
        color: '#0f172a',
        fontWeight: 'bold',
    },
    actions: {
        marginTop: 10,
        marginBottom: 40,
        padding: 20,
        backgroundColor: '#f1f5f9',
        borderRadius: 20,
    },
    actionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#0f172a',
        marginBottom: 15,
    },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
    },
    actionButton: {
        flex: 0.48,
        paddingVertical: 15,
        borderRadius: 12,
        alignItems: 'center',
    },
    actionButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    editBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: 'auto',
    },
    editBtnText: {
        color: '#3b82f6',
        fontSize: 14,
        fontWeight: 'bold',
        marginLeft: 5,
    },
    citizenStatus: {
        marginTop: 20,
        padding: 20,
        backgroundColor: '#f8fafc',
        borderRadius: 15,
        alignItems: 'center',
    },
    statusLabel: {
        fontSize: 16,
        color: '#64748b',
        marginBottom: 10,
    },
    statusBadge: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
    },
    statusBadgeText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    }
});
