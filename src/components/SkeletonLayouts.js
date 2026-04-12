import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import SkeletonLoader from './SkeletonLoader';
import { SIZES } from '../constants/theme';

export const CardSkeleton = () => (
    <View style={styles.card}>
        <SkeletonLoader width={80} height={20} borderRadius={10} style={{ marginBottom: 16 }} />
        <SkeletonLoader width="70%" height={28} style={{ marginBottom: 12 }} />
        <SkeletonLoader width="50%" height={16} style={{ marginBottom: 24 }} />
        <SkeletonLoader width="100%" height={100} borderRadius={20} />
    </View>
);

export const DashboardSkeleton = () => (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: SIZES.padding }}>
        {/* Statistics Bar */}
        <View style={styles.statsRow}>
            <SkeletonLoader width="48%" height={100} borderRadius={24} />
            <SkeletonLoader width="48%" height={100} borderRadius={24} />
        </View>

        {/* Analyzer Area */}
        <SkeletonLoader width="100%" height={180} borderRadius={32} style={{ marginBottom: 32 }} />

        {/* Tools Grid */}
        <View style={{ marginBottom: 32 }}>
            <SkeletonLoader width={150} height={24} style={{ marginBottom: 20 }} />
            <View style={styles.toolsRow}>
                <SkeletonLoader width="48%" height={160} borderRadius={36} />
                <SkeletonLoader width="48%" height={160} borderRadius={36} />
                <SkeletonLoader width="48%" height={160} borderRadius={36} />
            </View>
        </View>

        {/* Semester Grid */}
        <SkeletonLoader width={180} height={24} style={{ marginBottom: 20 }} />
        <View style={styles.gridRow}>
            <SkeletonLoader width="48%" height={200} borderRadius={32} />
            <SkeletonLoader width="48%" height={200} borderRadius={32} />
        </View>
    </ScrollView>
);

export const CardListSkeleton = ({ count = 3 }) => (
    <View style={{ flex: 1, padding: SIZES.padding }}>
        <View style={{ marginBottom: 40, alignItems: 'center' }}>
            <SkeletonLoader width={200} height={42} style={{ marginBottom: 12 }} />
            <SkeletonLoader width={150} height={16} />
        </View>
        {[...Array(count)].map((_, i) => (
            <CardSkeleton key={i} />
        ))}
    </View>
);

const styles = StyleSheet.create({
    card: {
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        borderRadius: 36,
        padding: 24,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 24,
        paddingTop: 24
    },
    toolsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        gap: 12,
    },
    gridRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
    }
});
