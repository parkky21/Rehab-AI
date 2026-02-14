import { useRouter } from 'expo-router';
import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import GlassCard from '../../components/ui/GlassCard';
import GradientButton from '../../components/ui/GradientButton';
import { Colors, FontSizes, FontWeights } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';

export default function DoctorProfile() {
    const { user, logout } = useAuth();
    const router = useRouter();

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
                        <Text style={styles.avatarText}>{user?.name?.charAt(0) || 'D'}</Text>
                    </View>
                    <Text style={styles.name}>{user?.name}</Text>
                    <Text style={styles.specialty}>{user?.specialty || 'Specialist'}</Text>
                    <Text style={styles.email}>{user?.email}</Text>
                </View>
            </GlassCard>

            {/* Info */}
            <GlassCard style={styles.infoCard}>
                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Role</Text>
                    <Text style={styles.infoValue}>Doctor</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Joined</Text>
                    <Text style={styles.infoValue}>{user?.joinedDate || 'N/A'}</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Specialty</Text>
                    <Text style={styles.infoValue}>{user?.specialty || 'General'}</Text>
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
    profileCard: { marginBottom: 16, alignItems: 'center' },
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
        marginBottom: 4,
    },
    specialty: {
        fontSize: FontSizes.md,
        color: Colors.primaryLight,
        marginBottom: 4,
    },
    email: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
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
