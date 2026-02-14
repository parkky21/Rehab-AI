import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    Alert,
    Animated,
    Dimensions,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import PoseCamera from '../../components/PoseCamera';
import GradientButton from '../../components/ui/GradientButton';
import { getExerciseById } from '../../constants/exercises';
import { BorderRadius, Colors, FontSizes, FontWeights } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { createSession } from '../../data/storage';
import {
    createInitialState,
    ExerciseState,
    generateSessionSummary,
    processAngle,
} from '../../utils/poseDetection';

const { width, height } = Dimensions.get('window');

export default function SessionScreen() {
    const { assignmentId, exerciseId, targetReps, targetSets } =
        useLocalSearchParams<{
            assignmentId: string;
            exerciseId: string;
            targetReps: string;
            targetSets: string;
        }>();
    const { user } = useAuth();
    const router = useRouter();

    // ─── State ───────────────────────────────────────────
    const [sessionState, setSessionState] = useState<'ready' | 'active' | 'paused' | 'complete'>('ready');
    const [exerciseState, setExerciseState] = useState<ExerciseState>(createInitialState());
    const [currentSet, setCurrentSet] = useState(1);
    const [timer, setTimer] = useState(0);
    const [formQuality, setFormQuality] = useState<'Good' | 'Adjust' | 'Ready'>('Ready');
    const [poseDetected, setPoseDetected] = useState(false);
    const [saving, setSaving] = useState(false);

    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const formTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const exercise = getExerciseById(exerciseId || '');
    const repsTarget = parseInt(targetReps || '10');
    const setsTarget = parseInt(targetSets || '3');

    // ─── Reset state on mount (fixes multi-session bug) ──
    useEffect(() => {
        setSessionState('ready');
        setExerciseState(createInitialState());
        setCurrentSet(1);
        setTimer(0);
        setFormQuality('Ready');
        setPoseDetected(false);
        setSaving(false);

        return () => {
            // Cleanup everything on unmount
            if (timerRef.current) clearInterval(timerRef.current);
            if (formTimeoutRef.current) clearTimeout(formTimeoutRef.current);
        };
    }, [assignmentId, exerciseId]);

    // ─── Pulse animation ────────────────────────────────
    useEffect(() => {
        if (sessionState === 'active') {
            const anim = Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, {
                        toValue: 1.08,
                        duration: 800,
                        useNativeDriver: true,
                    }),
                    Animated.timing(pulseAnim, {
                        toValue: 1,
                        duration: 800,
                        useNativeDriver: true,
                    }),
                ])
            );
            anim.start();
            return () => anim.stop();
        }
    }, [sessionState]);

    // ─── Timer ──────────────────────────────────────────
    useEffect(() => {
        if (sessionState === 'active') {
            timerRef.current = setInterval(() => {
                setTimer((t) => t + 1);
            }, 1000);
        } else {
            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
        }
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [sessionState]);

    // ─── Handle angle from MediaPipe PoseCamera ─────────
    const handleAngleUpdate = useCallback(
        (angle: number, detected: boolean) => {
            setPoseDetected(detected);

            if (!detected || sessionState !== 'active' || !exercise) return;

            const config = exercise.poseConfig;

            setExerciseState((prev) => {
                const result = processAngle(prev, angle, {
                    downAngle: config.downAngle,
                    upAngle: config.upAngle,
                });

                if (result.repCompleted) {
                    // Form quality feedback
                    const quality = result.formScore >= 70 ? 'Good' : 'Adjust';
                    setFormQuality(quality);
                    if (formTimeoutRef.current) clearTimeout(formTimeoutRef.current);
                    formTimeoutRef.current = setTimeout(() => setFormQuality('Ready'), 1500);

                    // Check set completion
                    if (result.state.repCount >= repsTarget) {
                        if (currentSet >= setsTarget) {
                            setSessionState('complete');
                            if (timerRef.current) {
                                clearInterval(timerRef.current);
                                timerRef.current = null;
                            }
                        } else {
                            setCurrentSet((c) => c + 1);
                            return { ...result.state, repCount: 0 };
                        }
                    }
                }

                return result.state;
            });
        },
        [sessionState, exercise, repsTarget, setsTarget, currentSet]
    );

    // ─── Session controls ───────────────────────────────
    const startSession = () => {
        setSessionState('active');
        setExerciseState(createInitialState());
        setCurrentSet(1);
        setTimer(0);
        setFormQuality('Ready');
    };

    const pauseSession = () => {
        setSessionState('paused');
    };

    const resumeSession = () => {
        setSessionState('active');
    };

    const stopSession = () => {
        setSessionState('complete');
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }
    };

    const saveSession = async () => {
        if (!user || !assignmentId || !exerciseId) return;
        setSaving(true);

        const summary = generateSessionSummary(exerciseState);

        try {
            const session = await createSession({
                assignmentId,
                patientId: user.id,
                exerciseId,
                date: new Date().toISOString().split('T')[0],
                duration: timer,
                repsCompleted: summary.totalReps || exerciseState.repCount,
                targetReps: repsTarget,
                setsCompleted: currentSet,
                targetSets: setsTarget,
                formScore: summary.avgFormScore || 0,
                repDetails: (summary.formScores || []).map((score, i) => ({
                    repNumber: i + 1,
                    duration: summary.repDurations?.[i] || 2,
                    formScore: score,
                    minAngle: exerciseState.minAngles?.[i] || 0,
                    maxAngle: exerciseState.maxAngles?.[i] || 0,
                })),
                reviewed: false,
            });

            router.replace({
                pathname: '/(patient)/report/[id]',
                params: { id: session.id },
            });
        } catch (e) {
            Alert.alert('Error', 'Failed to save session');
        }
        setSaving(false);
    };

    const formatTime = (secs: number) => {
        const m = Math.floor(secs / 60);
        const s = secs % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    if (!exercise) return null;

    return (
        <View style={styles.container}>
            {/* PoseCamera (WebView with MediaPipe) */}
            <PoseCamera
                landmarks={exercise.poseConfig.landmarks}
                onAngleUpdate={handleAngleUpdate}
                onError={(msg) => Alert.alert('Pose Detection Error', msg)}
                active={sessionState === 'active'}
            />

            {/* ── Top Overlay ─────────────────────────────── */}
            <LinearGradient
                colors={['rgba(15,23,42,0.9)', 'transparent']}
                style={styles.topOverlay}
                pointerEvents="box-none"
            >
                <View style={styles.topRow}>
                    <TouchableOpacity
                        onPress={() => {
                            if (sessionState === 'active' || sessionState === 'paused') {
                                Alert.alert('End Session?', 'Your progress will be saved.', [
                                    { text: 'Cancel', style: 'cancel' },
                                    { text: 'End', style: 'destructive', onPress: stopSession },
                                ]);
                            } else {
                                router.back();
                            }
                        }}
                    >
                        <Text style={styles.closeButton}>✕</Text>
                    </TouchableOpacity>
                    <View style={styles.exerciseLabel}>
                        <Text style={styles.exerciseLabelText}>
                            {exercise.icon} {exercise.name}
                        </Text>
                    </View>
                    <Text style={styles.timerText}>{formatTime(timer)}</Text>
                </View>
            </LinearGradient>

            {/* ── Center rep counter ──────────────────────── */}
            {sessionState === 'active' && (
                <View style={styles.centerOverlay} pointerEvents="none">
                    <Animated.View style={[styles.repCounter, { transform: [{ scale: pulseAnim }] }]}>
                        <Text style={styles.repCount}>{exerciseState.repCount}</Text>
                        <Text style={styles.repLabel}>/ {repsTarget}</Text>
                    </Animated.View>
                    <View
                        style={[
                            styles.formBadge,
                            {
                                backgroundColor:
                                    !poseDetected
                                        ? Colors.error + '80'
                                        : formQuality === 'Good'
                                            ? Colors.success + '90'
                                            : formQuality === 'Adjust'
                                                ? Colors.warning + '90'
                                                : Colors.bgGlass,
                            },
                        ]}
                    >
                        <Text style={styles.formText}>
                            {!poseDetected
                                ? '❌ Stand in view'
                                : formQuality === 'Good'
                                    ? '✅ Great Form!'
                                    : formQuality === 'Adjust'
                                        ? '⚠️ Adjust Form'
                                        : '📷 Tracking...'}
                        </Text>
                    </View>
                </View>
            )}

            {/* ── Bottom Overlay ──────────────────────────── */}
            <LinearGradient
                colors={['transparent', 'rgba(15,23,42,0.95)']}
                style={styles.bottomOverlay}
                pointerEvents="box-none"
            >
                {/* Set Indicator */}
                <View style={styles.setIndicator}>
                    {Array.from({ length: setsTarget }, (_, i) => (
                        <View
                            key={i}
                            style={[
                                styles.setDot,
                                i < currentSet - 1 && styles.setDotCompleted,
                                i === currentSet - 1 && styles.setDotActive,
                            ]}
                        >
                            <Text style={styles.setDotText}>
                                {i < currentSet - 1 ? '✓' : i + 1}
                            </Text>
                        </View>
                    ))}
                </View>
                <Text style={styles.setLabel}>
                    Set {currentSet} of {setsTarget}
                </Text>

                {/* Controls */}
                <View style={styles.controls}>
                    {sessionState === 'ready' && (
                        <GradientButton
                            title="▶ Start Session"
                            onPress={startSession}
                            size="lg"
                            style={styles.controlButton}
                        />
                    )}
                    {sessionState === 'active' && (
                        <View style={styles.controlRow}>
                            <GradientButton
                                title="⏸ Pause"
                                onPress={pauseSession}
                                variant="outline"
                                style={styles.controlButtonHalf}
                                size="md"
                            />
                            <GradientButton
                                title="⏹ Stop"
                                onPress={stopSession}
                                variant="accent"
                                style={styles.controlButtonHalf}
                                size="md"
                            />
                        </View>
                    )}
                    {sessionState === 'paused' && (
                        <View style={styles.controlRow}>
                            <GradientButton
                                title="▶ Resume"
                                onPress={resumeSession}
                                style={styles.controlButtonHalf}
                                size="md"
                            />
                            <GradientButton
                                title="⏹ Stop"
                                onPress={stopSession}
                                variant="accent"
                                style={styles.controlButtonHalf}
                                size="md"
                            />
                        </View>
                    )}
                    {sessionState === 'complete' && (
                        <View style={styles.completeContainer}>
                            <Text style={styles.completeEmoji}>🎉</Text>
                            <Text style={styles.completeTitle}>Session Complete!</Text>
                            <Text style={styles.completeStat}>
                                {exerciseState.repCount} reps in {formatTime(timer)}
                            </Text>
                            <GradientButton
                                title="Save & View Report"
                                onPress={saveSession}
                                loading={saving}
                                size="lg"
                                style={styles.controlButton}
                            />
                        </View>
                    )}
                </View>
            </LinearGradient>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.black },
    topOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        paddingTop: 60,
        paddingHorizontal: 20,
        paddingBottom: 30,
        zIndex: 10,
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    closeButton: {
        fontSize: 24,
        color: Colors.white,
        fontWeight: FontWeights.bold,
        padding: 4,
    },
    exerciseLabel: {
        backgroundColor: Colors.bgGlass,
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: BorderRadius.full,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    exerciseLabelText: {
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.semibold,
        color: Colors.white,
    },
    timerText: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.white,
        fontVariant: ['tabular-nums'],
    },
    centerOverlay: {
        position: 'absolute',
        top: '35%',
        left: 0,
        right: 0,
        alignItems: 'center',
        zIndex: 5,
    },
    repCounter: {
        backgroundColor: 'rgba(0,0,0,0.55)',
        borderRadius: 55,
        width: 110,
        height: 110,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 3,
        borderColor: Colors.primary,
        marginBottom: 16,
    },
    repCount: {
        fontSize: FontSizes['4xl'],
        fontWeight: FontWeights.extrabold,
        color: Colors.white,
    },
    repLabel: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
        marginTop: -4,
    },
    formBadge: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: BorderRadius.full,
    },
    formText: {
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.semibold,
        color: Colors.white,
    },
    bottomOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingBottom: 50,
        paddingHorizontal: 20,
        paddingTop: 40,
        zIndex: 10,
    },
    setIndicator: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 12,
        marginBottom: 8,
    },
    setDot: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: Colors.bgGlass,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: Colors.border,
    },
    setDotActive: {
        borderColor: Colors.primary,
        backgroundColor: Colors.primary + '30',
    },
    setDotCompleted: {
        borderColor: Colors.success,
        backgroundColor: Colors.success + '30',
    },
    setDotText: {
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.bold,
        color: Colors.white,
    },
    setLabel: {
        textAlign: 'center',
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
        marginBottom: 16,
    },
    controls: { alignItems: 'center' },
    controlButton: { width: '100%' },
    controlRow: { flexDirection: 'row', gap: 12, width: '100%' },
    controlButtonHalf: { flex: 1 },
    completeContainer: { alignItems: 'center', width: '100%' },
    completeEmoji: { fontSize: 48, marginBottom: 8 },
    completeTitle: {
        fontSize: FontSizes.xl,
        fontWeight: FontWeights.bold,
        color: Colors.white,
        marginBottom: 4,
    },
    completeStat: {
        fontSize: FontSizes.md,
        color: Colors.textSecondary,
        marginBottom: 20,
    },
});
