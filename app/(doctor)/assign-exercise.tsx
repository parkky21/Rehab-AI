import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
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
import { EXERCISES } from '../../constants/exercises';
import { BorderRadius, Colors, FontSizes, FontWeights } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { createAssignment } from '../../data/storage';

export default function AssignExercise() {
    const { patientId } = useLocalSearchParams<{ patientId: string }>();
    const { user } = useAuth();
    const router = useRouter();
    const [selectedExercise, setSelectedExercise] = useState<string | null>(null);
    const [reps, setReps] = useState('12');
    const [sets, setSets] = useState('3');
    const [frequency, setFrequency] = useState('Daily');
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(false);

    const frequencies = ['Daily', '3x per week', '2x per week', 'Weekly'];

    const handleAssign = async () => {
        if (!selectedExercise || !patientId || !user) {
            Alert.alert('Error', 'Please select an exercise');
            return;
        }
        setLoading(true);
        try {
            await createAssignment({
                patientId,
                doctorId: user.id,
                exerciseId: selectedExercise,
                targetReps: parseInt(reps) || 10,
                targetSets: parseInt(sets) || 3,
                frequency,
                notes,
                assignedDate: new Date().toISOString().split('T')[0],
                status: 'active',
            });
            Alert.alert('Success', 'Exercise assigned successfully!', [
                { text: 'OK', onPress: () => router.back() },
            ]);
        } catch (e) {
            Alert.alert('Error', 'Failed to assign exercise');
        }
        setLoading(false);
    };

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
        >
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>

            <Text style={styles.title}>Assign Exercise</Text>
            <Text style={styles.subtitle}>Select an exercise and set parameters</Text>

            {/* Exercise Selection */}
            <Text style={styles.sectionTitle}>Choose Exercise</Text>
            <View style={styles.exerciseGrid}>
                {EXERCISES.map((exercise) => (
                    <TouchableOpacity
                        key={exercise.id}
                        style={[
                            styles.exerciseCard,
                            selectedExercise === exercise.id && styles.exerciseCardActive,
                            { borderColor: selectedExercise === exercise.id ? exercise.color : Colors.border },
                        ]}
                        onPress={() => setSelectedExercise(exercise.id)}
                        activeOpacity={0.7}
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
                            size="sm"
                        />
                    </TouchableOpacity>
                ))}
            </View>

            {/* Parameters */}
            <Text style={styles.sectionTitle}>Parameters</Text>
            <GlassCard>
                <View style={styles.paramRow}>
                    <View style={styles.paramItem}>
                        <Text style={styles.paramLabel}>Target Reps</Text>
                        <TextInput
                            style={styles.paramInput}
                            value={reps}
                            onChangeText={setReps}
                            keyboardType="number-pad"
                            placeholderTextColor={Colors.textTertiary}
                        />
                    </View>
                    <View style={styles.paramItem}>
                        <Text style={styles.paramLabel}>Sets</Text>
                        <TextInput
                            style={styles.paramInput}
                            value={sets}
                            onChangeText={setSets}
                            keyboardType="number-pad"
                            placeholderTextColor={Colors.textTertiary}
                        />
                    </View>
                </View>

                <Text style={[styles.paramLabel, { marginTop: 16, marginBottom: 8 }]}>
                    Frequency
                </Text>
                <View style={styles.frequencyRow}>
                    {frequencies.map((f) => (
                        <TouchableOpacity
                            key={f}
                            style={[
                                styles.frequencyChip,
                                frequency === f && styles.frequencyChipActive,
                            ]}
                            onPress={() => setFrequency(f)}
                        >
                            <Text
                                style={[
                                    styles.frequencyText,
                                    frequency === f && styles.frequencyTextActive,
                                ]}
                            >
                                {f}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <Text style={[styles.paramLabel, { marginTop: 16, marginBottom: 8 }]}>
                    Notes / Instructions
                </Text>
                <TextInput
                    style={styles.notesInput}
                    value={notes}
                    onChangeText={setNotes}
                    placeholder="Add specific instructions for the patient..."
                    placeholderTextColor={Colors.textTertiary}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                />
            </GlassCard>

            <GradientButton
                title="Assign Exercise"
                onPress={handleAssign}
                loading={loading}
                disabled={!selectedExercise}
                style={styles.assignButton}
                size="lg"
            />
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
        marginBottom: 4,
    },
    subtitle: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.textPrimary,
        marginBottom: 12,
    },
    exerciseGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginBottom: 24,
    },
    exerciseCard: {
        width: '48%',
        backgroundColor: Colors.bgGlass,
        borderRadius: BorderRadius.lg,
        borderWidth: 1.5,
        borderColor: Colors.border,
        padding: 16,
        alignItems: 'center',
        gap: 8,
    },
    exerciseCardActive: {
        backgroundColor: Colors.bgCardHover,
    },
    exerciseIcon: { fontSize: 32 },
    exerciseName: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
        color: Colors.textPrimary,
        textAlign: 'center',
    },
    paramRow: {
        flexDirection: 'row',
        gap: 16,
    },
    paramItem: { flex: 1 },
    paramLabel: {
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.medium,
        color: Colors.textSecondary,
        marginBottom: 6,
    },
    paramInput: {
        backgroundColor: Colors.bgSecondary,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.border,
        paddingHorizontal: 14,
        height: 46,
        color: Colors.textPrimary,
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        textAlign: 'center',
    },
    frequencyRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    frequencyChip: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: BorderRadius.full,
        borderWidth: 1,
        borderColor: Colors.border,
        backgroundColor: Colors.bgSecondary,
    },
    frequencyChipActive: {
        borderColor: Colors.primary,
        backgroundColor: Colors.primary + '20',
    },
    frequencyText: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
        fontWeight: FontWeights.medium,
    },
    frequencyTextActive: {
        color: Colors.primaryLight,
    },
    notesInput: {
        backgroundColor: Colors.bgSecondary,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.border,
        paddingHorizontal: 14,
        paddingTop: 12,
        minHeight: 100,
        color: Colors.textPrimary,
        fontSize: FontSizes.md,
    },
    assignButton: { marginTop: 24 },
});
