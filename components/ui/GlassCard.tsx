import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { BorderRadius, Colors, Shadows } from '../../constants/theme';

interface GlassCardProps {
    children: React.ReactNode;
    style?: StyleProp<ViewStyle>;
    gradient?: boolean;
}

export default function GlassCard({ children, style, gradient = false }: GlassCardProps) {
    if (gradient) {
        return (
            <LinearGradient
                colors={Colors.gradientCard}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.card, style]}
            >
                {children}
            </LinearGradient>
        );
    }

    return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.bgGlass,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: Colors.border,
        padding: 16,
        ...Shadows.sm,
    },
});
