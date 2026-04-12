import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import DashboardScreen from '../screens/DashboardScreen';
import ClassroomScreen from '../screens/ClassroomScreen';
import StudentsScreen from '../screens/StudentsScreen';
import MaterialsScreen from '../screens/MaterialsScreen';
import AnnouncementsScreen from '../screens/AnnouncementsScreen';
import ResultsScreen from '../screens/ResultsScreen';
import SemesterCoursesScreen from '../screens/SemesterCoursesScreen';
import CalculatorScreen from '../screens/CalculatorScreen';
import HistoryScreen from '../screens/HistoryScreen';
import BacklogScreen from '../screens/BacklogScreen';
import { COLORS, FONTS } from '../constants/theme';
import { AuthContext } from '../context/AuthContext';
import LiquidGlassBox from '../components/LiquidGlassBox';

const Stack = createStackNavigator();

export default function AppNavigator({ onLogout }) {
    return (
        <AuthContext.Provider value={{ onLogout }}>
            <Stack.Navigator 
                initialRouteName="Dashboard"
                screenOptions={{
                    headerStyle: { backgroundColor: '#000', elevation: 0, shadowOpacity: 0 },
                    headerTitleStyle: { ...FONTS.h3, color: COLORS.white, fontWeight: '300' },
                    headerTintColor: COLORS.white,
                    headerBackTitleVisible: false,
                }}
            >
                <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ headerShown: false }} />
                <Stack.Screen name="Classroom" component={ClassroomScreen} options={{ headerShown: false }} />
                <Stack.Screen name="Students" component={StudentsScreen} options={{ headerShown: false }} />
                <Stack.Screen name="Materials" component={MaterialsScreen} options={{ headerShown: false }} />
                <Stack.Screen name="Announcements" component={AnnouncementsScreen} options={{ headerShown: false }} />
                <Stack.Screen name="Results" component={ResultsScreen} options={{ headerShown: false }} />
                <Stack.Screen name="SemesterCourses" component={SemesterCoursesScreen} options={{ headerShown: false }} />
                <Stack.Screen
                    name="Calculator"
                    component={CalculatorScreen}
                    options={{ headerShown: false }}
                />
                <Stack.Screen
                    name="History"
                    component={HistoryScreen}
                    options={{ headerShown: false }}
                />
                <Stack.Screen
                    name="Backlog"
                    component={BacklogScreen}
                    options={{ headerShown: false }}
                />
            </Stack.Navigator>
        </AuthContext.Provider>
    );
}

const headerTitleStyles = StyleSheet.create({
    titleWrap: {
        justifyContent: 'center',
        alignItems: 'center',
        width: '80%',
    },
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
    iconGlass: {
        width: 35,
        height: 35,
        marginRight: 20,
        padding: 2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconPlate: {
        width: 28,
        height: 28,
        borderRadius: 8,
        backgroundColor: 'rgba(255,255,255,0.92)',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        padding: 5,
    },
    iconImg: { width: 20, height: 20 },
    titleText: { color: COLORS.white, fontSize: 17, fontWeight: '500' },
});
