import React, { useEffect, useState, useMemo } from 'react';
import {
    View, Text, StyleSheet, ActivityIndicator, TouchableOpacity,
    StatusBar, Alert, FlatList, Image,
    Platform, UIManager
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getCourses } from '../services/classroomAPI';
import { signOut } from '../services/googleAuth';
import { COLORS, SIZES, FONTS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { getAcademicHistory } from '../services/storageService';
import ResultAnalyzerNative from '../components/ResultAnalyzerNative';
import LiquidGlassBox from '../components/LiquidGlassBox';
import BacklogIcon from '../components/BacklogIcon';
import { DashboardSkeleton } from '../components/SkeletonLayouts';
import LiquidGlassButton from '../components/LiquidGlassButton';



// Used for semester detail screen accents; dashboard cards are monochrome white
const SEM_COLORS = [
    '#60A5FA',
    '#34D399',
    '#FBBF24',
    '#F87171',
    '#A78BFA',
    '#FB923C',
    '#2DD4BF',
    '#94A3B8',
];

// Group courses into semesters (Dec–May / Jun–Nov) and number them 1st, 2nd, 3rd...
function groupCoursesByPeriod(courses) {
    const buckets = {};

    courses.forEach(course => {
        const created = course.creationTime ? new Date(course.creationTime) : null;
        let key;

        if (!created || isNaN(created.getTime())) {
            key = 'unknown';
        } else {
            let year = created.getFullYear();
            const month = created.getMonth();

            if (month === 11) {
                key = `${year + 1}-H1`;
            } else if (month <= 4) {
                key = `${year}-H1`;
            } else {
                key = `${year}-H2`;
            }
        }

        if (!buckets[key]) {
            buckets[key] = { key, courses: [], sortKey: created ? created.getTime() : 0 };
        }
        buckets[key].courses.push(course);
    });

    const sorted = Object.values(buckets)
        .filter(b => b.key !== 'unknown')
        .sort((a, b) => a.sortKey - b.sortKey);

    const ordinal = (n) => {
        const s = ['th', 'st', 'nd', 'rd'];
        const v = n % 100;
        return n + (s[(v - 20) % 10] || s[v] || s[0]);
    };

    const sections = sorted.map((bucket, index) => {
        const semNum = index + 1;
        const [year, half] = bucket.key.split('-');
        const range = half === 'H1' ? 'Dec – May' : 'Jun – Nov';

        return {
            id: bucket.key,
            semLabel: `${ordinal(semNum)} Semester`,
            range: `${range} ${year}`,
            count: bucket.courses.length,
            color: SEM_COLORS[index % SEM_COLORS.length],
            courses: bucket.courses.sort((a, b) =>
                new Date(b.creationTime || 0) - new Date(a.creationTime || 0)
            ),
        };
    });

    const unknown = buckets['unknown'];
    if (unknown) {
        sections.push({
            id: 'unknown',
            semLabel: 'Other',
            range: 'Unknown period',
            count: unknown.courses.length,
            color: '#95a5a6',
            courses: unknown.courses,
        });
    }

    // Return reversed so newest semesters are at top of grid
    return sections.reverse();
}

// --- Semester Grid Card ---
function SemesterCard({ semester, onPress }) {
    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.8}
            style={styles.boxWrapper}
        >
            <LiquidGlassBox style={styles.boxCard}>
                <View style={styles.boxIcon}>
                    <Text style={styles.boxIconText}>
                        {semester.semLabel.replace(' Semester', '')}
                    </Text>
                </View>
                <Text style={styles.boxTitle}>{semester.semLabel}</Text>
                <Text style={styles.boxRange}>{semester.range}</Text>
                <View style={styles.boxFooter}>
                    <Text style={styles.boxCount}>
                        {semester.count} {semester.count === 1 ? 'Course' : 'Courses'}
                    </Text>
                </View>
            </LiquidGlassBox>
        </TouchableOpacity>
    );
}

