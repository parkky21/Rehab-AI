import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BorderRadius, Colors, FontSizes, FontWeights } from '../../constants/theme';

interface BadgeProps {
    label: string;
    variant?: 'primary' | 'success' | 'warning' | 'error' | 'info' | 'neutral';
    size?: 'sm' | 'md';
}

const variantColors = {
    primary: { bg: Colors.primary + '25', text: Colors.primaryLight },
    success: { bg: Colors.success + '25', text: Colors.successLight },
    warning: { bg: Colors.warning + '25', text: Colors.warningLight },
    error: { bg: Colors.error + '25', text: Colors.errorLight },
    info: { bg: Colors.info + '25', text: Colors.info },
    neutral: { bg: Colors.bgTertiary, text: Colors.textSecondary },
};

export default function Badge({ label, variant = 'primary', size = 'md' }: BadgeProps) {
    const colors = variantColors[variant];
    return (
        <View
            style={[
                styles.badge,
                { backgroundColor: colors.bg },
                size === 'sm' && styles.sm,
            ]}
        >
            <Text
                style={[
                    styles.text,
                    { color: colors.text },
                    size === 'sm' && styles.smText,
                ]}
            >
                {label}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    badge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: BorderRadius.full,
        alignSelf: 'flex-start',
    },
    sm: {
        paddingHorizontal: 8,
        paddingVertical: 2,
    },
    text: {
        fontSize: FontSizes.xs,
        fontWeight: FontWeights.semibold,
    },
    smText: {
        fontSize: 10,
    },
});
