import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
    Alert,
    Animated,
    Dimensions,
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
    FontWeights
} from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';

const { width } = Dimensions.get('window');

export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<'doctor' | 'patient'>('patient');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const router = useRouter();
    const slideAnim = useRef(new Animated.Value(0)).current;

    const toggleRole = (newRole: 'doctor' | 'patient') => {
        Animated.spring(slideAnim, {
            toValue: newRole === 'doctor' ? 0 : 1,
            useNativeDriver: true,
            tension: 50,
            friction: 8,
        }).start();
        setRole(newRole);
    };

    const handleLogin = async () => {
        if (!email.trim() || !password.trim()) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }
        setLoading(true);
        try {
            const user = await login(email.trim(), password);
            if (!user) {
                Alert.alert('Login Failed', 'Invalid email or password. Try:\n\nDoctor: sarah@rehab.ai / doctor123\nPatient: alex@patient.com / patient123');
            } else if (user.role === 'doctor') {
                router.replace('/(doctor)');
            } else {
                router.replace('/(patient)');
            }
        } catch (e) {
            Alert.alert('Error', 'Something went wrong');
        }
        setLoading(false);
    };

    const slideX = slideAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, (width - 72) / 2],
    });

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
                        <View style={styles.logoContainer}>
                            <LinearGradient
                                colors={Colors.gradientPrimary}
                                style={styles.logoGradient}
                            >
                                <Text style={styles.logoIcon}>🏥</Text>
                            </LinearGradient>
                        </View>
                        <Text style={styles.title}>RehabAI</Text>
                        <Text style={styles.subtitle}>
                            Smart physiotherapy with AI-powered tracking
                        </Text>
                    </View>

                    {/* Role Toggle */}
                    <View style={styles.roleToggleContainer}>
                        <View style={styles.roleToggle}>
                            <Animated.View
                                style={[
                                    styles.roleSlider,
                                    { transform: [{ translateX: slideX }] },
                                ]}
                            >
                                <LinearGradient
                                    colors={Colors.gradientPrimary}
                                    style={styles.roleSliderGradient}
                                />
                            </Animated.View>
                            <TouchableOpacity
                                style={styles.roleButton}
                                onPress={() => toggleRole('doctor')}
                                activeOpacity={0.7}
                            >
                                <Text
                                    style={[
                                        styles.roleButtonText,
                                        role === 'doctor' && styles.roleButtonTextActive,
                                    ]}
                                >
                                    🩺 Doctor
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.roleButton}
                                onPress={() => toggleRole('patient')}
                                activeOpacity={0.7}
                            >
                                <Text
                                    style={[
                                        styles.roleButtonText,
                                        role === 'patient' && styles.roleButtonTextActive,
                                    ]}
                                >
                                    🧑‍🦯 Patient
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Login Card */}
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Welcome Back</Text>
                        <Text style={styles.cardSubtitle}>
                            Sign in as {role === 'doctor' ? 'a doctor' : 'a patient'}
                        </Text>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Email</Text>
                            <View style={styles.inputContainer}>
                                <Text style={styles.inputIcon}>✉️</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder={
                                        role === 'doctor'
                                            ? 'sarah@rehab.ai'
                                            : 'alex@patient.com'
                                    }
                                    placeholderTextColor={Colors.textTertiary}
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                />
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Password</Text>
                            <View style={styles.inputContainer}>
                                <Text style={styles.inputIcon}>🔒</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter your password"
                                    placeholderTextColor={Colors.textTertiary}
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry
                                />
                            </View>
                        </View>

                        <GradientButton
                            title={loading ? 'Signing in...' : 'Sign In'}
                            onPress={handleLogin}
                            loading={loading}
                            style={styles.loginButton}
                            size="lg"
                        />

                        <TouchableOpacity
                            onPress={() => router.push('/(auth)/signup')}
                            style={styles.signupLink}
                        >
                            <Text style={styles.signupText}>
                                Don't have an account?{' '}
                                <Text style={styles.signupTextBold}>Sign Up</Text>
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Demo Credentials */}
                    <View style={styles.demoCard}>
                        <Text style={styles.demoTitle}>🧪 Demo Credentials</Text>
                        <Text style={styles.demoText}>
                            Doctor: sarah@rehab.ai / doctor123
                        </Text>
                        <Text style={styles.demoText}>
                            Patient: alex@patient.com / patient123
                        </Text>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingTop: 80,
        paddingBottom: 40,
    },
    header: {
        alignItems: 'center',
        marginBottom: 32,
    },
    logoContainer: {
        marginBottom: 16,
    },
    logoGradient: {
        width: 72,
        height: 72,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoIcon: {
        fontSize: 36,
    },
    title: {
        fontSize: FontSizes['4xl'],
        fontWeight: FontWeights.extrabold,
        color: Colors.textPrimary,
        marginBottom: 8,
        letterSpacing: -1,
    },
    subtitle: {
        fontSize: FontSizes.md,
        color: Colors.textSecondary,
        textAlign: 'center',
    },
    roleToggleContainer: {
        alignItems: 'center',
        marginBottom: 24,
    },
    roleToggle: {
        flexDirection: 'row',
        backgroundColor: Colors.bgGlass,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: Colors.border,
        padding: 4,
        width: width - 64,
    },
    roleSlider: {
        position: 'absolute',
        width: (width - 72) / 2,
        height: '100%',
        top: 4,
        left: 4,
        borderRadius: BorderRadius.md,
        overflow: 'hidden',
    },
    roleSliderGradient: {
        flex: 1,
        borderRadius: BorderRadius.md,
    },
    roleButton: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        zIndex: 1,
    },
    roleButtonText: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
        color: Colors.textSecondary,
    },
    roleButtonTextActive: {
        color: Colors.white,
    },
    card: {
        backgroundColor: Colors.bgGlass,
        borderRadius: BorderRadius.xl,
        borderWidth: 1,
        borderColor: Colors.border,
        padding: 24,
        marginBottom: 16,
    },
    cardTitle: {
        fontSize: FontSizes.xl,
        fontWeight: FontWeights.bold,
        color: Colors.textPrimary,
        marginBottom: 4,
    },
    cardSubtitle: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
        marginBottom: 24,
    },
    inputGroup: {
        marginBottom: 16,
    },
    inputLabel: {
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.medium,
        color: Colors.textSecondary,
        marginBottom: 8,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.bgSecondary,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.border,
        paddingHorizontal: 14,
    },
    inputIcon: {
        fontSize: 16,
        marginRight: 10,
    },
    input: {
        flex: 1,
        height: 50,
        color: Colors.textPrimary,
        fontSize: FontSizes.md,
    },
    loginButton: {
        marginTop: 8,
    },
    signupLink: {
        alignItems: 'center',
        marginTop: 20,
    },
    signupText: {
        color: Colors.textSecondary,
        fontSize: FontSizes.sm,
    },
    signupTextBold: {
        color: Colors.primaryLight,
        fontWeight: FontWeights.semibold,
    },
    demoCard: {
        backgroundColor: Colors.bgGlass,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.border,
        padding: 16,
        alignItems: 'center',
    },
    demoTitle: {
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.semibold,
        color: Colors.textSecondary,
        marginBottom: 8,
    },
    demoText: {
        fontSize: FontSizes.xs,
        color: Colors.textTertiary,
        marginBottom: 2,
        fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    },
});
