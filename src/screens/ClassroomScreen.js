import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SIZES, FONTS } from '../constants/theme';
import LiquidGlassBox from '../components/LiquidGlassBox';
import AnnouncementsIcon from '../components/AnnouncementsIcon';
import MaterialsIcon from '../components/MaterialsIcon';
import ResultsIcon from '../components/ResultsIcon';
import LiquidGlassButton from '../components/LiquidGlassButton';

export default function ClassroomScreen({ route, navigation }) {
    const { courseId, courseName } = route.params;

    const MenuButton = ({ title, subtitle, icon, onPress }) => (
        <TouchableOpacity 
            onPress={onPress}
            activeOpacity={0.8}
            style={styles.menuButtonWrapper}
        >
            <LiquidGlassBox style={styles.menuButtonGlass}>
                <View style={styles.menuInfo}>
                    <Text style={styles.menuTitle}>{title}</Text>
                    <Text style={styles.menuSubtitle}>{subtitle}</Text>
                </View>
                <View style={styles.menuIconContainer}>
                    <Text style={styles.menuIcon}>{icon}</Text>
                </View>
            </LiquidGlassBox>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.header}>
                    <LiquidGlassButton 
                        onPress={() => navigation.goBack()} 
                        radius={22}
                        style={styles.backBtn}
                    >
                        <Text style={styles.backBtnText}>←</Text>
                    </LiquidGlassButton>
                    <Text style={styles.screenTitle} numberOfLines={2}>{courseName}</Text>
                    <Text style={styles.courseLabel}>Course Overview</Text>
                </View>

                <View style={styles.menuContainer}>


                    <MenuButton 
                        title="Materials & Assignments" 
                        subtitle="Coursework & study materials"
                        icon={<MaterialsIcon size={20} color={COLORS.white} />}
                        onPress={() => navigation.navigate('Materials', { courseId, courseName })}
                    />

                    <MenuButton 
                        title="Announcements" 
                        subtitle="Class updates & teacher posts"
                        icon={<AnnouncementsIcon size={20} color={COLORS.white} />}
                        onPress={() => navigation.navigate('Announcements', { courseId, courseName })}
                    />

                    <MenuButton 
                        title="Results" 
                        subtitle="Grades & assignment scores"
                        icon={<ResultsIcon size={20} color={COLORS.white} />}
                        onPress={() => navigation.navigate('Results', { courseId, courseName })}
                    />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: 'transparent' },
    content: { padding: SIZES.padding, paddingBottom: 40 },
    header: { paddingHorizontal: 0, paddingTop: 48, alignItems: 'center', marginBottom: 32 },
    backBtn: {
        width: 44,
        height: 44,
    },
    backBtnText: {
        color: COLORS.white,
        fontSize: 24,
        fontWeight: '300',
    },
    screenTitle: {
        fontSize: 32,
        lineHeight: 40,
        color: COLORS.white,
        fontWeight: '300',
        marginBottom: 8,
        textAlign: 'center',
        paddingHorizontal: 60,
    },
    courseLabel: { ...FONTS.caption, textTransform: 'uppercase', letterSpacing: 1, color: 'rgba(255,255,255,0.4)' },
    menuContainer: { width: '100%' },
    menuButtonWrapper: { 
        marginBottom: 20,
    },
    menuButtonGlass: {
        paddingVertical: 24,
        paddingHorizontal: 24,
        flexDirection: 'row',
        alignItems: 'center',
    },
    menuInfo: { flex: 1 },
    menuTitle: { ...FONTS.h3, color: COLORS.white, fontWeight: '400' },
    menuSubtitle: { ...FONTS.caption, marginTop: 6, color: 'rgba(255,255,255,0.5)', fontWeight: '300' },
    menuIconContainer: {
        width: 50,
        height: 50,
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    menuIcon: { fontSize: 24 }
});
