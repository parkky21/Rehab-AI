import { Tabs } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, FontSizes, FontWeights } from '../../constants/theme';

function TabIcon({ icon, label, focused }: { icon: string; label: string; focused: boolean }) {
    return (
        <View style={styles.tabItem}>
            <Text style={[styles.tabIcon, focused && styles.tabIconActive]}>{icon}</Text>
            <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>{label}</Text>
        </View>
    );
}

export default function PatientLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarStyle: styles.tabBar,
                tabBarShowLabel: false,
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    tabBarIcon: ({ focused }) => (
                        <TabIcon icon="🏠" label="Home" focused={focused} />
                    ),
                }}
            />
            <Tabs.Screen
                name="exercises"
                options={{
                    tabBarIcon: ({ focused }) => (
                        <TabIcon icon="🏋️" label="Exercises" focused={focused} />
                    ),
                }}
            />
            <Tabs.Screen
                name="progress"
                options={{
                    tabBarIcon: ({ focused }) => (
                        <TabIcon icon="📊" label="Progress" focused={focused} />
                    ),
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    tabBarIcon: ({ focused }) => (
                        <TabIcon icon="👤" label="Profile" focused={focused} />
                    ),
                }}
            />
            <Tabs.Screen
                name="exercise/[id]"
                options={{ href: null }}
            />
            <Tabs.Screen
                name="session"
                options={{ href: null }}
            />
            <Tabs.Screen
                name="report/[id]"
                options={{ href: null }}
            />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    tabBar: {
        backgroundColor: Colors.bgSecondary,
        borderTopColor: Colors.border,
        borderTopWidth: 1,
        height: 80,
        paddingBottom: 20,
        paddingTop: 8,
    },
    tabItem: {
        alignItems: 'center',
        gap: 2,
    },
    tabIcon: {
        fontSize: 22,
        opacity: 0.5,
    },
    tabIconActive: {
        opacity: 1,
    },
    tabLabel: {
        fontSize: FontSizes.xs,
        color: Colors.textTertiary,
        fontWeight: FontWeights.medium,
    },
    tabLabelActive: {
        color: Colors.primaryLight,
        fontWeight: FontWeights.semibold,
    },
});
