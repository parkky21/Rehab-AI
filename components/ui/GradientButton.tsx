import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TextStyle,
    TouchableOpacity,
    ViewStyle,
} from 'react-native';
import { BorderRadius, Colors, FontSizes, FontWeights, Shadows } from '../../constants/theme';

interface GradientButtonProps {
    title: string;
    onPress: () => void;
    colors?: readonly [string, string, ...string[]];
    style?: ViewStyle;
    textStyle?: TextStyle;
    disabled?: boolean;
    loading?: boolean;
    variant?: 'primary' | 'accent' | 'outline' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    icon?: React.ReactNode;
}

export default function GradientButton({
    title,
    onPress,
    colors,
    style,
    textStyle,
    disabled = false,
    loading = false,
    variant = 'primary',
    size = 'md',
    icon,
}: GradientButtonProps) {
    const sizeStyles = {
        sm: { paddingVertical: 8, paddingHorizontal: 16 },
        md: { paddingVertical: 14, paddingHorizontal: 24 },
        lg: { paddingVertical: 18, paddingHorizontal: 32 },
    };

    const fontSizes = {
        sm: FontSizes.sm,
        md: FontSizes.md,
        lg: FontSizes.lg,
    };

    if (variant === 'outline') {
        return (
            <TouchableOpacity
                onPress={onPress}
                disabled={disabled || loading}
                activeOpacity={0.7}
                style={[
                    styles.outlineButton,
                    sizeStyles[size],
                    disabled && styles.disabled,
                    style,
                ]}
            >
                {icon}
                <Text
                    style={[
                        styles.outlineText,
                        { fontSize: fontSizes[size] },
                        textStyle,
                    ]}
                >
                    {title}
                </Text>
            </TouchableOpacity>
        );
    }

    if (variant === 'ghost') {
        return (
            <TouchableOpacity
                onPress={onPress}
                disabled={disabled || loading}
                activeOpacity={0.7}
                style={[styles.ghostButton, sizeStyles[size], style]}
            >
                {icon}
                <Text
                    style={[
                        styles.ghostText,
                        { fontSize: fontSizes[size] },
                        textStyle,
                    ]}
                >
                    {title}
                </Text>
            </TouchableOpacity>
        );
    }

    const gradientColors =
        colors ||
        (variant === 'accent' ? Colors.gradientAccent : Colors.gradientPrimary);

    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={disabled || loading}
            activeOpacity={0.8}
            style={[disabled && styles.disabled, style]}
        >
            <LinearGradient
                colors={gradientColors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.gradient, sizeStyles[size], { borderRadius: BorderRadius.lg }]}
            >
                {loading ? (
                    <ActivityIndicator color={Colors.white} size="small" />
                ) : (
                    <>
                        {icon}
                        <Text
                            style={[
                                styles.text,
                                { fontSize: fontSizes[size] },
                                textStyle,
                            ]}
                        >
                            {title}
                        </Text>
                    </>
                )}
            </LinearGradient>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    gradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: BorderRadius.lg,
        gap: 8,
        ...Shadows.md,
    },
    text: {
        color: Colors.white,
        fontWeight: FontWeights.semibold,
        textAlign: 'center',
    },
    outlineButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: BorderRadius.lg,
        borderWidth: 1.5,
        borderColor: Colors.primary,
        gap: 8,
    },
    outlineText: {
        color: Colors.primary,
        fontWeight: FontWeights.semibold,
        textAlign: 'center',
    },
    ghostButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    ghostText: {
        color: Colors.textSecondary,
        fontWeight: FontWeights.medium,
        textAlign: 'center',
    },
    disabled: {
        opacity: 0.5,
    },
});
