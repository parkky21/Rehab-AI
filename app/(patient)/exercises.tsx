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
import { getExerciseById } from '../../constants/exercises';
import { BorderRadius, Colors, FontSizes, FontWeights } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { ExerciseAssignment, ExerciseSession } from '../../data/mockData';
import {
    getAssignmentsByPatient,
    getSessionsByPatient,
} from '../../data/storage';

export default function ExercisesScreen() {
    const { user } = useAuth();
    const router = useRouter();
    const [assignments, setAssignments] = useState<ExerciseAssignment[]>([]);
    const [sessions, setSessions] = useState<ExerciseSession[]>([]);
    const [refreshing, setRefreshing] = useState(false);

    const loadData = useCallback(async () => {
        if (!user) return;
        const a = await getAssignmentsByPatient(user.id);
        setAssignments(a);
        const s = await getSessionsByPatient(user.id);
        setSessions(s);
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

    const activeAssignments = assignments.filter((a) => a.status === 'active');
    const completedAssignments = assignments.filter((a) => a.status === 'completed');

    const getSessionCount = (assignmentId: string) =>
        sessions.filter((s) => s.assignmentId === assignmentId).length;

    const getLastSession = (assignmentId: string) => {
        const asgnSessions = sessions.filter((s) => s.assignmentId === assignmentId);
        if (asgnSessions.length === 0) return null;
        return asgnSessions.sort((a, b) => b.date.localeCompare(a.date))[0];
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
            <Text style={styles.title}>My Exercises</Text>
            <Text style={styles.subtitle}>
                {activeAssignments.length} active exercise{activeAssignments.length !== 1 ? 's' : ''}
            </Text>

            {/* Active */}
            <Text style={styles.sectionTitle}>Active Assignments</Text>
            {activeAssignments.length === 0 ? (
                <GlassCard style={styles.emptyCard}>
                    <Text style={styles.emptyText}>No active exercises assigned</Text>
                    <Text style={styles.emptySubtext}>
                        Your doctor will assign exercises for you
                    </Text>
                </GlassCard>
            ) : (
                activeAssignments.map((assignment) => {
                    const exercise = getExerciseById(assignment.exerciseId);
                    if (!exercise) return null;
                    const lastSession = getLastSession(assignment.id);
                    const sessionCount = getSessionCount(assignment.id);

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
                                <View style={styles.exerciseHeader}>
                                    <View style={[styles.iconContainer, { backgroundColor: exercise.color + '20' }]}>
                                        <Text style={styles.exerciseIcon}>{exercise.icon}</Text>
                                    </View>
                                    <View style={styles.exerciseInfo}>
                                        <Text style={styles.exerciseName}>{exercise.name}</Text>
                                        <Text style={styles.exerciseTarget}>
                                            {assignment.targetReps} reps × {assignment.targetSets} sets
                                        </Text>
                                    </View>
                                    <Badge
                                        label={assignment.frequency}
                                        variant="info"
                                        size="sm"
                                    />
                                </View>

                                {assignment.notes && (
                                    <Text style={styles.notes}>📝 {assignment.notes}</Text>
                                )}

                                <View style={styles.exerciseFooter}>
                                    <Text style={styles.sessionCount}>
                                        {sessionCount} session{sessionCount !== 1 ? 's' : ''} completed
                                    </Text>
                                    {lastSession && (
                                        <Text style={styles.lastSession}>
                                            Last: {lastSession.date} • {lastSession.formScore}%
                                        </Text>
                                    )}
                                </View>

                                <View style={styles.startButton}>
                                    <Text style={styles.startText}>Start Exercise →</Text>
                                </View>
                            </GlassCard>
                        </TouchableOpacity>
                    );
                })
            )}

            {/* Completed */}
            {completedAssignments.length > 0 && (
                <>
                    <Text style={styles.sectionTitle}>Completed</Text>
                    {completedAssignments.map((assignment) => {
                        const exercise = getExerciseById(assignment.exerciseId);
                        return (
                            <GlassCard key={assignment.id} style={[styles.exerciseCard, styles.completedCard]}>
                                <View style={styles.exerciseHeader}>
                                    <Text style={styles.exerciseIcon}>{exercise?.icon}</Text>
                                    <Text style={[styles.exerciseName, styles.completedText]}>
                                        {exercise?.name}
                                    </Text>
                                    <Badge label="Done" variant="success" size="sm" />
                                </View>
                            </GlassCard>
                        );
                    })}
                </>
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
    sectionTitle: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.textPrimary,
        marginBottom: 12,
        marginTop: 8,
    },
    exerciseCard: { marginBottom: 12 },
    exerciseHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 8,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    exerciseIcon: { fontSize: 24 },
    exerciseInfo: { flex: 1 },
    exerciseName: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
        color: Colors.textPrimary,
    },
    exerciseTarget: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    notes: {
        fontSize: FontSizes.sm,
        color: Colors.textTertiary,
        fontStyle: 'italic',
        marginBottom: 10,
        paddingLeft: 4,
    },
    exerciseFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },
    sessionCount: { fontSize: FontSizes.xs, color: Colors.textTertiary },
    lastSession: { fontSize: FontSizes.xs, color: Colors.textTertiary },
    startButton: {
        backgroundColor: Colors.primary + '20',
        borderRadius: BorderRadius.md,
        paddingVertical: 10,
        alignItems: 'center',
    },
    startText: {
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.semibold,
        color: Colors.primaryLight,
    },
    emptyCard: {
        alignItems: 'center',
        paddingVertical: 28,
    },
    emptyText: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
        color: Colors.textPrimary,
        marginBottom: 4,
    },
    emptySubtext: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
    },
    completedCard: { opacity: 0.6 },
    completedText: { textDecorationLine: 'line-through' },
});
