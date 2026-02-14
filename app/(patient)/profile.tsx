import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import GlassCard from '../../components/ui/GlassCard';
import GradientButton from '../../components/ui/GradientButton';
import { BorderRadius, Colors, FontSizes, FontWeights } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { User } from '../../data/mockData';
import { getUserById } from '../../data/storage';

export default function PatientProfile() {
    const { user, logout } = useAuth();
    const router = useRouter();
    const [doctor, setDoctor] = useState<User | null>(null);

    useEffect(() => {
        async function load() {
            if (user?.doctorId) {
                const doc = await getUserById(user.doctorId);
                setDoctor(doc);
            }
        }
        load();
    }, [user]);

    const handleLogout = () => {
        Alert.alert('Logout', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Logout',
                style: 'destructive',
                onPress: async () => {
                    await logout();
                    router.replace('/(auth)/login');
                },
            },
        ]);
    };

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
        >
            <Text style={styles.title}>Profile</Text>

            {/* Profile Card */}
            <GlassCard style={styles.profileCard}>
                <View style={styles.avatarContainer}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{user?.name?.charAt(0) || 'P'}</Text>
                    </View>
                    <Text style={styles.name}>{user?.name}</Text>
                    {user?.condition && (
                        <View style={styles.conditionBadge}>
                            <Text style={styles.conditionText}>{user.condition}</Text>
                        </View>
                    )}
                    <Text style={styles.email}>{user?.email}</Text>
                </View>
            </GlassCard>

            {/* Doctor Info */}
            {doctor && (
                <>
                    <Text style={styles.sectionTitle}>Your Doctor</Text>
                    <GlassCard style={styles.doctorCard}>
                        <View style={styles.doctorRow}>
                            <View style={styles.doctorAvatar}>
                                <Text style={styles.doctorAvatarText}>{doctor.name.charAt(0)}</Text>
                            </View>
                            <View>
                                <Text style={styles.doctorName}>{doctor.name}</Text>
                                <Text style={styles.doctorSpecialty}>{doctor.specialty}</Text>
                            </View>
                        </View>
                    </GlassCard>
                </>
            )}

            {/* Info */}
            <GlassCard style={styles.infoCard}>
                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Role</Text>
                    <Text style={styles.infoValue}>Patient</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Joined</Text>
                    <Text style={styles.infoValue}>{user?.joinedDate || 'N/A'}</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Condition</Text>
                    <Text style={styles.infoValue}>{user?.condition || 'General'}</Text>
                </View>
            </GlassCard>

            {/* App Info */}
            <GlassCard style={styles.infoCard}>
                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>App Version</Text>
                    <Text style={styles.infoValue}>1.0.0</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Powered By</Text>
                    <Text style={styles.infoValue}>RehabAI</Text>
                </View>
            </GlassCard>

            <GradientButton
                title="Logout"
                onPress={handleLogout}
                variant="accent"
                style={styles.logoutButton}
                size="lg"
            />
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
        marginBottom: 20,
    },
    profileCard: { marginBottom: 16 },
    avatarContainer: { alignItems: 'center', paddingVertical: 8 },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Colors.primary + '25',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 3,
        borderColor: Colors.primary,
        marginBottom: 12,
    },
    avatarText: {
        fontSize: FontSizes['3xl'],
        fontWeight: FontWeights.bold,
        color: Colors.primaryLight,
    },
    name: {
        fontSize: FontSizes.xl,
        fontWeight: FontWeights.bold,
        color: Colors.textPrimary,
        marginBottom: 8,
    },
    conditionBadge: {
        backgroundColor: Colors.primary + '20',
        paddingHorizontal: 14,
        paddingVertical: 4,
        borderRadius: BorderRadius.full,
        marginBottom: 8,
    },
    conditionText: {
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.semibold,
        color: Colors.primaryLight,
    },
    email: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
    },
    sectionTitle: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.textPrimary,
        marginBottom: 10,
    },
    doctorCard: { marginBottom: 16 },
    doctorRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
    doctorAvatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: Colors.info + '25',
        alignItems: 'center',
        justifyContent: 'center',
    },
    doctorAvatarText: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.info,
    },
    doctorName: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
        color: Colors.textPrimary,
    },
    doctorSpecialty: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    infoCard: { marginBottom: 16 },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 12,
    },
    infoLabel: {
        fontSize: FontSizes.md,
        color: Colors.textSecondary,
    },
    infoValue: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
        color: Colors.textPrimary,
    },
    divider: {
        height: 1,
        backgroundColor: Colors.border,
    },
    logoutButton: { marginTop: 16 },
});