// --- Dashboard Header Component ---
function DashboardHeader({ courses, semesters, history, onSignOut, navigation }) {
    return (
        <View style={styles.header}>
            <View style={styles.headerRow}>
                <View>
                    <Text style={styles.greeting}>Good Day!</Text>
                    <Text style={styles.title}>My Dashboard</Text>
                </View>
                <LiquidGlassButton 
                    onPress={onSignOut} 
                    radius={16}
                    style={styles.signOutBtn}
                >
                    <Text style={styles.signOutText}>Sign Out</Text>
                </LiquidGlassButton>
            </View>

            <LiquidGlassBox style={styles.statsContainer}>
                <View style={styles.statBox}>
                    <Text style={styles.statValue}>{courses.length}</Text>
                    <Text style={styles.statLabel}>Total Courses</Text>
                </View>
                <View style={[styles.statBox, { borderLeftWidth: 1, borderLeftColor: 'rgba(255,255,255,0.1)' }]}>
                    <Text style={styles.statValue}>{semesters.length}</Text>
                    <Text style={styles.statLabel}>Semesters</Text>
                </View>
            </LiquidGlassBox>

            <ResultAnalyzerNative data={history.map(h => ({ semester: h.semesterName, cgpa: h.sgpa }))} />

            <Text style={styles.gridTitle}>Academic Tools</Text>
            <View style={styles.toolsRow}>
                <TouchableOpacity
                    style={styles.toolWrapper}
                    onPress={() => navigation.navigate('Calculator')}
                >
                    <LiquidGlassBox radius={48} style={styles.toolCardLikeSgpa}>
                        <LiquidGlassBox radius={32} style={styles.toolIconGlass}>
                            <View style={styles.toolIconPlate}>
                                <Image
                                    source={require('../../assets/calculator-tool.png')}
                                    style={styles.toolIconImg}
                                    resizeMode="contain"
                                />
                            </View>
                        </LiquidGlassBox>
                        <Text style={styles.toolTitle}>Calculator</Text>
                        <Text style={styles.toolSub}>SGPA/CGPA</Text>
                    </LiquidGlassBox>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.toolWrapper}
                    onPress={() => navigation.navigate('History')}
                >
                    <LiquidGlassBox radius={48} style={styles.toolCardLikeSgpa}>
                        <LiquidGlassBox radius={32} style={styles.toolIconGlass}>
                            <View style={styles.toolIconPlate}>
                                <Image
                                    source={require('../../assets/history-tool.png')}
                                    style={styles.toolIconImg}
                                    resizeMode="contain"
                                />
                            </View>
                        </LiquidGlassBox>
                        <Text style={styles.toolTitle}>History</Text>
                        <Text style={styles.toolSub}>Academic Record</Text>
                    </LiquidGlassBox>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.toolWrapper}
                    onPress={() => navigation.navigate('Backlog')}
                >
                    <LiquidGlassBox radius={48} style={styles.toolCardLikeSgpa}>
                        <LiquidGlassBox radius={32} style={styles.toolIconGlass}>
                            <View style={styles.toolIconPlate}>
                                <BacklogIcon size={40} color="#000" />
                            </View>
                        </LiquidGlassBox>
                        <Text style={styles.toolTitle}>Backlogs</Text>
                        <Text style={styles.toolSub}>Track F Grades</Text>
                    </LiquidGlassBox>
                </TouchableOpacity>
            </View>
            <View style={styles.divider} />

            <Text style={styles.gridTitleSemesters}>Academic Semesters</Text>
        </View>
    );
}

