import React, { useEffect, useState, useCallback } from 'react';
import {
    View, Text, FlatList, StyleSheet, ActivityIndicator,
    TouchableOpacity
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getCourseWork, getStudentSubmissions } from '../services/classroomAPI';
import { COLORS, SIZES, FONTS } from '../constants/theme';
import LiquidGlassBox from '../components/LiquidGlassBox';
import ResultsIcon from '../components/ResultsIcon';
import { CardListSkeleton } from '../components/SkeletonLayouts';
import LiquidGlassButton from '../components/LiquidGlassButton';

function ResultCard({ assignment, submissions }) {
    const maxPoints = assignment.maxPoints || 0;
    const graded = submissions.filter(s => s.assignedGrade !== undefined && s.assignedGrade !== null);
    const totalStudents = submissions.length;

    // Calculate stats
    const avg = graded.length > 0
        ? (graded.reduce((sum, s) => sum + (s.assignedGrade || 0), 0) / graded.length).toFixed(1)
        : '—';
    const highest = graded.length > 0
        ? Math.max(...graded.map(s => s.assignedGrade || 0))
        : '—';
    const lowest = graded.length > 0
        ? Math.min(...graded.map(s => s.assignedGrade || 0))
        : '—';

    // Progress bar percentage
    const avgPercent = graded.length > 0 && maxPoints > 0
        ? (parseFloat(avg) / maxPoints) * 100
        : 0;

    return (
        <LiquidGlassBox style={styles.card}>
            <View style={styles.cardPadding}>
                <Text style={styles.cardTitle} numberOfLines={2}>{assignment.title}</Text>
                <Text style={styles.maxPoints}>Max Points Allowed: {maxPoints || '—'}</Text>

                {/* Progress bar */}
                {maxPoints > 0 && graded.length > 0 && (
                    <View style={styles.progressTrack}>
                        <View style={[styles.progressBar, {
                            width: `${Math.min(avgPercent, 100)}%`,
                            backgroundColor: 'rgba(255,255,255,0.2)',
                        }]} />
                    </View>
                )}

                <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>{avg}</Text>
                        <Text style={styles.statLabel}>Average</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>{highest}</Text>
                        <Text style={styles.statLabel}>Highest</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>{lowest}</Text>
                        <Text style={styles.statLabel}>Lowest</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>{graded.length}/{totalStudents}</Text>
                        <Text style={styles.statLabel}>Graded</Text>
                    </View>
                </View>
            </View>
        </LiquidGlassBox>
    );
}

