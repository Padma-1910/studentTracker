import React, { useEffect, useState, useCallback } from 'react';
import {
    View, Text, StyleSheet, ActivityIndicator,
    SectionList, TouchableOpacity, Linking, Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getCourseWork, getCourseWorkMaterials } from '../services/classroomAPI';
import { COLORS, SIZES, FONTS } from '../constants/theme';
import LiquidGlassBox from '../components/LiquidGlassBox';
import MaterialsIcon from '../components/MaterialsIcon';
import { CardListSkeleton } from '../components/SkeletonLayouts';
import LiquidGlassButton from '../components/LiquidGlassButton';

// --- Attachment helpers ---

function extractAttachments(item) {
    const attachments = [];
    const materials = item.materials || [];

    materials.forEach(mat => {
        if (mat.driveFile) {
            const df = mat.driveFile.driveFile || mat.driveFile;
            attachments.push({
                type: 'drive',
                title: df.title || 'Drive File',
                viewUrl: df.alternateLink,
                downloadUrl: df.id ? `https://drive.google.com/uc?export=download&id=${df.id}` : null,
                icon: '📄',
            });
        } else if (mat.link) {
            attachments.push({
                type: 'link',
                title: mat.link.title || mat.link.url,
                viewUrl: mat.link.url,
                downloadUrl: null,
                icon: '🔗',
            });
        } else if (mat.youtubeVideo) {
            attachments.push({
                type: 'youtube',
                title: mat.youtubeVideo.title || 'YouTube Video',
                viewUrl: mat.youtubeVideo.alternateLink,
                downloadUrl: null,
                icon: '▶️',
            });
        } else if (mat.form) {
            attachments.push({
                type: 'form',
                title: mat.form.title || 'Google Form',
                viewUrl: mat.form.formUrl,
                downloadUrl: null,
                icon: '📋',
            });
        }
    });

    return attachments;
}

function AttachmentChip({ attachment }) {
    const handleOpen = () => {
        if (attachment.viewUrl) Linking.openURL(attachment.viewUrl);
    };

    const handleDownload = () => {
        if (attachment.downloadUrl) {
            Linking.openURL(attachment.downloadUrl);
        } else {
            Alert.alert('Download', 'Direct download is not available for this file type. Opening in browser instead.');
            if (attachment.viewUrl) Linking.openURL(attachment.viewUrl);
        }
    };

    return (
        <View style={styles.attachmentChip}>
            <View style={styles.attachmentIconContainer}>
                <Text style={styles.attachmentIcon}>{attachment.icon}</Text>
            </View>
            <Text style={styles.attachmentTitle} numberOfLines={1}>{attachment.title}</Text>
            <TouchableOpacity style={styles.attachBtn} onPress={handleOpen}>
                <Text style={styles.attachBtnText}>Open</Text>
            </TouchableOpacity>
            {attachment.type === 'drive' && (
                <TouchableOpacity style={[styles.attachBtn, styles.downloadBtn]} onPress={handleDownload}>
                    <Text style={[styles.attachBtnText, styles.downloadBtnText]}>⬇ Save</Text>
                </TouchableOpacity>
            )}
        </View>
    );
}

// --- Card components ---

function AssignmentCard({ item }) {
    const dueDate = item.dueDate
        ? `Due: ${item.dueDate.day}/${item.dueDate.month}/${item.dueDate.year}`
        : 'No due date';
    const attachments = extractAttachments(item);

    return (
        <LiquidGlassBox style={styles.card}>
            <View style={styles.cardHeader}>
                <View style={[styles.badge, styles.assignmentBadge, { flexDirection: 'row', alignItems: 'center' }]}>
                    <MaterialsIcon size={12} color={COLORS.white} style={{ marginRight: 6 }} />
                    <Text style={styles.badgeText}>ASSIGNMENT</Text>
                </View>
                <Text style={styles.dueDate}>{dueDate}</Text>
            </View>
            <Text style={styles.cardTitle}>{item.title}</Text>
            {item.description ? (
                <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>
            ) : null}
            {item.maxPoints ? (
                <Text style={styles.pointsLabel}>Max Points: {item.maxPoints}</Text>
            ) : null}

            {attachments.length > 0 && (
                <View style={styles.attachmentsSection}>
                    <Text style={styles.attachmentsHeader}>ATTACHMENTS ({attachments.length})</Text>
                    {attachments.map((att, i) => (
                        <AttachmentChip key={i} attachment={att} />
                    ))}
                </View>
            )}

            <TouchableOpacity onPress={() => item.alternateLink && Linking.openURL(item.alternateLink)}>
                <Text style={styles.linkHint}>View in Classroom →</Text>
            </TouchableOpacity>
        </LiquidGlassBox>
    );
}

