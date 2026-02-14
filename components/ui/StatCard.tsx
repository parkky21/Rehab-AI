import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { BorderRadius, Colors, FontSizes, FontWeights, Shadows } from '../../constants/theme';

interface StatCardProps {
    label: string;
    value: string | number;
    icon?: string;
    color?: string;
    style?: ViewStyle;
    subtitle?: string;
}

export default function StatCard({
    label,
    value,
    icon,
    color = Colors.primary,
    style,
    subtitle,
}: StatCardProps) {
    return (
        <View style={[styles.card, style]}>
            <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
                <Text style={styles.icon}>{icon || '📊'}</Text>
            </View>
            <Text style={styles.value}>{value}</Text>
            <Text style={styles.label}>{label}</Text>
            {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.bgGlass,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: Colors.border,
        padding: 16,
        alignItems: 'center',
        flex: 1,
        ...Shadows.sm,
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    icon: {
        fontSize: 20,
    },
    value: {
        fontSize: FontSizes['2xl'],
        fontWeight: FontWeights.bold,
        color: Colors.textPrimary,
        marginBottom: 2,
    },
    label: {
        fontSize: FontSizes.xs,
        color: Colors.textSecondary,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: FontSizes.xs,
        color: Colors.textTertiary,
        marginTop: 2,
    },
});