// --- Main Screen ---
export default function DashboardScreen({ navigation }) {
    const insets = useSafeAreaInsets();
    const { onLogout } = useAuth();
    const [courses, setCourses] = useState([]);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    const semesters = useMemo(() => groupCoursesByPeriod(courses), [courses]);

    const fetchCourses = async () => {
        try {
            setLoading(true);
            const token = await AsyncStorage.getItem('accessToken');
            if (!token) return;

            const [coursesRes, historyRes] = await Promise.all([
                getCourses(),
                getAcademicHistory()
            ]);

            setCourses(coursesRes.data.courses || []);
            setHistory(historyRes || []);
        } catch (e) {
            console.error('Error fetching dashboard data:', e);
            if (e.response && e.response.status === 401) {
                await AsyncStorage.removeItem('accessToken');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCourses();
    }, []);

    const handleSignOut = async () => {
        Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Sign Out', style: 'destructive',
                onPress: async () => {
                    try { await signOut(); } catch (_) { }
                    await AsyncStorage.removeItem('accessToken');
                    if (onLogout) onLogout();
                }
            }
        ]);
    };

    if (loading && courses.length === 0) {
        return (
            <SafeAreaView style={styles.container}>
                <DashboardSkeleton />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
            <StatusBar barStyle="light-content" backgroundColor="#000" />
            <FlatList
                style={styles.list}
                data={semesters}
                keyExtractor={(item) => item.id}
                numColumns={2}
                ListHeaderComponent={
                    <DashboardHeader
                        courses={courses}
                        semesters={semesters}
                        history={history}
                        onSignOut={handleSignOut}
                        navigation={navigation}
                    />
                }
                columnWrapperStyle={styles.columnWrapper}
                contentContainerStyle={[
                    styles.scrollContent,
                    { paddingBottom: Math.max(insets.bottom, 12) + 24 },
                ]}
                showsVerticalScrollIndicator
                keyboardShouldPersistTaps="handled"
                renderItem={({ item }) => (
                    <SemesterCard
                        semester={item}
                        onPress={() => navigation.navigate('SemesterCourses', {
                            semesterName: item.semLabel,
                            courses: item.courses,
                            color: item.color
                        })}
                    />
                )}
                onRefresh={fetchCourses}
                refreshing={loading}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: 'transparent' },
    list: { flex: 1 },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    scrollContent: {
        flexGrow: 1,
    },
    columnWrapper: {
        justifyContent: 'space-between',
        paddingHorizontal: SIZES.padding - 8, // Offset the marginHorizontal of boxWrapper
    },

    // Header
    header: { padding: SIZES.padding, paddingBottom: 0 },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
    greeting: { ...FONTS.body, color: COLORS.white, opacity: 0.6, fontWeight: '300' },
    title: { ...FONTS.h1, color: COLORS.white, fontWeight: '300' },
    signOutBtn: {
        paddingHorizontal: 20, 
        paddingVertical: 12,
    },
    signOutText: { ...FONTS.caption, color: COLORS.white, fontWeight: '300' },
    statsContainer: {
        flexDirection: 'row',
        paddingVertical: 24,
        paddingHorizontal: SIZES.padding,
        marginBottom: 24,
    },
    statBox: { flex: 1, alignItems: 'center' },
    statValue: { ...FONTS.h2, color: COLORS.white, fontSize: 32, fontWeight: '300' },
    statLabel: { ...FONTS.caption, color: 'rgba(255,255,255,0.5)', fontWeight: '300', textTransform: 'uppercase', marginTop: 4 },
    gridTitle: { ...FONTS.h2, color: COLORS.white, marginBottom: 20, marginLeft: 4, fontWeight: '300' },
    gridTitleSemesters: {
        ...FONTS.h2,
        color: COLORS.white,
        marginLeft: 4,
        marginTop: 4,
        marginBottom: 10,
        fontWeight: '300',
    },
    toolsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 8,
        gap: 12,
    },
    divider: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: 'rgba(255,255,255,0.12)',
        marginTop: 8,
        marginBottom: 6,
    },
    toolWrapper: { width: '48%', marginBottom: 12 },
    /** Matches CalculatorScreen SGPA card: large radius + centered content */
    toolCardLikeSgpa: {
        width: '100%',
        paddingVertical: 40,
        paddingHorizontal: SIZES.padding,
        alignItems: 'center',
        justifyContent: 'center',
    },
    toolIconGlass: {
        width: 100,
        height: 100,
        marginBottom: 5,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 5,
    },
    toolIconPlate: {
        width: 76,
        height: 76,
        borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.92)',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    toolIconImg: { width: 52, height: 52 },
    toolTitle: { ...FONTS.h3, fontWeight: '300', color: COLORS.white },
    toolSub: { fontSize: 10, color: 'rgba(255,255,255,0.5)', marginTop: 6, fontWeight: '300', textTransform: 'uppercase' },

    // Grid Box Card
    boxWrapper: { flex: 1, marginBottom: 16, marginHorizontal: 8 },
    boxCard: {
        width: '100%',
        paddingVertical: 28,
        paddingHorizontal: SIZES.padding,
        alignItems: 'center',
    },
    boxIcon: {
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.22)',
        backgroundColor: 'rgba(255,255,255,0.06)',
    },
    boxIconText: { fontSize: 13, fontWeight: '300', color: COLORS.white },
    boxTitle: { ...FONTS.h3, color: COLORS.white, textAlign: 'center', fontSize: 15, fontWeight: '300' },
    boxRange: {
        ...FONTS.caption,
        color: COLORS.white,
        marginTop: 8,
        fontSize: 10,
        textAlign: 'center',
        fontWeight: '300',
    },
    boxFooter: {
        marginTop: 20,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.18)',
        width: '80%',
        alignItems: 'center',
    },
    boxCount: { fontSize: 12, fontWeight: '300', color: COLORS.white },
});