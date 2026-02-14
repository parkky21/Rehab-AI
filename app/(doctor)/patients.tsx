import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import GlassCard from '../../components/ui/GlassCard';
import ProgressRing from '../../components/ui/ProgressRing';
import { BorderRadius, Colors, FontSizes, FontWeights } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { User } from '../../data/mockData';
import {
    getAssignmentsByPatient,
    getPatientsByDoctor,
    getSessionsByPatient,
} from '../../data/storage';

interface PatientWithStats extends User {
    sessionsCount: number;
    activeAssignments: number;
    avgFormScore: number;
    lastSession?: string;
}

export default function PatientsScreen() {
    const { user } = useAuth();
    const router = useRouter();
    const [patients, setPatients] = useState<PatientWithStats[]>([]);
    const [search, setSearch] = useState('');
    const [refreshing, setRefreshing] = useState(false);

    const loadData = useCallback(async () => {
        if (!user) return;
        const pats = await getPatientsByDoctor(user.id);
        const patsWithStats = await Promise.all(
            pats.map(async (p) => {
                const sessions = await getSessionsByPatient(p.id);
                const assignments = await getAssignmentsByPatient(p.id);
                const avgForm =
                    sessions.length > 0
                        ? Math.round(sessions.reduce((s, sess) => s + sess.formScore, 0) / sessions.length)
                        : 0;
                const sorted = [...sessions].sort((a, b) => b.date.localeCompare(a.date));
                return {
                    ...p,
                    sessionsCount: sessions.length,
                    activeAssignments: assignments.filter((a) => a.status === 'active').length,
                    avgFormScore: avgForm,
                    lastSession: sorted[0]?.date,
                };
            })
        );
        setPatients(patsWithStats);
    }, [user]);

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [loadData])
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await loadData();
        setRefreshing(false);
    };

    const filtered = patients.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.condition?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
            }
        >
            <Text style={styles.title}>My Patients</Text>
            <Text style={styles.subtitle}>{patients.length} patients under your care</Text>

            {/* Search */}
            <View style={styles.searchContainer}>
                <Text style={styles.searchIcon}>🔍</Text>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search patients..."
                    placeholderTextColor={Colors.textTertiary}
                    value={search}
                    onChangeText={setSearch}
                />
            </View>

            {/* Patient Cards */}
            {filtered.map((patient) => (
                <TouchableOpacity
                    key={patient.id}
                    activeOpacity={0.7}
                    onPress={() =>
                        router.push({
                            pathname: '/(doctor)/patient/[id]',
                            params: { id: patient.id },
                        })
                    }
                >
                    <GlassCard style={styles.patientCard}>
                        <View style={styles.patientHeader}>
                            <View style={styles.patientInfo}>
                                <View style={styles.patientAvatar}>
                                    <Text style={styles.patientAvatarText}>
                                        {patient.name.charAt(0)}
                                    </Text>
                                </View>
                                <View>
                                    <Text style={styles.patientName}>{patient.name}</Text>
                                    <Text style={styles.patientCondition}>
                                        {patient.condition || 'No condition specified'}
                                    </Text>
                                </View>
                            </View>
                            <ProgressRing
                                progress={patient.avgFormScore}
                                size={50}
                                strokeWidth={5}
                                color={
                                    patient.avgFormScore >= 80
                                        ? Colors.success
                                        : patient.avgFormScore >= 60
                                            ? Colors.warning
                                            : Colors.error
                                }
                            />
                        </View>
                        <View style={styles.patientStats}>
                            <View style={styles.statItem}>
                                <Text style={styles.statValue}>{patient.sessionsCount}</Text>
                                <Text style={styles.statLabel}>Sessions</Text>
                            </View>
                            <View style={styles.statDivider} />
                            <View style={styles.statItem}>
                                <Text style={styles.statValue}>{patient.activeAssignments}</Text>
                                <Text style={styles.statLabel}>Active Plans</Text>
                            </View>
                            <View style={styles.statDivider} />
                            <View style={styles.statItem}>
                                <Text style={styles.statValue}>{patient.lastSession || 'N/A'}</Text>
                                <Text style={styles.statLabel}>Last Active</Text>
                            </View>
                        </View>
                    </GlassCard>
                </TouchableOpacity>
            ))}

            {filtered.length === 0 && (
                <View style={styles.noResults}>
                    <Text style={styles.noResultsText}>No patients found</Text>
                </View>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.bgPrimary },
    content: { padding: 20, paddingTop: 60, paddingBottom: 100 },
    title: {
        fontSize: FontSizes['2xl'],
        fontWeight: FontWeights.bold,
        color: Colors.textPrimary,
        marginBottom: 4,
    },
    subtitle: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
        marginBottom: 20,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.bgGlass,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.border,
        paddingHorizontal: 14,
        marginBottom: 20,
    },
    searchIcon: { fontSize: 16, marginRight: 10 },
    searchInput: {
        flex: 1,
        height: 46,
        color: Colors.textPrimary,
        fontSize: FontSizes.md,
    },
    patientCard: { marginBottom: 12 },
    patientHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    patientInfo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    patientAvatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Colors.primary + '25',
        alignItems: 'center',
        justifyContent: 'center',
    },
    patientAvatarText: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.primaryLight,
    },
    patientName: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
        color: Colors.textPrimary,
    },
    patientCondition: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    patientStats: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },
    statItem: { alignItems: 'center' },
    statValue: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.bold,
        color: Colors.textPrimary,
    },
    statLabel: {
        fontSize: FontSizes.xs,
        color: Colors.textTertiary,
        marginTop: 2,
    },
    statDivider: {
        width: 1,
        height: 30,
        backgroundColor: Colors.border,
    },
    noResults: {
        alignItems: 'center',
        paddingVertical: 40,
    },
    noResultsText: {
        fontSize: FontSizes.md,
        color: Colors.textSecondary,
    },
});
