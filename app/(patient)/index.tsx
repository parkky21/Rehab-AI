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
import { ExerciseAssignment, Feedback } from '../../data/mockData';
import {
    getAssignmentsByPatient,
    getFeedbackByPatient,
    getPatientStats,
} from '../../data/storage';

export default function PatientDashboard() {
    const { user } = useAuth();
    const router = useRouter();
    const [stats, setStats] = useState({
        totalSessions: 0,
        avgFormScore: 0,
        totalReps: 0,
        streak: 0,
        activeAssignments: 0,
        feedbackCount: 0,
    });
    const [todayExercises, setTodayExercises] = useState<ExerciseAssignment[]>([]);
    const [latestFeedback, setLatestFeedback] = useState<Feedback | null>(null);
    const [refreshing, setRefreshing] = useState(false);

    const loadData = useCallback(async () => {
        if (!user) return;
        const s = await getPatientStats(user.id);
        setStats(s);
        const assignments = await getAssignmentsByPatient(user.id);
        setTodayExercises(assignments.filter((a) => a.status === 'active'));
        const feedback = await getFeedbackByPatient(user.id);
        if (feedback.length > 0) {
            setLatestFeedback(feedback.sort((a, b) => b.date.localeCompare(a.date))[0]);
        }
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

    const motivationalQuotes = [
        'Every rep counts towards your recovery! 💪',
        'Progress, not perfection. Keep going! 🌟',
        'Your body is stronger than you think! 🔥',
        'Consistency is the key to recovery! 🗝️',
    ];
    const quote = motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];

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
                    <Text style={styles.name}>{user?.name || 'Patient'}</Text>
                </View>
                <View style={styles.streakBadge}>
                    <Text style={styles.streakIcon}>🔥</Text>
                    <Text style={styles.streakText}>{stats.streak}</Text>
                </View>
            </View>

            {/* Motivational Quote */}
            <LinearGradient
                colors={Colors.gradientPrimary}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.quoteCard}
            >
                <Text style={styles.quoteText}>{quote}</Text>
            </LinearGradient>

            {/* Stats */}
            <View style={styles.statsRow}>
                <StatCard label="Sessions" value={stats.totalSessions} icon="📅" color={Colors.primary} />
                <StatCard label="Avg Form" value={`${stats.avgFormScore}%`} icon="⭐" color={Colors.success} />
                <StatCard label="Total Reps" value={stats.totalReps} icon="🔄" color={Colors.info} />
            </View>

            {/* Today's Exercises */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Today's Exercises</Text>
                <TouchableOpacity onPress={() => router.push('/(patient)/exercises')}>
                    <Text style={styles.seeAll}>See All →</Text>
                </TouchableOpacity>
            </View>

            {todayExercises.length === 0 ? (
                <GlassCard style={styles.emptyCard}>
                    <Text style={styles.emptyIcon}>🎉</Text>
                    <Text style={styles.emptyText}>No exercises for today</Text>
                    <Text style={styles.emptySubtext}>Enjoy your rest day!</Text>
                </GlassCard>
            ) : (
                todayExercises.slice(0, 3).map((assignment) => {
                    const exercise = getExerciseById(assignment.exerciseId);
                    if (!exercise) return null;
                    return (
                        <TouchableOpacity
                            key={assignment.id}
                            activeOpacity={0.7}
                            onPress={() =>
                                router.push({
                                    pathname: '/(patient)/exercise/[id]',
                                    params: { id: assignment.id },
                                })
                            }
                        >
                            <GlassCard style={styles.exerciseCard}>
                                <View style={styles.exerciseRow}>
                                    <View style={[styles.exerciseIcon, { backgroundColor: exercise.color + '20' }]}>
                                        <Text style={styles.exerciseEmoji}>{exercise.icon}</Text>
                                    </View>
                                    <View style={styles.exerciseInfo}>
                                        <Text style={styles.exerciseName}>{exercise.name}</Text>
                                        <Text style={styles.exerciseMeta}>
                                            {assignment.targetReps} reps × {assignment.targetSets} sets • {assignment.frequency}
                                        </Text>
                                    </View>
                                    <Badge
                                        label={exercise.difficulty}
                                        variant={
                                            exercise.difficulty === 'Easy'
                                                ? 'success'
                                                : exercise.difficulty === 'Medium'
                                                    ? 'warning'
                                                    : 'error'
                                        }
                                        size="sm"
                                    />
                                </View>
                            </GlassCard>
                        </TouchableOpacity>
                    );
                })
            )}

            {/* Latest Feedback */}
            {latestFeedback && (
                <>
                    <Text style={styles.sectionTitle}>Latest Doctor Feedback</Text>
                    <GlassCard style={styles.feedbackCard}>
                        <View style={styles.feedbackHeader}>
                            <Text style={styles.feedbackDate}>{latestFeedback.date}</Text>
                            <View style={styles.feedbackStars}>
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <Text
                                        key={star}
                                        style={[
                                            styles.feedbackStar,
                                            star <= latestFeedback.formRating && styles.feedbackStarActive,
                                        ]}
                                    >
                                        {star <= latestFeedback.formRating ? '⭐' : '☆'}
                                    </Text>
                                ))}
                            </View>
                        </View>
                        <Text style={styles.feedbackComment}>{latestFeedback.comment}</Text>
                        {latestFeedback.nextExerciseNotes && (
                            <View style={styles.feedbackNext}>
                                <Text style={styles.feedbackNextLabel}>📋 Next Steps:</Text>
                                <Text style={styles.feedbackNextText}>
                                    {latestFeedback.nextExerciseNotes}
                                </Text>
                            </View>
                        )}
                    </GlassCard>
                </>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.bgPrimary },
    content: { padding: 20, paddingTop: 60, paddingBottom: 100 },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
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
    streakBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.warning + '20',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: BorderRadius.full,
        gap: 4,
    },
    streakIcon: { fontSize: 18 },
    streakText: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.warningLight,
    },
    quoteCard: {
        borderRadius: BorderRadius.lg,
        padding: 16,
        marginBottom: 20,
    },
    quoteText: {
        fontSize: FontSizes.md,
        color: Colors.white,
        fontWeight: FontWeights.medium,
        textAlign: 'center',
    },
    statsRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.textPrimary,
        marginBottom: 12,
    },
    seeAll: {
        fontSize: FontSizes.sm,
        color: Colors.primaryLight,
        fontWeight: FontWeights.medium,
    },
    exerciseCard: { marginBottom: 10 },
    exerciseRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    exerciseIcon: {
        width: 48,
        height: 48,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    exerciseEmoji: { fontSize: 24 },
    exerciseInfo: { flex: 1 },
    exerciseName: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
        color: Colors.textPrimary,
        marginBottom: 2,
    },
    exerciseMeta: {
        fontSize: FontSizes.xs,
        color: Colors.textTertiary,
    },
    emptyCard: {
        alignItems: 'center',
        paddingVertical: 28,
        marginBottom: 20,
    },
    emptyIcon: { fontSize: 36, marginBottom: 10 },
    emptyText: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
        color: Colors.textPrimary,
    },
    emptySubtext: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
        marginTop: 4,
    },
    feedbackCard: { marginBottom: 16 },
    feedbackHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    feedbackDate: {
        fontSize: FontSizes.sm,
        color: Colors.textTertiary,
    },
    feedbackStars: { flexDirection: 'row', gap: 2 },
    feedbackStar: { fontSize: 14, opacity: 0.3 },
    feedbackStarActive: { opacity: 1 },
    feedbackComment: {
        fontSize: FontSizes.md,
        color: Colors.textSecondary,
        lineHeight: 22,
        marginBottom: 12,
    },
    feedbackNext: {
        backgroundColor: Colors.primary + '15',
        borderRadius: BorderRadius.md,
        padding: 12,
    },
    feedbackNextLabel: {
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.semibold,
        color: Colors.primaryLight,
        marginBottom: 4,
    },
    feedbackNextText: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
    },
});
