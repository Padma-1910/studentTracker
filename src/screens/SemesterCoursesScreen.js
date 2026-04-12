import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SIZES, FONTS, COLORS } from '../constants/theme';
import LiquidGlassBox from '../components/LiquidGlassBox';
import LiquidGlassButton from '../components/LiquidGlassButton';

export default function SemesterCoursesScreen({ route, navigation }) {
    const { semesterName, courses, color } = route.params;

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#000" />
            <FlatList
                data={courses}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                ListHeaderComponent={() => (
                    <View style={styles.header}>
                        <LiquidGlassButton 
                            onPress={() => navigation.goBack()} 
                            radius={22}
                            style={styles.backBtn}
                        >
                            <Text style={styles.backBtnText}>←</Text>
                        </LiquidGlassButton>
                        <Text style={styles.screenTitle}>Semester Courses</Text>
                        <LiquidGlassBox radius={16} style={styles.headerBadge}>
                            <Text style={styles.headerBadgeText}>{semesterName}</Text>
                        </LiquidGlassBox>
                        <Text style={styles.headerSubtitle}>{courses.length} courses in this period</Text>
                    </View>
                )}
                renderItem={({ item }) => {
                    const created = item.creationTime ? new Date(item.creationTime) : null;
                    const dateLabel = created
                        ? created.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                        : '';

                    return (
                        <TouchableOpacity
                            onPress={() => navigation.navigate('Classroom', { courseId: item.id, courseName: item.name })}
                            activeOpacity={0.7}
                            style={{ marginBottom: 16, marginHorizontal: SIZES.padding }}
                        >
                            <LiquidGlassBox style={styles.card}>
                                <View style={styles.cardIndicator} />
                                <View style={styles.cardBody}>
                                    <Text style={styles.courseName}>{item.name}</Text>
                                    <Text style={styles.courseSection}>{item.section || 'No Section'}</Text>
                                    {dateLabel ? (
                                        <Text style={styles.courseDate}>Created: {dateLabel}</Text>
                                    ) : null}
                                </View>
                                <Text style={styles.arrow}>→</Text>
                            </LiquidGlassBox>
                        </TouchableOpacity>
                    );
                }}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: 'transparent' },
    header: { 
        paddingHorizontal: SIZES.padding,
        paddingTop: 48,
        alignItems: 'center',
    },
    backBtn: {
        width: 44,
        height: 44,
        marginTop: 6,
    },
    backBtnText: {
        color: COLORS.white,
        fontSize: 24,
        fontWeight: '300',
    },
    screenTitle: {
        fontSize: 42,
        color: COLORS.white,
        fontWeight: '300',
        marginBottom: 24,
        textAlign: 'center',
    },
    headerBadge: { 
        alignSelf: 'center', 
        paddingHorizontal: 16, 
        paddingVertical: 8, 
        marginBottom: 12,
    },
    headerBadgeText: { fontSize: 13, fontWeight: '300', textTransform: 'uppercase', color: COLORS.white },
    headerSubtitle: { ...FONTS.body, color: 'rgba(255,255,255,0.4)', marginTop: 8, fontWeight: '300', marginBottom: 20 },
    listContent: { paddingBottom: 24 },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 20,
        paddingHorizontal: SIZES.padding,
    },
    cardIndicator: { width: 4, height: '40%', borderRadius: 2, opacity: 1, backgroundColor: 'rgba(255, 255, 255, 1)' },
    cardBody: { flex: 1, marginLeft: 20 },
    courseName: { ...FONTS.h3, color: COLORS.white, fontWeight: '300' },
    courseSection: { ...FONTS.caption, color: 'rgba(255,255,255,0.4)', marginTop: 6, fontWeight: '300' },
    courseDate: { ...FONTS.caption, color: 'rgba(255, 255, 255, 0.4)', marginTop: 10, fontSize: 11, fontWeight: '300' },
    arrow: { fontSize: 20, color: COLORS.textSecondary, opacity: 0.5, marginLeft: 8 },
});
