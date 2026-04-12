import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getAnnouncements } from '../services/classroomAPI';
import { COLORS, SIZES, FONTS } from '../constants/theme';
import LiquidGlassBox from '../components/LiquidGlassBox';
import AnnouncementsIcon from '../components/AnnouncementsIcon';
import { CardListSkeleton } from '../components/SkeletonLayouts';
import LiquidGlassButton from '../components/LiquidGlassButton';

function AnnouncementCard({ item }) {
    const date = item.creationTime
        ? new Date(item.creationTime).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
        : '';

    return (
        <LiquidGlassBox style={styles.card}>
            <View style={styles.cardHeader}>
                <View style={[styles.badge, { flexDirection: 'row', alignItems: 'center' }]}>
                    <AnnouncementsIcon size={12} color={COLORS.white} style={{ marginRight: 6 }} />
                    <Text style={styles.badgeText}>ANNOUNCEMENT</Text>
                </View>
                <Text style={styles.date}>{date}</Text>
            </View>
            <Text style={styles.cardText}>{item.text}</Text>
            {item.alternateLink ? (
                <TouchableOpacity onPress={() => Linking.openURL(item.alternateLink)}>
                    <Text style={styles.linkHint}>View in Classroom →</Text>
                </TouchableOpacity>
            ) : null}
        </LiquidGlassBox>
    );
}

export default function AnnouncementsScreen({ route, navigation }) {
    const { courseId, courseName } = route.params;
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const token = await AsyncStorage.getItem('accessToken');
            if (!token) return;
            const res = await getAnnouncements(courseId);
            setAnnouncements(res.data.announcements || []);
        } catch (e) {
            console.error('Announcements fetch error:', e);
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
                data={announcements}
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
                        <Text style={styles.screenTitle}>Announcements</Text>
                        <Text style={styles.courseLabel}>{courseName}</Text>
                        <View style={styles.countBadge}>
                            <Text style={styles.countText}>{announcements.length} Posts from Instructor</Text>
                        </View>
                    </View>
                )}
                renderItem={({ item }) => <AnnouncementCard item={item} />}
                onRefresh={fetchData}
                refreshing={loading}
                ListEmptyComponent={
                    !loading && (
                        <View style={styles.center}>
                            <AnnouncementsIcon size={64} color="rgba(255,255,255,0.1)" style={{ marginBottom: 16 }} />
                            <Text style={styles.emptyText}>No announcements posted yet</Text>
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
    courseLabel: { ...FONTS.caption, marginTop: 4, marginBottom: 20, color: 'rgba(255,255,255,0.4)', fontWeight: '300' },
    countBadge: {
        backgroundColor: 'rgba(255,255,255,0.08)',
        paddingHorizontal: 16, paddingVertical: 10, borderRadius: 16, alignSelf: 'center',
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    },
    countText: { fontSize: 11, color: COLORS.white, fontWeight: '300', textTransform: 'uppercase' },
    listContent: { paddingBottom: 40 },
    card: {
        marginHorizontal: SIZES.padding,
        marginBottom: 16,
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, padding: 20, paddingBottom: 0 },
    badge: { backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
    badgeText: { fontSize: 10, fontWeight: '300', color: COLORS.white },
    date: { ...FONTS.caption, color: 'rgba(255,255,255,0.4)', fontWeight: '300' },
    cardText: { fontSize: 15, color: COLORS.white, lineHeight: 22, paddingHorizontal: 20, fontWeight: '300' },
    linkHint: { fontSize: 11, color: 'rgba(255,255,255,0.3)', marginTop: 12, padding: 20, paddingTop: 0, fontWeight: '300' },
    emptyIcon: { fontSize: 48, marginBottom: 16, opacity: 0.5 },
    emptyText: { ...FONTS.body, color: 'rgba(255,255,255,0.4)', textAlign: 'center', fontWeight: '300' },
});
