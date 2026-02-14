import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Badge from '../../../components/ui/Badge';
import GlassCard from '../../../components/ui/GlassCard';
import GradientButton from '../../../components/ui/GradientButton';
import { getExerciseById } from '../../../constants/exercises';
import { BorderRadius, Colors, FontSizes, FontWeights } from '../../../constants/theme';
import { ExerciseAssignment, ExerciseSession } from '../../../data/mockData';
import {
    getSessionsByAssignment
} from '../../../data/storage';

export default function ExerciseDetail() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const [assignment, setAssignment] = useState<ExerciseAssignment | null>(null);
    const [pastSessions, setPastSessions] = useState<ExerciseSession[]>([]);

    useEffect(() => {
        async function load() {
            if (!id) return;
            // id is the assignment ID
            const { default: AsyncStorage } = await import(
                '@react-native-async-storage/async-storage'
            );
            const data = await AsyncStorage.getItem('rehab_assignments');
            if (data) {
                const all: ExerciseAssignment[] = JSON.parse(data);
                const found = all.find((a) => a.id === id);
                setAssignment(found || null);
                if (found) {
                    const sessions = await getSessionsByAssignment(found.id);
                    setPastSessions(sessions.sort((a, b) => b.date.localeCompare(a.date)));
                }
            }
        }
        load();
    }, [id]);

    if (!assignment) return null;

    const exercise = getExerciseById(assignment.exerciseId);
    if (!exercise) return null;

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
        >
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>

            {/* Exercise Header */}
            <LinearGradient
                colors={[exercise.color + '40', exercise.color + '10']}
                style={styles.headerCard}
            >
                <Text style={styles.exerciseIcon}>{exercise.icon}</Text>
                <Text style={styles.exerciseName}>{exercise.name}</Text>
                <Badge
                    label={exercise.difficulty}
                    variant={
                        exercise.difficulty === 'Easy'
                            ? 'success'
                            : exercise.difficulty === 'Medium'
                                ? 'warning'
                                : 'error'
                    }
                />
                <Text style={styles.exerciseDesc}>{exercise.description}</Text>
                <View style={styles.targetRow}>
                    <View style={styles.targetItem}>
                        <Text style={styles.targetValue}>{assignment.targetReps}</Text>
                        <Text style={styles.targetLabel}>Reps</Text>
                    </View>
                    <View style={styles.targetDivider} />
                    <View style={styles.targetItem}>
                        <Text style={styles.targetValue}>{assignment.targetSets}</Text>
                        <Text style={styles.targetLabel}>Sets</Text>
                    </View>
                    <View style={styles.targetDivider} />
                    <View style={styles.targetItem}>
                        <Text style={styles.targetValue}>{assignment.frequency}</Text>
                        <Text style={styles.targetLabel}>Frequency</Text>
                    </View>
                </View>
            </LinearGradient>

            {/* Target Muscles */}
            <Text style={styles.sectionTitle}>Target Muscles</Text>
            <View style={styles.musclesRow}>
                {exercise.targetMuscles.map((muscle) => (
                    <Badge key={muscle} label={muscle} variant="primary" size="sm" />
                ))}
            </View>

            {/* Instructions */}
            <Text style={styles.sectionTitle}>Instructions</Text>
            <GlassCard>
                {exercise.instructions.map((instruction, idx) => (
                    <View key={idx} style={styles.instructionRow}>
                        <View style={styles.instructionNumber}>
                            <Text style={styles.instructionNumText}>{idx + 1}</Text>
                        </View>
                        <Text style={styles.instructionText}>{instruction}</Text>
                    </View>
                ))}
            </GlassCard>

            {/* Doctor Notes */}
            {assignment.notes && (
                <>
                    <Text style={styles.sectionTitle}>Doctor's Notes</Text>
                    <GlassCard>
                        <Text style={styles.notesText}>📝 {assignment.notes}</Text>
                    </GlassCard>
                </>
            )}

            {/* Start Button */}
            <GradientButton
                title="🎬 Start Exercise Session"
                onPress={() =>
                    router.push({
                        pathname: '/(patient)/session',
                        params: {
                            assignmentId: assignment.id,
                            exerciseId: assignment.exerciseId,
                            targetReps: assignment.targetReps.toString(),
                            targetSets: assignment.targetSets.toString(),
                        },
                    })
                }
                style={styles.startButton}
                size="lg"
            />

            {/* Past Sessions */}
            {pastSessions.length > 0 && (
                <>
                    <Text style={styles.sectionTitle}>Past Sessions</Text>
                    {pastSessions.slice(0, 5).map((session) => (
                        <TouchableOpacity
                            key={session.id}
                            activeOpacity={0.7}
                            onPress={() =>
                                router.push({
                                    pathname: '/(patient)/report/[id]',
                                    params: { id: session.id },
                                })
                            }
                        >
                            <GlassCard style={styles.sessionCard}>
                                <View style={styles.sessionRow}>
                                    <View>
                                        <Text style={styles.sessionDate}>{session.date}</Text>
                                        <Text style={styles.sessionMeta}>
                                            {session.repsCompleted}/{session.targetReps} reps • {session.formScore}% form
                                        </Text>
                                    </View>
                                    <Badge
                                        label={session.reviewed ? 'Reviewed' : 'Pending'}
                                        variant={session.reviewed ? 'success' : 'neutral'}
                                        size="sm"
                                    />
                                </View>
                            </GlassCard>
                        </TouchableOpacity>
                    ))}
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
    headerCard: {
        borderRadius: BorderRadius.xl,
        padding: 24,
        alignItems: 'center',
        marginBottom: 24,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    exerciseIcon: { fontSize: 56, marginBottom: 12 },
    exerciseName: {
        fontSize: FontSizes['2xl'],
        fontWeight: FontWeights.bold,
        color: Colors.textPrimary,
        marginBottom: 8,
    },
    exerciseDesc: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 20,
        marginTop: 12,
        marginBottom: 16,
    },
    targetRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
        width: '100%',
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },
    targetItem: { alignItems: 'center' },
    targetValue: {
        fontSize: FontSizes.xl,
        fontWeight: FontWeights.bold,
        color: Colors.textPrimary,
    },
    targetLabel: {
        fontSize: FontSizes.xs,
        color: Colors.textTertiary,
        marginTop: 2,
    },
    targetDivider: {
        width: 1,
        height: 36,
        backgroundColor: Colors.border,
    },
    sectionTitle: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.textPrimary,
        marginBottom: 10,
        marginTop: 8,
    },
    musclesRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 20,
    },
    instructionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 12,
    },
    instructionNumber: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: Colors.primary + '25',
        alignItems: 'center',
        justifyContent: 'center',
    },
    instructionNumText: {
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.bold,
        color: Colors.primaryLight,
    },
    instructionText: {
        flex: 1,
        fontSize: FontSizes.md,
        color: Colors.textSecondary,
        lineHeight: 20,
    },
    notesText: {
        fontSize: FontSizes.md,
        color: Colors.textSecondary,
        lineHeight: 22,
    },
    startButton: { marginTop: 24, marginBottom: 24 },
    sessionCard: { marginBottom: 8 },
    sessionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    sessionDate: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
        color: Colors.textPrimary,
    },
    sessionMeta: {
        fontSize: FontSizes.sm,
        color: Colors.textTertiary,
        marginTop: 2,
    },
});
