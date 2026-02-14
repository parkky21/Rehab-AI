import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Colors, FontSizes, FontWeights } from '../../constants/theme';

interface ProgressRingProps {
    progress: number; // 0 - 100
    size?: number;
    strokeWidth?: number;
    color?: string;
    bgColor?: string;
    label?: string;
    style?: ViewStyle;
}

export default function ProgressRing({
    progress,
    size = 80,
    strokeWidth = 8,
    color = Colors.primary,
    bgColor = Colors.bgTertiary,
    label,
    style,
}: ProgressRingProps) {
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const progressOffset = circumference - (progress / 100) * circumference;

    return (
        <View style={[styles.container, style]}>
            <Svg width={size} height={size} style={styles.svg}>
                <Circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke={bgColor}
                    strokeWidth={strokeWidth}
                    fill="none"
                />
                <Circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke={color}
                    strokeWidth={strokeWidth}
                    fill="none"
                    strokeDasharray={circumference}
                    strokeDashoffset={progressOffset}
                    strokeLinecap="round"
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                />
            </Svg>
            <View style={styles.labelContainer}>
                <Text style={[styles.value, { fontSize: size > 60 ? FontSizes.lg : FontSizes.sm }]}>
                    {Math.round(progress)}%
                </Text>
                {label && <Text style={styles.label}>{label}</Text>}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    svg: {
        position: 'absolute',
    },
    labelContainer: {
        alignItems: 'center',
    },
    value: {
        color: Colors.textPrimary,
        fontWeight: FontWeights.bold,
    },
    label: {
        fontSize: FontSizes.xs,
        color: Colors.textSecondary,
        marginTop: 2,
    },
});
