import React, { useEffect, useState, useCallback } from 'react';
import {
    View, Text, StyleSheet, FlatList, TouchableOpacity,
    SafeAreaView, ActivityIndicator, StatusBar
} from 'react-native';
import { getBacklogs } from '../services/storageService';
import LiquidGlassBox from '../components/LiquidGlassBox';
import BacklogIcon from '../components/BacklogIcon';
import { COLORS, SIZES, FONTS } from '../constants/theme';
import { CardListSkeleton } from '../components/SkeletonLayouts';
import LiquidGlassButton from '../components/LiquidGlassButton';

function BacklogCard({ item }) {
    return (
        <LiquidGlassBox style={styles.card}>
            <View style={styles.cardContent}>
                <View style={styles.headerRow}>
                    <Text style={styles.subName}>{item.name || 'Unnamed Subject'}</Text>
                    <View style={styles.gradeBadge}>
                        <Text style={styles.gradeText}>{item.grade}</Text>
                    </View>
                </View>
                
                <View style={styles.metaRow}>
                    <Text style={styles.semesterLabel}>{item.semesterName}</Text>
                    <Text style={styles.dot}>•</Text>
                    <Text style={styles.marksText}>{item.marks}/100 Marks</Text>
                    <Text style={styles.dot}>•</Text>
                    <Text style={styles.creditsText}>{item.credits} Credits</Text>
                </View>

                <View style={styles.footer}>
                    <Text style={styles.statusText}>PENDING CLEARANCE</Text>
                </View>
            </View>
        </LiquidGlassBox>
    );
}

export default function BacklogScreen({ navigation }) {
    const [backlogs, setBacklogs] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadBacklogs = useCallback(async () => {
        setLoading(true);
        const data = await getBacklogs();
        setBacklogs(data);
        setLoading(false);
    }, []);

    useEffect(() => {
        loadBacklogs();
    }, [loadBacklogs]);

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <CardListSkeleton />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#000" />
            <FlatList
                data={backlogs}
                keyExtractor={(item, index) => `${item.name}-${index}`}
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
                        <Text style={styles.screenTitle}>Backlog Tracker</Text>
                        
                        <LiquidGlassBox style={styles.summaryCard}>
                            <Text style={styles.summaryLabel}>Total Backlogs</Text>
                            <Text style={styles.summaryValue}>{backlogs.length}</Text>
                            <Text style={styles.summaryHint}>
                                {backlogs.length === 0 
                                    ? "Your record is clean! High five! 🙌" 
                                    : "Focus on clearing these to boost your CGPA."}
                            </Text>
                        </LiquidGlassBox>
                    </View>
                )}
                renderItem={({ item }) => <BacklogCard item={item} />}
                ListEmptyComponent={() => (
                    <View style={styles.center}>
                        <BacklogIcon size={80} color="rgba(255,255,255,0.1)" />
                        <Text style={styles.emptyText}>No backlogs found!</Text>
                        <Text style={styles.emptyHint}>All your subjects have passing grades.</Text>
                    </View>
                )}
                onRefresh={loadBacklogs}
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
        alignItems: 'center',
    },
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
        marginBottom: 24,
        textAlign: 'center',
    },
    summaryCard: {
        padding: 40,
        borderRadius: 48,
        alignItems: 'center',
        marginBottom: 30,
        width: '100%',
    },
    summaryLabel: { color: 'rgba(255,255,255,0.4)', fontSize: 13, fontWeight: '300', textTransform: 'uppercase' },
    summaryValue: { color: COLORS.white, fontSize: 72, fontWeight: '300', marginTop: 12 },
    summaryHint: { color: 'rgba(255,255,255,0.5)', fontSize: 14, fontWeight: '300', marginTop: 16, textAlign: 'center' },
    
    card: {
        marginHorizontal: SIZES.padding,
        marginBottom: 16,
        borderRadius: 32,
    },
    cardContent: { padding: 24 },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    subName: { ...FONTS.h3, color: COLORS.white, fontWeight: '400', flex: 1, marginRight: 10 },
    gradeBadge: {
        backgroundColor: 'rgba(234, 67, 53, 0.1)',
        paddingHorizontal: 12, paddingVertical: 6,
        borderRadius: 10, borderWidth: 1, borderColor: 'rgba(234, 67, 53, 0.2)'
    },
    gradeText: { color: '#EA4335', fontWeight: '700', fontSize: 16 },
    metaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
    semesterLabel: { fontSize: 13, color: 'rgba(255,255,255,0.6)', fontWeight: '300' },
    marksText: { fontSize: 13, color: 'rgba(255,255,255,0.4)', fontWeight: '300' },
    creditsText: { fontSize: 13, color: 'rgba(255,255,255,0.4)', fontWeight: '300' },
    dot: { color: 'rgba(255,255,255,0.2)', marginHorizontal: 8 },
    footer: {
        marginTop: 20, paddingTop: 16,
        borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)'
    },
    statusText: { fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.3)', letterSpacing: 1 },
    emptyText: { ...FONTS.h3, color: COLORS.white, textAlign: 'center', fontWeight: '300', marginTop: 20 },
    emptyHint: { ...FONTS.body, color: 'rgba(255,255,255,0.4)', textAlign: 'center', marginTop: 8, fontWeight: '300' },
});
