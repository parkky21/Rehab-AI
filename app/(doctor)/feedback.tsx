import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import Badge from '../../components/ui/Badge';
import GlassCard from '../../components/ui/GlassCard';
import GradientButton from '../../components/ui/GradientButton';
import ProgressRing from '../../components/ui/ProgressRing';
import { getExerciseById } from '../../constants/exercises';
import { BorderRadius, Colors, FontSizes, FontWeights } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { ExerciseSession, Feedback, User } from '../../data/mockData';
import {
    createFeedback,
    getFeedbackBySession,
    getSessionById,
    getUserById,
} from '../../data/storage';

export default function FeedbackScreen() {
    const { sessionId, patientId } = useLocalSearchParams<{
        sessionId: string;
        patientId: string;
    }>();
    const { user } = useAuth();
    const router = useRouter();
    const [session, setSession] = useState<ExerciseSession | null>(null);
    const [patient, setPatient] = useState<User | null>(null);
    const [existingFeedback, setExistingFeedback] = useState<Feedback | null>(null);
    const [formRating, setFormRating] = useState(3);
    const [comment, setComment] = useState('');
    const [nextNotes, setNextNotes] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        async function load() {
            if (!sessionId || !patientId) return;
            const s = await getSessionById(sessionId);
            setSession(s);
            const p = await getUserById(patientId);
            setPatient(p);
            const fb = await getFeedbackBySession(sessionId);
            if (fb) {
                setExistingFeedback(fb);
                setFormRating(fb.formRating);
                setComment(fb.comment);
                setNextNotes(fb.nextExerciseNotes || '');
            }
        }
        load();
    }, [sessionId, patientId]);

    const handleSubmit = async () => {
        if (!session || !user || !patientId || !comment.trim()) {
            Alert.alert('Error', 'Please add a comment');
            return;
        }
        setLoading(true);
        try {
            await createFeedback({
                sessionId: session.id,
                doctorId: user.id,
                patientId,
                date: new Date().toISOString().split('T')[0],
                formRating,
                comment: comment.trim(),
                nextExerciseNotes: nextNotes.trim() || undefined,
            });
            Alert.alert('Success', 'Feedback submitted!', [
                { text: 'OK', onPress: () => router.back() },
            ]);
        } catch (e) {
            Alert.alert('Error', 'Failed to submit feedback');
        }
        setLoading(false);
    };

    if (!session) return null;

    const exercise = getExerciseById(session.exerciseId);

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
        >
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>

            <Text style={styles.title}>
                {existingFeedback ? 'View Feedback' : 'Review Session'}
            </Text>

            {/* Session Summary */}
            <GlassCard style={styles.sessionCard}>
                <View style={styles.sessionHeader}>
                    <View>
                        <Text style={styles.exerciseName}>
                            {exercise?.icon} {exercise?.name}
                        </Text>
                        <Text style={styles.patientName}>{patient?.name}</Text>
                        <Text style={styles.sessionDate}>{session.date}</Text>
                    </View>
                    <ProgressRing
                        progress={session.formScore}
                        size={70}
                        strokeWidth={6}
                        color={session.formScore >= 80 ? Colors.success : Colors.warning}
                    />
                </View>

                <View style={styles.metricsRow}>
                    <View style={styles.metric}>
                        <Text style={styles.metricValue}>
                            {session.repsCompleted}/{session.targetReps}
                        </Text>
                        <Text style={styles.metricLabel}>Reps</Text>
                    </View>
                    <View style={styles.metric}>
                        <Text style={styles.metricValue}>
                            {session.setsCompleted}/{session.targetSets}
                        </Text>
                        <Text style={styles.metricLabel}>Sets</Text>
                    </View>
                    <View style={styles.metric}>
                        <Text style={styles.metricValue}>
                            {Math.round(session.duration / 60)}m
                        </Text>
                        <Text style={styles.metricLabel}>Duration</Text>
                    </View>
                </View>
            </GlassCard>

            {/* Form Rating */}
            <Text style={styles.sectionTitle}>Form Rating</Text>
            <View style={styles.starsRow}>
                {[1, 2, 3, 4, 5].map((star) => (
                    <TouchableOpacity
                        key={star}
                        onPress={() => !existingFeedback && setFormRating(star)}
                        activeOpacity={existingFeedback ? 1 : 0.7}
                    >
                        <Text style={[styles.star, star <= formRating && styles.starActive]}>
                            {star <= formRating ? '⭐' : '☆'}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Comment */}
            <Text style={styles.sectionTitle}>Feedback Comment</Text>
            <TextInput
                style={styles.commentInput}
                value={comment}
                onChangeText={setComment}
                placeholder="Provide detailed feedback on the patient's form and progress..."
                placeholderTextColor={Colors.textTertiary}
                multiline
                numberOfLines={5}
                textAlignVertical="top"
                editable={!existingFeedback}
            />

            {/* Next Exercise Notes */}
            <Text style={styles.sectionTitle}>Next Session Notes (Optional)</Text>
            <TextInput
                style={[styles.commentInput, { minHeight: 80 }]}
                value={nextNotes}
                onChangeText={setNextNotes}
                placeholder="Suggestions for the next session..."
                placeholderTextColor={Colors.textTertiary}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                editable={!existingFeedback}
            />

            {!existingFeedback && (
                <GradientButton
                    title="Submit Feedback"
                    onPress={handleSubmit}
                    loading={loading}
                    disabled={!comment.trim()}
                    style={styles.submitButton}
                    size="lg"
                />
            )}

            {existingFeedback && (
                <View style={styles.submittedBadge}>
                    <Badge label="✓ Feedback Submitted" variant="success" />
                </View>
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
    sessionCard: { marginBottom: 24 },
    sessionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    exerciseName: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.textPrimary,
        marginBottom: 4,
    },
    patientName: {
        fontSize: FontSizes.md,
        color: Colors.textSecondary,
        marginBottom: 2,
    },
    sessionDate: {
        fontSize: FontSizes.sm,
        color: Colors.textTertiary,
    },
    metricsRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },
    metric: { alignItems: 'center' },
    metricValue: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.textPrimary,
    },
    metricLabel: {
        fontSize: FontSizes.xs,
        color: Colors.textTertiary,
        marginTop: 2,
    },
    sectionTitle: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
        color: Colors.textPrimary,
        marginBottom: 10,
    },
    starsRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 24,
    },
    star: { fontSize: 32, opacity: 0.3 },
    starActive: { opacity: 1 },
    commentInput: {
        backgroundColor: Colors.bgGlass,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.border,
        paddingHorizontal: 14,
        paddingTop: 12,
        minHeight: 120,
        color: Colors.textPrimary,
        fontSize: FontSizes.md,
        marginBottom: 20,
    },
    submitButton: { marginTop: 8 },
    submittedBadge: {
        alignItems: 'center',
        marginTop: 16,
    },
});
