import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { Colors, FontSizes, FontWeights } from '../constants/theme';
import { calculateAngle, Landmark } from '../utils/poseDetection';

// MediaPipe landmark indices
const LANDMARK_INDEX = {
    LEFT_SHOULDER: 11,
    RIGHT_SHOULDER: 12,
    LEFT_ELBOW: 13,
    RIGHT_ELBOW: 14,
    LEFT_WRIST: 15,
    RIGHT_WRIST: 16,
    LEFT_HIP: 23,
    RIGHT_HIP: 24,
    LEFT_KNEE: 25,
    RIGHT_KNEE: 26,
    LEFT_ANKLE: 27,
    RIGHT_ANKLE: 28,
};

interface PoseLandmark {
    i: number;
    x: number;
    y: number;
    z: number;
    v: number;
}

interface PoseCameraProps {
    /** Indices of the 3 landmarks to calculate angle at [A, B, C] → angle at B */
    landmarks: [number, number, number];
    /** Called each frame with the calculated angle and whether pose is detected */
    onAngleUpdate: (angle: number, detected: boolean) => void;
    /** Called when MediaPipe encounters an error */
    onError?: (message: string) => void;
    /** Whether detection is active */
    active: boolean;
}

const MEDIAPIPE_HTML = require('../assets/mediapipe.html');

export default function PoseCamera({
    landmarks,
    onAngleUpdate,
    onError,
    active,
}: PoseCameraProps) {
    const webViewRef = useRef<WebView>(null);
    const [loading, setLoading] = useState(true);
    const lastActiveRef = useRef(active);

    // Send pause/resume to WebView when active changes
    useEffect(() => {
        if (lastActiveRef.current !== active) {
            lastActiveRef.current = active;
            if (webViewRef.current) {
                const msg = JSON.stringify({ type: active ? 'resume' : 'pause' });
                webViewRef.current.postMessage(msg);
            }
        }
    }, [active]);

    // Cleanup: stop camera on unmount
    useEffect(() => {
        return () => {
            if (webViewRef.current) {
                const msg = JSON.stringify({ type: 'stop' });
                webViewRef.current.postMessage(msg);
            }
        };
    }, []);

    const handleMessage = useCallback(
        (event: WebViewMessageEvent) => {
            try {
                const msg = JSON.parse(event.nativeEvent.data);

                if (msg.type === 'landmarks' && msg.data) {
                    const allLandmarks: PoseLandmark[] = msg.data;
                    const [idxA, idxB, idxC] = landmarks;

                    const lmA = allLandmarks.find((l) => l.i === idxA);
                    const lmB = allLandmarks.find((l) => l.i === idxB);
                    const lmC = allLandmarks.find((l) => l.i === idxC);

                    if (
                        lmA && lmB && lmC &&
                        lmA.v > 0.5 && lmB.v > 0.5 && lmC.v > 0.5
                    ) {
                        const a: Landmark = { x: lmA.x, y: lmA.y, z: lmA.z, visibility: lmA.v };
                        const b: Landmark = { x: lmB.x, y: lmB.y, z: lmB.z, visibility: lmB.v };
                        const c: Landmark = { x: lmC.x, y: lmC.y, z: lmC.z, visibility: lmC.v };

                        const angle = calculateAngle(a, b, c);
                        onAngleUpdate(angle, true);
                    } else {
                        onAngleUpdate(0, false);
                    }

                    // Hide loading after first successful detection
                    if (loading) setLoading(false);
                } else if (msg.type === 'no_pose') {
                    onAngleUpdate(0, false);
                    if (loading) setLoading(false);
                } else if (msg.type === 'error') {
                    onError?.(msg.message || 'MediaPipe error');
                    setLoading(false);
                }
            } catch (e) {
                // JSON parse errors silently ignored
            }
        },
        [landmarks, onAngleUpdate, onError, loading]
    );

    return (
        <View style={styles.container}>
            <WebView
                ref={webViewRef}
                source={MEDIAPIPE_HTML}
                style={styles.webview}
                originWhitelist={['*']}
                allowsInlineMediaPlayback={true}
                mediaPlaybackRequiresUserAction={false}
                mediaCapturePermissionGrantType="grant"
                javaScriptEnabled={true}
                domStorageEnabled={true}
                onMessage={handleMessage}
                onLoad={() => {
                    // WebView loaded, MediaPipe is initializing
                }}
                // Permissions for camera access
                allowsFullscreenVideo={false}
                scrollEnabled={false}
                bounces={false}
                overScrollMode="never"
            />

            {loading && (
                <View style={styles.loadingOverlay}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                    <Text style={styles.loadingText}>Loading AI Pose Model...</Text>
                    <Text style={styles.loadingSubtext}>This may take a moment on first use</Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    webview: {
        flex: 1,
        backgroundColor: 'transparent',
    },
    loadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 12,
    },
    loadingText: {
        color: Colors.textPrimary,
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
        marginTop: 8,
    },
    loadingSubtext: {
        color: Colors.textTertiary,
        fontSize: FontSizes.sm,
    },
});