function MaterialCard({ item }) {
    const attachments = extractAttachments(item);

    return (
        <LiquidGlassBox style={styles.card}>
            <View style={styles.cardHeader}>
                <View style={[styles.badge, styles.materialBadge, { flexDirection: 'row', alignItems: 'center' }]}>
                    <MaterialsIcon size={12} color={COLORS.white} style={{ marginRight: 6 }} />
                    <Text style={styles.badgeText}>MATERIAL</Text>
                </View>
            </View>
            <Text style={styles.cardTitle}>{item.title}</Text>
            {item.description ? (
                <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>
            ) : null}

            {attachments.length > 0 && (
                <View style={styles.attachmentsSection}>
                    <Text style={styles.attachmentsHeader}>ATTACHMENTS ({attachments.length})</Text>
                    {attachments.map((att, i) => (
                        <AttachmentChip key={i} attachment={att} />
                    ))}
                </View>
            )}

            <TouchableOpacity onPress={() => item.alternateLink && Linking.openURL(item.alternateLink)}>
                <Text style={styles.linkHint}>View in Classroom →</Text>
            </TouchableOpacity>
        </LiquidGlassBox>
    );
}

// --- Main screen ---

export default function MaterialsScreen({ route, navigation }) {
    const { courseId, courseName } = route.params;
    const [sections, setSections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [totalAttachments, setTotalAttachments] = useState(0);

    const fetchAll = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const token = await AsyncStorage.getItem('accessToken');
            if (!token) return;

            const [cwRes, matRes] = await Promise.allSettled([
                getCourseWork(courseId),
                getCourseWorkMaterials(courseId),
            ]);

            const newSections = [];
            let attCount = 0;

            const assignments = cwRes.status === 'fulfilled'
                ? (cwRes.value.data.courseWork || []) : [];
            if (assignments.length > 0) {
                newSections.push({ title: 'Assignments', data: assignments, type: 'assignment' });
                assignments.forEach(a => { attCount += extractAttachments(a).length; });
            }

            const materials = matRes.status === 'fulfilled'
                ? (matRes.value.data.courseWorkMaterial || []) : [];
            if (materials.length > 0) {
                newSections.push({ title: 'Course Materials', data: materials, type: 'material' });
                materials.forEach(m => { attCount += extractAttachments(m).length; });
            }

            setSections(newSections);
            setTotalAttachments(attCount);
            if (newSections.length === 0) {
                setError('No assignments or materials posted yet.');
            }
        } catch (e) {
            console.error('Materials fetch error:', e);
            setError('Failed to load content. Please try again.');
        } finally {
            setLoading(false);
        }
    }, [courseId]);

    useEffect(() => {
        fetchAll();
    }, [fetchAll]);

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <CardListSkeleton />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <SectionList
                sections={sections}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                stickySectionHeadersEnabled={false}
                ListHeaderComponent={() => (
                    <View style={styles.header}>
                        <LiquidGlassButton 
                            onPress={() => navigation.goBack()} 
                            radius={22}
                            style={styles.backBtn}
                        >
                            <Text style={styles.backBtnText}>←</Text>
                        </LiquidGlassButton>
                        <Text style={styles.screenTitle}>Materials</Text>
                        <Text style={styles.courseLabel}>{courseName}</Text>
                        <View style={styles.countRow}>
                            {sections.map(s => (
                                <View key={s.title} style={styles.countBadge}>
                                    <Text style={styles.countNum}>{s.data.length}</Text>
                                    <Text style={styles.countLabel}>{s.title}</Text>
                                </View>
                            ))}
                            <View style={styles.countBadge}>
                                <Text style={styles.countNum}>{totalAttachments}</Text>
                                <Text style={styles.countLabel}>Attachments</Text>
                            </View>
                        </View>
                    </View>
                )}
                renderSectionHeader={({ section }) => (
                    <View style={[styles.sectionHeader, { flexDirection: 'row', alignItems: 'center' }]}>
                        <MaterialsIcon size={14} color="rgba(255,255,255,0.3)" style={{ marginRight: 8 }} />
                        <Text style={styles.sectionHeader}>{section.title}</Text>
                    </View>
                )}
                renderItem={({ item, section }) => {
                    if (section.type === 'assignment') return <AssignmentCard item={item} />;
                    if (section.type === 'material') return <MaterialCard item={item} />;
                    return null;
                }}
                ListEmptyComponent={
                    <View style={styles.center}>
                        <MaterialsIcon size={64} color="rgba(255,255,255,0.1)" style={{ marginBottom: 16 }} />
                        <Text style={styles.emptyText}>{error || 'No content found.'}</Text>
                    </View>
                }
                onRefresh={fetchAll}
                refreshing={loading}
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
    countRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 20 },
    countBadge: {
        backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 14, paddingVertical: 12,
        borderRadius: 20, alignItems: 'center',
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
        minWidth: 70, flex: 1,
    },
    countNum: { ...FONTS.h2, color: COLORS.white, fontWeight: '300' },
    countLabel: { fontSize: 9, color: 'rgba(255,255,255,0.4)', marginTop: 4, textAlign: 'center', textTransform: 'uppercase' },
    sectionHeader: {
        fontSize: 14, color: 'rgba(255,255,255,0.3)', fontWeight: '300', textTransform: 'uppercase',
        paddingHorizontal: SIZES.padding, paddingVertical: 12, paddingTop: 32,
    },
    listContent: { paddingBottom: 40 },
    card: {
        marginHorizontal: SIZES.padding,
        marginBottom: 16, 
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, padding: 20, paddingBottom: 0 },
    badge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, borderWidth: 1 },
    assignmentBadge: { backgroundColor: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.1)' },
    materialBadge: { backgroundColor: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.15)' },
    badgeText: { fontSize: 10, fontWeight: '300', color: COLORS.white },
    dueDate: { ...FONTS.caption, color: 'rgba(255,255,255,0.4)', fontWeight: '300' },
    cardTitle: { ...FONTS.h3, color: COLORS.white, marginBottom: 8, paddingHorizontal: 20, fontWeight: '300' },
    cardDesc: { fontSize: 13, color: 'rgba(255,255,255,0.5)', marginBottom: 12, paddingHorizontal: 20, lineHeight: 20, fontWeight: '300' },
    pointsLabel: { fontSize: 11, color: 'rgba(255,255,255,0.4)', marginBottom: 16, paddingHorizontal: 20, fontWeight: '300' },
    linkHint: { fontSize: 11, color: 'rgba(255,255,255,0.3)', marginTop: 8, padding: 20, paddingTop: 0, fontWeight: '300' },

    // Attachments
    attachmentsSection: {
        marginTop: 4, padding: 20, paddingTop: 16,
        borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)',
    },
    attachmentsHeader: { fontSize: 10, fontWeight: '300', color: 'rgba(255,255,255,0.3)', marginBottom: 12, textTransform: 'uppercase' },
    attachmentChip: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 16,
        padding: 12, marginBottom: 10,
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)',
    },
    attachmentIconContainer: {
        width: 32, height: 32, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.05)',
        justifyContent: 'center', alignItems: 'center', marginRight: 12,
    },
    attachmentIcon: { fontSize: 14 },
    attachmentTitle: { flex: 1, fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: '300' },
    attachBtn: {
        backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 12, paddingVertical: 8,
        borderRadius: 10, marginLeft: 8,
    },
    attachBtnText: { color: COLORS.white, fontSize: 11, fontWeight: '300' },
    downloadBtn: { backgroundColor: 'rgba(255,255,255,0.05)' },
    downloadBtnText: { color: 'rgba(255,255,255,0.5)' },

    emptyIcon: { fontSize: 48, marginBottom: 16, opacity: 0.5 },
    emptyText: { ...FONTS.body, color: 'rgba(255,255,255,0.4)', textAlign: 'center', fontWeight: '300' },
});
