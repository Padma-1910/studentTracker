import React, { useEffect, useState, useCallback } from 'react';
import {
    View, Text, StyleSheet, FlatList, TouchableOpacity,
    SafeAreaView, ActivityIndicator, Alert, StatusBar
} from 'react-native';
import { getAcademicHistory, deleteSemesterResult } from '../services/storageService';
import LiquidGlassBox from '../components/LiquidGlassBox';
import { COLORS, SIZES, FONTS } from '../constants/theme';
import { CardListSkeleton } from '../components/SkeletonLayouts';
import LiquidGlassButton from '../components/LiquidGlassButton';

function HistoryCard({ item, onDelete }) {
    const [expanded, setExpanded] = useState(false);

    return (
        <LiquidGlassBox style={styles.card}>
            <TouchableOpacity
                onPress={() => setExpanded(!expanded)}
                style={styles.cardHeader}
                activeOpacity={0.7}
            >
                <View style={styles.headerInfo}>
                    <Text style={styles.semName}>{item.semesterName}</Text>
                    <Text style={styles.dateText}>{new Date(item.date).toLocaleDateString()}</Text>
                </View>
                <View style={styles.sgpaBadge}>
                    <Text style={styles.sgpaText}>{item.sgpa.toFixed(2)}</Text>
                    <Text style={styles.sgpaLabel}>SGPA</Text>
                </View>
            </TouchableOpacity>

            {expanded && (
                <View style={styles.details}>
                    {item.subjects.map((s, i) => (
                        <View key={i} style={styles.subjectRow}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.subName}>{s.name || 'Unnamed'}</Text>
                                <Text style={styles.subMeta}>{s.credits} Credits • {s.marks}/100</Text>
                            </View>
                            <Text style={styles.subGrade}>{s.grade}</Text>
                        </View>
                    ))}
                    <TouchableOpacity
                        style={styles.deleteLink}
                        onPress={() => onDelete(item.id)}
                    >
                        <Text style={styles.deleteLinkText}>Delete Record</Text>
                    </TouchableOpacity>
                </View>
            )}
        </LiquidGlassBox>
    );
}

export default function HistoryScreen({ navigation }) {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cgpa, setCgpa] = useState('0.00');

    const loadHistory = useCallback(async () => {
        setLoading(true);
        const data = await getAcademicHistory();
        setHistory(data.reverse()); // Newest first

        // Calculate CGPA
        let totalWeightedPoints = 0;
        let totalCredits = 0;

        data.forEach(sem => {
            sem.subjects.forEach(s => {
                const credit = parseFloat(s.credits) || 0;
                totalWeightedPoints += credit * s.point;
                totalCredits += credit;
            });
        });

        if (totalCredits > 0) {
            setCgpa((totalWeightedPoints / totalCredits).toFixed(2));
        } else {
            setCgpa('0.00');
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        loadHistory();
    }, [loadHistory]);

    const handleDelete = (id) => {
        Alert.alert('Delete Record', 'Are you sure you want to remove this semester result?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    await deleteSemesterResult(id);
                    loadHistory();
                }
            }
        ]);
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <CardListSkeleton />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <FlatList
                data={history}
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
                        <Text style={styles.screenTitle}>Academic History</Text>
                        <LiquidGlassBox style={styles.cgpaCard}>
                            <Text style={styles.cgpaLabel}>Cumulative GPA (CGPA)</Text>
                            <Text style={styles.cgpaValue}>{cgpa}</Text>
                            <View style={styles.cgpaStatus}>
                                <Text style={styles.statusText}>
                                    Total Credits: {history.reduce((sum, sem) => sum + sem.totalCredits, 0)}
                                </Text>
                            </View>
                        </LiquidGlassBox>
                        <Text style={styles.subTitle}>Semester History</Text>
                    </View>
                )}
                renderItem={({ item }) => (
                    <HistoryCard item={item} onDelete={handleDelete} />
                )}
                ListEmptyComponent={() => (
                    <View style={styles.center}>
                        <Text style={{ fontSize: 40, marginBottom: 16 }}>📜</Text>
                        <Text style={styles.emptyText}>No results saved yet.</Text>
                        <Text style={styles.emptyHint}>Use the Calculator to add your first semester!</Text>
                    </View>
                )}
                onRefresh={loadHistory}
                refreshing={loading}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: 'transparent' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
    listContent: { paddingBottom: 40 },
    header: {
        paddingHorizontal: SIZES.padding,
        paddingTop: 48,
        alignItems: 'flex-start',
    },
    backBtn: {
        width: 44,
        height: 44,
        marginTop: 6, // Slightly lowered for alignment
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
        textAlign: 'left',
        paddingLeft: 52, // Space for the back button
    },
    cgpaCard: {
        padding: 40,
        borderRadius: 48,
        alignItems: 'center',
        marginBottom: 30,
        width: '100%',
    },
    cgpaLabel: { color: 'rgba(255,255,255,0.4)', ...FONTS.body, fontWeight: '300', textTransform: 'uppercase', fontSize: 13 },
    cgpaValue: { color: COLORS.white, fontSize: 72, fontWeight: '300', marginTop: 12 },
    cgpaStatus: { backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 24, marginTop: 16 },
    statusText: { color: 'rgba(255,255,255,0.6)', fontSize: 14, fontWeight: '300' },
    subTitle: { ...FONTS.h2, color: COLORS.white, fontSize: 26, fontWeight: '300', alignSelf: 'flex-start' },
    card: {
        marginHorizontal: SIZES.padding,
        marginBottom: 16,
        borderRadius: 36,
        overflow: 'hidden',
    },
    cardHeader: { flexDirection: 'row', padding: 24, alignItems: 'center', justifyContent: 'space-between' },
    headerInfo: { flex: 2 },
    semName: { ...FONTS.h3, color: COLORS.white, fontWeight: '300' },
    dateText: { ...FONTS.caption, color: 'rgba(255,255,255,0.4)', marginTop: 6, fontWeight: '300' },
    sgpaBadge: {
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.05)',
        paddingHorizontal: 20,
        paddingVertical: 14,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    sgpaText: { ...FONTS.h3, color: COLORS.white, fontWeight: '300' },
    sgpaLabel: { fontSize: 10, fontWeight: '300', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' },
    details: { padding: 24, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)', backgroundColor: 'rgba(255,255,255,0.02)' },
    subjectRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
    subName: { ...FONTS.body, fontWeight: '300', color: COLORS.white, fontSize: 15 },
    subMeta: { ...FONTS.caption, color: 'rgba(255,255,255,0.4)', fontWeight: '300' },
    subGrade: { fontSize: 24, color: COLORS.white, fontWeight: '300', opacity: 0.8 },
    deleteLink: { marginTop: 24, alignSelf: 'center' },
    deleteLinkText: { ...FONTS.caption, color: 'rgba(255,255,255,0.3)', fontWeight: '300', textTransform: 'uppercase' },
    emptyText: { ...FONTS.h3, color: COLORS.white, textAlign: 'center', fontWeight: '300' },
    emptyHint: { ...FONTS.body, color: 'rgba(255,255,255,0.4)', textAlign: 'center', marginTop: 8, fontWeight: '300' },
});