export default function ResultsScreen({ route, navigation }) {
    const { courseId, courseName } = route.params;
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [overallAvg, setOverallAvg] = useState('—');

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const token = await AsyncStorage.getItem('accessToken');
            if (!token) return;

            const [cwRes, subRes] = await Promise.allSettled([
                getCourseWork(courseId),
                getStudentSubmissions(courseId),
            ]);

            const courseWork = cwRes.status === 'fulfilled'
                ? (cwRes.value.data.courseWork || []) : [];
            const allSubmissions = subRes.status === 'fulfilled'
                ? (subRes.value.data.studentSubmissions || []) : [];

            // Group submissions by courseWorkId
            const submissionMap = {};
            allSubmissions.forEach(sub => {
                const cwId = sub.courseWorkId;
                if (!submissionMap[cwId]) submissionMap[cwId] = [];
                submissionMap[cwId].push(sub);
            });

            // Build results
            const resultData = courseWork
                .map(cw => ({
                    assignment: cw,
                    submissions: submissionMap[cw.id] || [],
                }));

            setResults(resultData);

            // Calculate overall average percentage
            let totalAvgPct = 0;
            let countAvg = 0;
            resultData.forEach(({ assignment, submissions }) => {
                const graded = submissions.filter(s => s.assignedGrade !== undefined && s.assignedGrade !== null);
                if (graded.length > 0 && assignment.maxPoints > 0) {
                    const avg = graded.reduce((sum, s) => sum + (s.assignedGrade || 0), 0) / graded.length;
                    totalAvgPct += (avg / assignment.maxPoints) * 100;
                    countAvg++;
                }
            });
            setOverallAvg(countAvg > 0 ? `${(totalAvgPct / countAvg).toFixed(1)}%` : '—');
        } catch (e) {
            console.error('Results fetch error:', e);
        } finally {
            setLoading(false);
        }
    }, [courseId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <CardListSkeleton />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <FlatList
                data={results}
                keyExtractor={(item) => item.assignment.id}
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
                        <Text style={styles.screenTitle}>Performance</Text>
                        <Text style={styles.courseLabel}>{courseName}</Text>

                        <LiquidGlassBox style={styles.overallGlass}>
                            <View style={styles.overallItem}>
                                <Text style={styles.overallValue}>{results.length}</Text>
                                <Text style={styles.overallLabel}>TASKS</Text>
                            </View>
                            <View style={[styles.overallItem, { borderLeftWidth: 1, borderLeftColor: 'rgba(255,255,255,0.1)' }]}>
                                <Text style={styles.overallValue}>{overallAvg}</Text>
                                <Text style={styles.overallLabel}>CLASS AVG</Text>
                            </View>
                        </LiquidGlassBox>
                    </View>
                )}
                renderItem={({ item }) => (
                    <ResultCard
                        assignment={item.assignment}
                        submissions={item.submissions}
                    />
                )}
                onRefresh={fetchData}
                refreshing={loading}
                ListEmptyComponent={
                    !loading && (
                        <View style={styles.center}>
                            <ResultsIcon size={64} color="rgba(255,255,255,0.1)" style={{ marginBottom: 16 }} />
                            <Text style={styles.emptyText}>No graded assignments yet</Text>
                        </View>
                    )
                }
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: 'transparent' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
    loadingText: { ...FONTS.body, color: 'rgba(255,255,255,0.4)', marginTop: 12, fontWeight: '300' },
    header: { paddingHorizontal: 0, paddingTop: 48, alignItems: 'center', marginBottom: 20 },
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
        fontSize: 42,
        color: COLORS.white,
        fontWeight: '300',
        marginBottom: 8,
        textAlign: 'center',
    },
    courseLabel: { ...FONTS.caption, marginTop: 4, marginBottom: 24, color: 'rgba(255,255,255,0.4)', fontWeight: '300' },
    overallGlass: {
        flexDirection: 'row', 
        paddingVertical: 24,
        paddingHorizontal: 20,
        marginHorizontal: SIZES.padding,
        alignSelf: 'stretch',
        width: SIZES.width - (SIZES.padding * 2),
    },
    overallItem: { flex: 1, alignItems: 'center' },
    overallValue: { fontSize: 32, fontWeight: '300', color: COLORS.white },
    overallLabel: { fontSize: 9, color: 'rgba(255,255,255,0.4)', marginTop: 6, textTransform: 'uppercase', fontWeight: '300' },
    listContent: { paddingBottom: 40 },
    card: {
        marginHorizontal: SIZES.padding,
        marginBottom: 16, 
    },
    cardPadding: { padding: 24 },
    cardTitle: { ...FONTS.h3, color: COLORS.white, marginBottom: 8, fontWeight: '500' },
    maxPoints: { fontSize: 13, color: 'rgba(255,255,255,0.6)', marginBottom: 20, fontWeight: '400' },
    progressTrack: {
        height: 6, backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 3, marginBottom: 24, overflow: 'hidden',
    },
    progressBar: { height: '100%', borderRadius: 3 },
    statsRow: { flexDirection: 'row', justifyContent: 'space-between' },
    statItem: { alignItems: 'center', flex: 1 },
    statValue: { fontSize: 20, color: COLORS.white, fontWeight: '700' },
    statLabel: { fontSize: 10, color: 'rgba(255,255,255,0.6)', marginTop: 6, textTransform: 'uppercase', fontWeight: '500' },
    emptyIcon: { fontSize: 48, marginBottom: 16, opacity: 0.5 },
    emptyText: { ...FONTS.body, color: 'rgba(255,255,255,0.6)', textAlign: 'center', fontWeight: '400' },
});
