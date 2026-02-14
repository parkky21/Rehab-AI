import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    Dimensions,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import Badge from '../../components/ui/Badge';
import GlassCard from '../../components/ui/GlassCard';
import ProgressRing from '../../components/ui/ProgressRing';
import { getExerciseById } from '../../constants/exercises';
import { BorderRadius, Colors, FontSizes, FontWeights } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { ExerciseSession, Feedback } from '../../data/mockData';
import {
    getFeedbackByPatient,
    getPatientStats,
    getSessionsByPatient,
} from '../../data/storage';

const chartWidth = Dimensions.get('window').width - 72;

export default function ProgressScreen() {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalSessions: 0,
        avgFormScore: 0,
        totalReps: 0,
        streak: 0,
        activeAssignments: 0,
        feedbackCount: 0,
    });
    const [sessions, setSessions] = useState<ExerciseSession[]>([]);
    const [feedback, setFeedback] = useState<Feedback[]>([]);
    const [refreshing, setRefreshing] = useState(false);

    const loadData = useCallback(async () => {
        if (!user) return;
        const s = await getPatientStats(user.id);
        setStats(s);
        const sess = await getSessionsByPatient(user.id);
        setSessions(sess.sort((a, b) => a.date.localeCompare(b.date)));
        const fb = await getFeedbackByPatient(user.id);
        setFeedback(fb.sort((a, b) => b.date.localeCompare(a.date)));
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

    // Form score trend data
    const formScores = sessions.map((s) => s.formScore);
    const sessionDates = sessions.map((s) => {
        const parts = s.date.split('-');
        return `${parts[1]}/${parts[2]}`;
    });

    // Exercise breakdown
    const exerciseBreakdown = sessions.reduce((acc, s) => {
        if (!acc[s.exerciseId]) {
            acc[s.exerciseId] = { count: 0, totalReps: 0, avgForm: 0, formSum: 0 };
        }
        acc[s.exerciseId].count++;
        acc[s.exerciseId].totalReps += s.repsCompleted;
        acc[s.exerciseId].formSum += s.formScore;
        acc[s.exerciseId].avgForm = Math.round(acc[s.exerciseId].formSum / acc[s.exerciseId].count);
        return acc;
    }, {} as Record<string, { count: number; totalReps: number; avgForm: number; formSum: number }>);

    const chartConfig = {
        backgroundColor: 'transparent',
        backgroundGradientFrom: Colors.bgGlass,
        backgroundGradientTo: Colors.bgGlass,
        decimalPlaces: 0,
        color: (opacity = 1) => `rgba(13, 148, 136, ${opacity})`,
        labelColor: () => Colors.textTertiary,
        propsForBackgroundLines: {
            stroke: Colors.border,
        },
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
            <Text style={styles.title}>My Progress</Text>
            <Text style={styles.subtitle}>Track your rehabilitation journey</Text>

            {/* Overview Stats */}
            <View style={styles.overviewRow}>
                <View style={styles.overviewLeft}>
                    <ProgressRing
                        progress={stats.avgFormScore}
                        size={100}
                        strokeWidth={10}
                        color={
                            stats.avgFormScore >= 80
                                ? Colors.success
                                : stats.avgFormScore >= 60
                                    ? Colors.warning
                                    : Colors.error
                        }
                        label="Avg Form"
                    />
                </View>
                <View style={styles.overviewRight}>
                    <View style={styles.miniStat}>
                        <Text style={styles.miniStatValue}>🔥 {stats.streak}</Text>
                        <Text style={styles.miniStatLabel}>Day Streak</Text>
                    </View>
                    <View style={styles.miniStat}>
                        <Text style={styles.miniStatValue}>📅 {stats.totalSessions}</Text>
                        <Text style={styles.miniStatLabel}>Total Sessions</Text>
                    </View>
                    <View style={styles.miniStat}>
                        <Text style={styles.miniStatValue}>🔄 {stats.totalReps}</Text>
                        <Text style={styles.miniStatLabel}>Total Reps</Text>
                    </View>
                </View>
            </View>

            {/* Form Score Trend */}
            {formScores.length > 1 && (
                <>
                    <Text style={styles.sectionTitle}>Form Score Trend</Text>
                    <GlassCard style={styles.chartCard}>
                        <LineChart
                            data={{
                                labels: sessionDates.map((d, i) => (i % 2 === 0 ? d : '')),
                                datasets: [{ data: formScores.length > 0 ? formScores : [0] }],
                            }}
                            width={chartWidth}
                            height={200}
                            chartConfig={chartConfig}
                            bezier
                            style={styles.chart}
                            withDots
                            withInnerLines={false}
                        />
                    </GlassCard>
                </>
            )}

            {/* Exercise Breakdown */}
            <Text style={styles.sectionTitle}>Exercise Breakdown</Text>
            {Object.entries(exerciseBreakdown).map(([exId, data]) => {
                const exercise = getExerciseById(exId);
                if (!exercise) return null;
                return (
                    <GlassCard key={exId} style={styles.breakdownCard}>
                        <View style={styles.breakdownHeader}>
                            <Text style={styles.breakdownName}>
                                {exercise.icon} {exercise.name}
                            </Text>
                            <Badge
                                label={`${data.avgForm}% avg`}
                                variant={data.avgForm >= 80 ? 'success' : data.avgForm >= 60 ? 'warning' : 'error'}
                                size="sm"
                            />
                        </View>
                        <View style={styles.breakdownStats}>
                            <View style={styles.breakdownStat}>
                                <Text style={styles.bsValue}>{data.count}</Text>
                                <Text style={styles.bsLabel}>Sessions</Text>
                            </View>
                            <View style={styles.breakdownStat}>
                                <Text style={styles.bsValue}>{data.totalReps}</Text>
                                <Text style={styles.bsLabel}>Total Reps</Text>
                            </View>
                            <View style={styles.breakdownStat}>
                                <Text style={styles.bsValue}>{data.avgForm}%</Text>
                                <Text style={styles.bsLabel}>Avg Form</Text>
                            </View>
                        </View>
                    </GlassCard>
                );
            })}

            {/* Feedback History */}
            {feedback.length > 0 && (
                <>
                    <Text style={styles.sectionTitle}>Doctor Feedback History</Text>
                    {feedback.slice(0, 5).map((fb) => (
                        <GlassCard key={fb.id} style={styles.feedbackCard}>
                            <View style={styles.feedbackHeader}>
                                <Text style={styles.feedbackDate}>{fb.date}</Text>
                                <View style={styles.feedbackStars}>
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <Text
                                            key={star}
                                            style={star <= fb.formRating ? styles.starActive : styles.star}
                                        >
                                            {star <= fb.formRating ? '⭐' : '☆'}
                                        </Text>
                                    ))}
                                </View>
                            </View>
                            <Text style={styles.feedbackComment}>{fb.comment}</Text>
                        </GlassCard>
                    ))}
                </>
            )}

            {sessions.length === 0 && (
                <GlassCard style={styles.emptyCard}>
                    <Text style={styles.emptyIcon}>📊</Text>
                    <Text style={styles.emptyText}>No data yet</Text>
                    <Text style={styles.emptySubtext}>
                        Complete some exercise sessions to see your progress
                    </Text>
                </GlassCard>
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
        marginBottom: 24,
    },
    overviewRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 28,
        gap: 20,
    },
    overviewLeft: {
        alignItems: 'center',
    },
    overviewRight: {
        flex: 1,
        gap: 12,
    },
    miniStat: {
        backgroundColor: Colors.bgGlass,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.border,
        paddingHorizontal: 14,
        paddingVertical: 10,
    },
    miniStatValue: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.bold,
        color: Colors.textPrimary,
    },
    miniStatLabel: {
        fontSize: FontSizes.xs,
        color: Colors.textTertiary,
        marginTop: 2,
    },
    sectionTitle: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.textPrimary,
        marginBottom: 12,
        marginTop: 4,
    },
    chartCard: { marginBottom: 24, paddingHorizontal: 4 },
    chart: { borderRadius: BorderRadius.md, alignSelf: 'center' },
    breakdownCard: { marginBottom: 10 },
    breakdownHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    breakdownName: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
        color: Colors.textPrimary,
    },
    breakdownStats: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },
    breakdownStat: { alignItems: 'center' },
    bsValue: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.textPrimary,
    },
    bsLabel: {
        fontSize: FontSizes.xs,
        color: Colors.textTertiary,
        marginTop: 2,
    },
    feedbackCard: { marginBottom: 10 },
    feedbackHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    feedbackDate: { fontSize: FontSizes.sm, color: Colors.textTertiary },
    feedbackStars: { flexDirection: 'row', gap: 2 },
    star: { fontSize: 12, opacity: 0.3 },
    starActive: { fontSize: 12, opacity: 1 },
    feedbackComment: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
        lineHeight: 20,
    },
    emptyCard: {
        alignItems: 'center',
        paddingVertical: 40,
    },
    emptyIcon: { fontSize: 48, marginBottom: 16 },
    emptyText: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.semibold,
        color: Colors.textPrimary,
        marginBottom: 4,
    },
    emptySubtext: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
        textAlign: 'center',
    },
});
