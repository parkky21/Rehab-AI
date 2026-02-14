import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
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
import StatCard from '../../../components/ui/StatCard';
import { getExerciseById } from '../../../constants/exercises';
import { Colors, FontSizes, FontWeights } from '../../../constants/theme';
import { ExerciseAssignment, ExerciseSession, Feedback, User } from '../../../data/mockData';
import {
    getAssignmentsByPatient,
    getFeedbackByPatient,
    getSessionsByPatient,
    getUserById,
} from '../../../data/storage';

export default function PatientDetail() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const [patient, setPatient] = useState<User | null>(null);
    const [assignments, setAssignments] = useState<ExerciseAssignment[]>([]);
    const [sessions, setSessions] = useState<ExerciseSession[]>([]);
    const [feedback, setFeedback] = useState<Feedback[]>([]);

    useFocusEffect(
        useCallback(() => {
            async function load() {
                if (!id) return;
                const p = await getUserById(id);
                setPatient(p);
                const a = await getAssignmentsByPatient(id);
                setAssignments(a);
                const s = await getSessionsByPatient(id);
                setSessions(s.sort((a, b) => b.date.localeCompare(a.date)));
                const f = await getFeedbackByPatient(id);
                setFeedback(f);
            }
            load();
        }, [id])
    );

    if (!patient) return null;

    const avgForm =
        sessions.length > 0
            ? Math.round(sessions.reduce((sum, s) => sum + s.formScore, 0) / sessions.length)
            : 0;
    const totalReps = sessions.reduce((sum, s) => sum + s.repsCompleted, 0);
    const compliance =
        sessions.length > 0
            ? Math.round(
                (sessions.reduce((sum, s) => sum + s.repsCompleted, 0) /
                    sessions.reduce((sum, s) => sum + s.targetReps, 0)) *
                100
            )
            : 0;

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
        >
            {/* Back Button */}
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>

            {/* Patient Header */}
            <GlassCard style={styles.headerCard}>
                <View style={styles.headerRow}>
                    <View style={styles.patientAvatar}>
                        <Text style={styles.avatarText}>{patient.name.charAt(0)}</Text>
                    </View>
                    <View style={styles.headerInfo}>
                        <Text style={styles.patientName}>{patient.name}</Text>
                        <Badge
                            label={patient.condition || 'General'}
                            variant="primary"
                            size="sm"
                        />
                        <Text style={styles.joinDate}>
                            Patient since {patient.joinedDate}
                        </Text>
                    </View>
                </View>
            </GlassCard>

            {/* Stats */}
            <View style={styles.statsRow}>
                <StatCard label="Form Score" value={`${avgForm}%`} icon="⭐" color={Colors.success} />
                <StatCard label="Total Reps" value={totalReps} icon="🔄" color={Colors.info} />
                <StatCard label="Compliance" value={`${compliance}%`} icon="📊" color={Colors.primary} />
            </View>

            {/* Actions */}
            <View style={styles.actionsRow}>
                <GradientButton
                    title="Assign Exercise"
                    onPress={() =>
                        router.push({
                            pathname: '/(doctor)/assign-exercise',
                            params: { patientId: patient.id },
                        })
                    }
                    style={{ flex: 1 }}
                    size="md"
                />
            </View>

            {/* Active Assignments */}
            <Text style={styles.sectionTitle}>Active Assignments</Text>
            {assignments.filter((a) => a.status === 'active').length === 0 ? (
                <Text style={styles.emptyText}>No active assignments</Text>
            ) : (
                assignments
                    .filter((a) => a.status === 'active')
                    .map((asgn) => {
                        const exercise = getExerciseById(asgn.exerciseId);
                        return (
                            <GlassCard key={asgn.id} style={styles.assignmentCard}>
                                <View style={styles.assignmentHeader}>
                                    <Text style={styles.assignmentName}>
                                        {exercise?.icon} {exercise?.name}
                                    </Text>
                                    <Badge label={asgn.frequency} variant="info" size="sm" />
                                </View>
                                <Text style={styles.assignmentTarget}>
                                    {asgn.targetReps} reps × {asgn.targetSets} sets
                                </Text>
                                {asgn.notes && (
                                    <Text style={styles.assignmentNotes}>📝 {asgn.notes}</Text>
                                )}
                            </GlassCard>
                        );
                    })
            )}

            {/* Session History */}
            <Text style={styles.sectionTitle}>Session History</Text>
            {sessions.length === 0 ? (
                <Text style={styles.emptyText}>No sessions yet</Text>
            ) : (
                sessions.slice(0, 10).map((session) => {
                    const exercise = getExerciseById(session.exerciseId);
                    return (
                        <TouchableOpacity
                            key={session.id}
                            activeOpacity={0.7}
                            onPress={() =>
                                router.push({
                                    pathname: '/(doctor)/feedback',
                                    params: { sessionId: session.id, patientId: patient.id },
                                })
                            }
                        >
                            <GlassCard style={styles.sessionCard}>
                                <View style={styles.sessionHeader}>
                                    <View>
                                        <Text style={styles.sessionExercise}>
                                            {exercise?.icon} {exercise?.name}
                                        </Text>
                                        <Text style={styles.sessionDate}>{session.date}</Text>
                                    </View>
                                    <View style={styles.sessionRight}>
                                        <Badge
                                            label={session.reviewed ? 'Reviewed' : 'Pending'}
                                            variant={session.reviewed ? 'success' : 'warning'}
                                            size="sm"
                                        />
                                        <Text style={styles.sessionScore}>
                                            {session.formScore}%
                                        </Text>
                                    </View>
                                </View>
                                <View style={styles.sessionMeta}>
                                    <Text style={styles.sessionStat}>
                                        {session.repsCompleted}/{session.targetReps} reps
                                    </Text>
                                    <Text style={styles.sessionStat}>
                                        {session.setsCompleted}/{session.targetSets} sets
                                    </Text>
                                    <Text style={styles.sessionStat}>
                                        {Math.round(session.duration / 60)}m {session.duration % 60}s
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
    container: { flex: 1, backgroundColor: Colors.bgPrimary },
    content: { padding: 20, paddingTop: 60, paddingBottom: 100 },
    backButton: { marginBottom: 16 },
    backText: {
        color: Colors.primaryLight,
        fontSize: FontSizes.md,
        fontWeight: FontWeights.medium,
    },
    headerCard: { marginBottom: 16 },
    headerRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    patientAvatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: Colors.primary + '25',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: Colors.primary,
    },
    avatarText: {
        fontSize: FontSizes['2xl'],
        fontWeight: FontWeights.bold,
        color: Colors.primaryLight,
    },
    headerInfo: { flex: 1, gap: 4 },
    patientName: {
        fontSize: FontSizes.xl,
        fontWeight: FontWeights.bold,
        color: Colors.textPrimary,
    },
    joinDate: {
        fontSize: FontSizes.xs,
        color: Colors.textTertiary,
    },
    statsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
    actionsRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
    sectionTitle: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.textPrimary,
        marginBottom: 12,
        marginTop: 8,
    },
    emptyText: {
        fontSize: FontSizes.sm,
        color: Colors.textTertiary,
        marginBottom: 16,
    },
    assignmentCard: { marginBottom: 10 },
    assignmentHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    assignmentName: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
        color: Colors.textPrimary,
    },
    assignmentTarget: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
        marginBottom: 4,
    },
    assignmentNotes: {
        fontSize: FontSizes.xs,
        color: Colors.textTertiary,
        fontStyle: 'italic',
    },
    sessionCard: { marginBottom: 10 },
    sessionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    sessionExercise: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
        color: Colors.textPrimary,
    },
    sessionDate: {
        fontSize: FontSizes.xs,
        color: Colors.textTertiary,
        marginTop: 2,
    },
    sessionRight: { alignItems: 'flex-end', gap: 4 },
    sessionScore: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.success,
    },
    sessionMeta: {
        flexDirection: 'row',
        gap: 16,
    },
    sessionStat: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
    },
});
