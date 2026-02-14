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

export default function DoctorLayout() {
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
                name="patients"
                options={{
                    tabBarIcon: ({ focused }) => (
                        <TabIcon icon="👥" label="Patients" focused={focused} />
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
                name="patient/[id]"
                options={{
                    href: null,
                }}
            />
            <Tabs.Screen
                name="assign-exercise"
                options={{
                    href: null,
                }}
            />
            <Tabs.Screen
                name="feedback"
                options={{
                    href: null,
                }}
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
