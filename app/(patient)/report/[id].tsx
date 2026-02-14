import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import Badge from '../../../components/ui/Badge';
import GlassCard from '../../../components/ui/GlassCard';
import ProgressRing from '../../../components/ui/ProgressRing';
import { getExerciseById } from '../../../constants/exercises';
import { BorderRadius, Colors, FontSizes, FontWeights } from '../../../constants/theme';
import { ExerciseSession, Feedback } from '../../../data/mockData';
import { getFeedbackBySession, getSessionById } from '../../../data/storage';

const screenWidth = Dimensions.get('window').width - 72;

export default function SessionReport() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const [session, setSession] = useState<ExerciseSession | null>(null);
    const [feedback, setFeedback] = useState<Feedback | null>(null);

    useEffect(() => {
        async function load() {
            if (!id) return;
            const s = await getSessionById(id);
            setSession(s);
            if (s) {
                const fb = await getFeedbackBySession(s.id);
                setFeedback(fb);
            }
        }
        load();
    }, [id]);

    if (!session) return null;

    const exercise = getExerciseById(session.exerciseId);
    const repScores = session.repDetails.map((r) => Math.round(r.formScore));
    const repDurations = session.repDetails.map((r) => Math.round(r.duration * 10) / 10);

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
        >
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>

            <Text style={styles.title}>Session Report</Text>

            {/* Summary Card */}
            <GlassCard style={styles.summaryCard}>
                <View style={styles.summaryHeader}>
                    <View>
                        <Text style={styles.exerciseName}>
                            {exercise?.icon} {exercise?.name}
                        </Text>
                        <Text style={styles.date}>{session.date}</Text>
                        <Badge
                            label={session.reviewed ? 'Reviewed' : 'Pending Review'}
                            variant={session.reviewed ? 'success' : 'neutral'}
                            size="sm"
                        />
                    </View>
                    <ProgressRing
                        progress={session.formScore}
                        size={80}
                        strokeWidth={7}
                        color={session.formScore >= 80 ? Colors.success : session.formScore >= 60 ? Colors.warning : Colors.error}
                        label="Form"
                    />
                </View>

                <View style={styles.metricsGrid}>
                    <View style={styles.metricItem}>
                        <Text style={styles.metricIcon}>🔄</Text>
                        <Text style={styles.metricValue}>
                            {session.repsCompleted}/{session.targetReps}
                        </Text>
                        <Text style={styles.metricLabel}>Reps</Text>
                    </View>
                    <View style={styles.metricItem}>
                        <Text style={styles.metricIcon}>📦</Text>
                        <Text style={styles.metricValue}>
                            {session.setsCompleted}/{session.targetSets}
                        </Text>
                        <Text style={styles.metricLabel}>Sets</Text>
                    </View>
                    <View style={styles.metricItem}>
                        <Text style={styles.metricIcon}>⏱</Text>
                        <Text style={styles.metricValue}>
                            {Math.floor(session.duration / 60)}m {session.duration % 60}s
                        </Text>
                        <Text style={styles.metricLabel}>Duration</Text>
                    </View>
                    <View style={styles.metricItem}>
                        <Text style={styles.metricIcon}>📊</Text>
                        <Text style={styles.metricValue}>
                            {session.repsCompleted > 0
                                ? `${(session.duration / session.repsCompleted).toFixed(1)}s`
                                : 'N/A'}
                        </Text>
                        <Text style={styles.metricLabel}>Avg/Rep</Text>
                    </View>
                </View>
            </GlassCard>

            {/* Form Score Chart */}
            {repScores.length > 1 && (
                <>
                    <Text style={styles.sectionTitle}>Form Score per Rep</Text>
                    <GlassCard style={styles.chartCard}>
                        <LineChart
                            data={{
                                labels: repScores.map((_, i) => (i % 2 === 0 ? `${i + 1}` : '')),
                                datasets: [{ data: repScores.length > 0 ? repScores : [0] }],
                            }}
                            width={screenWidth}
                            height={180}
                            chartConfig={{
                                backgroundColor: 'transparent',
                                backgroundGradientFrom: Colors.bgGlass,
                                backgroundGradientTo: Colors.bgGlass,
                                decimalPlaces: 0,
                                color: (opacity = 1) => `rgba(13, 148, 136, ${opacity})`,
                                labelColor: () => Colors.textTertiary,
                                propsForDots: {
                                    r: '4',
                                    strokeWidth: '2',
                                    stroke: Colors.primary,
                                },
                                propsForBackgroundLines: {
                                    stroke: Colors.border,
                                },
                            }}
                            bezier
                            style={styles.chart}
                        />
                    </GlassCard>
                </>
            )}

            {/* Rep-by-Rep Breakdown */}
            <Text style={styles.sectionTitle}>Rep-by-Rep Breakdown</Text>
            {session.repDetails.slice(0, 15).map((rep, idx) => (
                <GlassCard key={idx} style={styles.repCard}>
                    <View style={styles.repRow}>
                        <View style={styles.repNumber}>
                            <Text style={styles.repNumText}>{rep.repNumber}</Text>
                        </View>
                        <View style={styles.repInfo}>
                            <View style={styles.repStat}>
                                <Text style={styles.repStatLabel}>Form</Text>
                                <Text
                                    style={[
                                        styles.repStatValue,
                                        {
                                            color:
                                                rep.formScore >= 80
                                                    ? Colors.success
                                                    : rep.formScore >= 60
                                                        ? Colors.warning
                                                        : Colors.error,
                                        },
                                    ]}
                                >
                                    {Math.round(rep.formScore)}%
                                </Text>
                            </View>
                            <View style={styles.repStat}>
                                <Text style={styles.repStatLabel}>Time</Text>
                                <Text style={styles.repStatValue}>
                                    {rep.duration.toFixed(1)}s
                                </Text>
                            </View>
                            <View style={styles.repStat}>
                                <Text style={styles.repStatLabel}>Range</Text>
                                <Text style={styles.repStatValue}>
                                    {Math.round(rep.minAngle)}° - {Math.round(rep.maxAngle)}°
                                </Text>
                            </View>
                        </View>
                    </View>
                </GlassCard>
            ))}

            {/* Doctor Feedback */}
            {feedback && (
                <>
                    <Text style={styles.sectionTitle}>Doctor's Feedback</Text>
                    <GlassCard style={styles.feedbackCard}>
                        <View style={styles.feedbackStars}>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <Text
                                    key={star}
                                    style={[
                                        styles.star,
                                        star <= feedback.formRating && styles.starActive,
                                    ]}
                                >
                                    {star <= feedback.formRating ? '⭐' : '☆'}
                                </Text>
                            ))}
                        </View>
                        <Text style={styles.feedbackComment}>{feedback.comment}</Text>
                        {feedback.nextExerciseNotes && (
                            <View style={styles.nextNotes}>
                                <Text style={styles.nextNotesLabel}>📋 Next Steps</Text>
                                <Text style={styles.nextNotesText}>
                                    {feedback.nextExerciseNotes}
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
    backButton: { marginBottom: 16 },
    backText: {
        color: Colors.primaryLight,
        fontSize: FontSizes.md,
        fontWeight: FontWeights.medium,
    },
    title: {
        fontSize: FontSizes['2xl'],
        fontWeight: FontWeights.bold,
        color: Colors.textPrimary,
        marginBottom: 20,
    },
    summaryCard: { marginBottom: 20 },
    summaryHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 20,
    },
    exerciseName: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.textPrimary,
        marginBottom: 4,
    },
    date: {
        fontSize: FontSizes.sm,
        color: Colors.textTertiary,
        marginBottom: 8,
    },
    metricsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 0,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        paddingTop: 16,
    },
    metricItem: {
        width: '25%',
        alignItems: 'center',
    },
    metricIcon: { fontSize: 18, marginBottom: 4 },
    metricValue: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.bold,
        color: Colors.textPrimary,
        marginBottom: 2,
    },
    metricLabel: {
        fontSize: FontSizes.xs,
        color: Colors.textTertiary,
    },
    sectionTitle: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.textPrimary,
        marginBottom: 12,
        marginTop: 8,
    },
    chartCard: { marginBottom: 20, paddingHorizontal: 4 },
    chart: { borderRadius: BorderRadius.md, alignSelf: 'center' },
    repCard: { marginBottom: 6, padding: 12 },
    repRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    repNumber: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: Colors.primary + '20',
        alignItems: 'center',
        justifyContent: 'center',
    },
    repNumText: {
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.bold,
        color: Colors.primaryLight,
    },
    repInfo: { flex: 1, flexDirection: 'row', justifyContent: 'space-between' },
    repStat: { alignItems: 'center' },
    repStatLabel: { fontSize: FontSizes.xs, color: Colors.textTertiary, marginBottom: 2 },
    repStatValue: {
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.semibold,
        color: Colors.textPrimary,
    },
    feedbackCard: { marginBottom: 20 },
    feedbackStars: {
        flexDirection: 'row',
        gap: 4,
        marginBottom: 12,
    },
    star: { fontSize: 20, opacity: 0.3 },
    starActive: { opacity: 1 },
    feedbackComment: {
        fontSize: FontSizes.md,
        color: Colors.textSecondary,
        lineHeight: 22,
        marginBottom: 12,
    },
    nextNotes: {
        backgroundColor: Colors.primary + '15',
        borderRadius: BorderRadius.md,
        padding: 12,
    },
    nextNotesLabel: {
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.semibold,
        color: Colors.primaryLight,
        marginBottom: 4,
    },
    nextNotesText: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
    },
});
