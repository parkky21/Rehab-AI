import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Badge from '../../components/ui/Badge';
import GlassCard from '../../components/ui/GlassCard';
import StatCard from '../../components/ui/StatCard';
import { getExerciseById } from '../../constants/exercises';
import { BorderRadius, Colors, FontSizes, FontWeights } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { ExerciseSession, User } from '../../data/mockData';
import {
    getDoctorStats,
    getUnreviewedSessionsByDoctor,
} from '../../data/storage';

export default function DoctorDashboard() {
    const { user } = useAuth();
    const router = useRouter();
    const [stats, setStats] = useState({
        totalPatients: 0,
        activeAssignments: 0,
        pendingReviews: 0,
        patients: [] as User[],
    });
    const [unreviewedSessions, setUnreviewedSessions] = useState<ExerciseSession[]>([]);
    const [refreshing, setRefreshing] = useState(false);

    const loadData = useCallback(async () => {
        if (!user) return;
        const s = await getDoctorStats(user.id);
        setStats(s);
        const sessions = await getUnreviewedSessionsByDoctor(user.id);
        setUnreviewedSessions(sessions);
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

    const greeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good Morning';
        if (hour < 17) return 'Good Afternoon';
        return 'Good Evening';
    };

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
            }
        >
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.greeting}>{greeting()} 👋</Text>
                    <Text style={styles.name}>{user?.name || 'Doctor'}</Text>
                    <Text style={styles.specialty}>{user?.specialty || 'Specialist'}</Text>
                </View>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                        {user?.name?.charAt(0) || 'D'}
                    </Text>
                </View>
            </View>

            {/* Stats Row */}
            <View style={styles.statsRow}>
                <StatCard
                    label="Patients"
                    value={stats.totalPatients}
                    icon="👥"
                    color={Colors.primary}
                />
                <StatCard
                    label="Active Plans"
                    value={stats.activeAssignments}
                    icon="📋"
                    color={Colors.info}
                />
                <StatCard
                    label="To Review"
                    value={stats.pendingReviews}
                    icon="⏳"
                    color={stats.pendingReviews > 0 ? Colors.warning : Colors.success}
                />
            </View>

            {/* Quick Actions */}
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.actionsRow}>
                <TouchableOpacity
                    style={styles.actionCard}
                    onPress={() => router.push('/(doctor)/patients')}
                    activeOpacity={0.7}
                >
                    <LinearGradient
                        colors={Colors.gradientPrimary}
                        style={styles.actionGradient}
                    >
                        <Text style={styles.actionIcon}>👥</Text>
                        <Text style={styles.actionLabel}>View Patients</Text>
                    </LinearGradient>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.actionCard}
                    onPress={() => {
                        if (stats.patients.length > 0) {
                            router.push({
                                pathname: '/(doctor)/assign-exercise',
                                params: { patientId: stats.patients[0]?.id },
                            });
                        }
                    }}
                    activeOpacity={0.7}
                >
                    <LinearGradient
                        colors={Colors.gradientAccent}
                        style={styles.actionGradient}
                    >
                        <Text style={styles.actionIcon}>➕</Text>
                        <Text style={styles.actionLabel}>Assign Exercise</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </View>

            {/* Pending Reviews */}
            <Text style={styles.sectionTitle}>
                Pending Reviews {unreviewedSessions.length > 0 && `(${unreviewedSessions.length})`}
            </Text>
            {unreviewedSessions.length === 0 ? (
                <GlassCard style={styles.emptyCard}>
                    <Text style={styles.emptyIcon}>✅</Text>
                    <Text style={styles.emptyText}>All sessions reviewed!</Text>
                    <Text style={styles.emptySubtext}>You're all caught up</Text>
                </GlassCard>
            ) : (
                unreviewedSessions.slice(0, 5).map((session) => {
                    const exercise = getExerciseById(session.exerciseId);
                    return (
                        <TouchableOpacity
                            key={session.id}
                            activeOpacity={0.7}
                            onPress={() =>
                                router.push({
                                    pathname: '/(doctor)/feedback',
                                    params: {
                                        sessionId: session.id,
                                        patientId: session.patientId,
                                    },
                                })
                            }
                        >
                            <GlassCard style={styles.sessionCard}>
                                <View style={styles.sessionHeader}>
                                    <View style={styles.sessionInfo}>
                                        <Text style={styles.sessionExercise}>
                                            {exercise?.icon} {exercise?.name || session.exerciseId}
                                        </Text>
                                        <Text style={styles.sessionDate}>{session.date}</Text>
                                    </View>
                                    <Badge label="Needs Review" variant="warning" size="sm" />
                                </View>
                                <View style={styles.sessionStats}>
                                    <Text style={styles.sessionStat}>
                                        🔄 {session.repsCompleted}/{session.targetReps} reps
                                    </Text>
                                    <Text style={styles.sessionStat}>
                                        ⭐ {session.formScore}% form
                                    </Text>
                                    <Text style={styles.sessionStat}>
                                        ⏱ {Math.round(session.duration / 60)}min
                                    </Text>
                                </View>
                            </GlassCard>
                        </TouchableOpacity>
                    );
                })
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.bgPrimary,
    },
    content: {
        padding: 20,
        paddingTop: 60,
        paddingBottom: 100,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    greeting: {
        fontSize: FontSizes.md,
        color: Colors.textSecondary,
        marginBottom: 4,
    },
    name: {
        fontSize: FontSizes['2xl'],
        fontWeight: FontWeights.bold,
        color: Colors.textPrimary,
    },
    specialty: {
        fontSize: FontSizes.sm,
        color: Colors.primaryLight,
        marginTop: 2,
    },
    avatar: {
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: Colors.primary + '30',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: Colors.primary,
    },
    avatarText: {
        fontSize: FontSizes.xl,
        fontWeight: FontWeights.bold,
        color: Colors.primaryLight,
    },
    statsRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 28,
    },
    sectionTitle: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.textPrimary,
        marginBottom: 12,
    },
    actionsRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 28,
    },
    actionCard: {
        flex: 1,
        borderRadius: BorderRadius.lg,
        overflow: 'hidden',
    },
    actionGradient: {
        padding: 20,
        alignItems: 'center',
        borderRadius: BorderRadius.lg,
    },
    actionIcon: {
        fontSize: 28,
        marginBottom: 8,
    },
    actionLabel: {
        color: Colors.white,
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.semibold,
    },
    sessionCard: {
        marginBottom: 10,
    },
    sessionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 10,
    },
    sessionInfo: {},
    sessionExercise: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
        color: Colors.textPrimary,
        marginBottom: 2,
    },
    sessionDate: {
        fontSize: FontSizes.xs,
        color: Colors.textTertiary,
    },
    sessionStats: {
        flexDirection: 'row',
        gap: 16,
    },
    sessionStat: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
    },
    emptyCard: {
        alignItems: 'center',
        paddingVertical: 32,
    },
    emptyIcon: {
        fontSize: 40,
        marginBottom: 12,
    },
    emptyText: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.semibold,
        color: Colors.textPrimary,
        marginBottom: 4,
    },
    emptySubtext: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
    },
});
