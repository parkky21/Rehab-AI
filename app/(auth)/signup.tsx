import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import GradientButton from '../../components/ui/GradientButton';
import {
    BorderRadius,
    Colors,
    FontSizes,
    FontWeights,
} from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';

export default function SignupScreen() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<'doctor' | 'patient'>('patient');
    const [specialty, setSpecialty] = useState('');
    const [condition, setCondition] = useState('');
    const [loading, setLoading] = useState(false);
    const { signup } = useAuth();
    const router = useRouter();

    const handleSignup = async () => {
        if (!name.trim() || !email.trim() || !password.trim()) {
            Alert.alert('Error', 'Please fill in all required fields');
            return;
        }
        setLoading(true);
        try {
            const userData: any = {
                name: name.trim(),
                email: email.trim(),
                password,
                role,
                avatar: undefined,
            };
            if (role === 'doctor') userData.specialty = specialty;
            if (role === 'patient') {
                userData.condition = condition;
                userData.doctorId = 'doc-1'; // Default doctor
            }
            const user = await signup(userData);
            if (user.role === 'doctor') {
                router.replace('/(doctor)');
            } else {
                router.replace('/(patient)');
            }
        } catch (e) {
            Alert.alert('Error', 'Something went wrong');
        }
        setLoading(false);
    };

    return (
        <LinearGradient
            colors={[Colors.bgPrimary, Colors.bgSecondary, Colors.bgPrimary]}
            style={styles.container}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* Header */}
                    <View style={styles.header}>
                        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                            <Text style={styles.backText}>← Back</Text>
                        </TouchableOpacity>
                        <Text style={styles.title}>Create Account</Text>
                        <Text style={styles.subtitle}>
                            Join RehabAI and start your recovery journey
                        </Text>
                    </View>

                    {/* Role Selection */}
                    <View style={styles.roleContainer}>
                        <TouchableOpacity
                            style={[styles.roleCard, role === 'doctor' && styles.roleCardActive]}
                            onPress={() => setRole('doctor')}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.roleIcon}>🩺</Text>
                            <Text style={[styles.roleLabel, role === 'doctor' && styles.roleLabelActive]}>
                                Doctor
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.roleCard, role === 'patient' && styles.roleCardActive]}
                            onPress={() => setRole('patient')}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.roleIcon}>🧑‍🦯</Text>
                            <Text style={[styles.roleLabel, role === 'patient' && styles.roleLabelActive]}>
                                Patient
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Form Card */}
                    <View style={styles.card}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Full Name *</Text>
                            <View style={styles.inputContainer}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Your full name"
                                    placeholderTextColor={Colors.textTertiary}
                                    value={name}
                                    onChangeText={setName}
                                />
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Email *</Text>
                            <View style={styles.inputContainer}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="your@email.com"
                                    placeholderTextColor={Colors.textTertiary}
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Password *</Text>
                            <View style={styles.inputContainer}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Create a password"
                                    placeholderTextColor={Colors.textTertiary}
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry
                                />
                            </View>
                        </View>

                        {role === 'doctor' && (
                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Specialty</Text>
                                <View style={styles.inputContainer}>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="e.g. Sports Rehabilitation"
                                        placeholderTextColor={Colors.textTertiary}
                                        value={specialty}
                                        onChangeText={setSpecialty}
                                    />
                                </View>
                            </View>
                        )}

                        {role === 'patient' && (
                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Condition</Text>
                                <View style={styles.inputContainer}>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="e.g. ACL Recovery"
                                        placeholderTextColor={Colors.textTertiary}
                                        value={condition}
                                        onChangeText={setCondition}
                                    />
                                </View>
                            </View>
                        )}

                        <GradientButton
                            title={loading ? 'Creating Account...' : 'Create Account'}
                            onPress={handleSignup}
                            loading={loading}
                            style={styles.signupButton}
                            size="lg"
                        />

                        <TouchableOpacity
                            onPress={() => router.back()}
                            style={styles.loginLink}
                        >
                            <Text style={styles.loginText}>
                                Already have an account?{' '}
                                <Text style={styles.loginTextBold}>Sign In</Text>
                            </Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    keyboardView: { flex: 1 },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingTop: 60,
        paddingBottom: 40,
    },
    header: { marginBottom: 24 },
    backButton: { marginBottom: 16 },
    backText: { color: Colors.primaryLight, fontSize: FontSizes.md, fontWeight: FontWeights.medium },
    title: {
        fontSize: FontSizes['3xl'],
        fontWeight: FontWeights.extrabold,
        color: Colors.textPrimary,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: FontSizes.md,
        color: Colors.textSecondary,
    },
    roleContainer: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 24,
    },
    roleCard: {
        flex: 1,
        backgroundColor: Colors.bgGlass,
        borderRadius: BorderRadius.lg,
        borderWidth: 1.5,
        borderColor: Colors.border,
        padding: 16,
        alignItems: 'center',
    },
    roleCardActive: {
        borderColor: Colors.primary,
        backgroundColor: Colors.primary + '15',
    },
    roleIcon: { fontSize: 28, marginBottom: 8 },
    roleLabel: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
        color: Colors.textSecondary,
    },
    roleLabelActive: { color: Colors.primaryLight },
    card: {
        backgroundColor: Colors.bgGlass,
        borderRadius: BorderRadius.xl,
        borderWidth: 1,
        borderColor: Colors.border,
        padding: 24,
    },
    inputGroup: { marginBottom: 16 },
    inputLabel: {
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.medium,
        color: Colors.textSecondary,
        marginBottom: 8,
    },
    inputContainer: {
        backgroundColor: Colors.bgSecondary,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.border,
        paddingHorizontal: 14,
    },
    input: {
        height: 50,
        color: Colors.textPrimary,
        fontSize: FontSizes.md,
    },
    signupButton: { marginTop: 8 },
    loginLink: { alignItems: 'center', marginTop: 20 },
    loginText: { color: Colors.textSecondary, fontSize: FontSizes.sm },
    loginTextBold: { color: Colors.primaryLight, fontWeight: FontWeights.semibold },
});
