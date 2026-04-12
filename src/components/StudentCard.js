import React from 'react';
import { View, Text, StyleSheet, Image, Switch, TouchableOpacity } from 'react-native';
import { COLORS, SIZES, FONTS } from '../constants/theme';
import LiquidGlassBox from './LiquidGlassBox';

export default function StudentCard({ student, isPresent, onToggleAttendance }) {
    const profilePic = student.profile?.photoUrl || 'https://via.placeholder.com/100';
    const name = student.profile?.name?.fullName || 'Unknown Student';
    const email = student.profile?.emailAddress || '';

    return (
        <LiquidGlassBox style={styles.card}>
            <View style={styles.row}>
                <Image source={{ uri: profilePic.startsWith('http') ? profilePic : `https:${profilePic}` }} style={styles.avatar} />
                <View style={styles.info}>
                    <Text style={styles.name} numberOfLines={1}>{name}</Text>
                    <Text style={styles.email} numberOfLines={1}>{email}</Text>
                </View>
                <View style={styles.attendanceContainer}>
                    <Text style={[styles.status, { color: isPresent ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.3)' }]}>
                        {isPresent ? 'Present' : 'Absent'}
                    </Text>
                    <Switch
                        value={isPresent}
                        onValueChange={onToggleAttendance}
                        trackColor={{ false: 'rgba(255,255,255,0.05)', true: 'rgba(255,255,255,0.2)' }}
                        thumbColor={COLORS.white}
                    />
                </View>
            </View>
        </LiquidGlassBox>
    );
}

const styles = StyleSheet.create({
    card: {
        marginBottom: 12,
    },
    row: { flexDirection: 'row', alignItems: 'center', padding: 16 },
    avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(255,255,255,0.1)' },
    info: { flex: 1, marginLeft: 16 },
    name: { ...FONTS.h3, color: COLORS.white, fontWeight: '300' },
    email: { ...FONTS.caption, marginTop: 4, color: 'rgba(255,255,255,0.4)', fontWeight: '300' },
    attendanceContainer: { alignItems: 'center' },
    status: { fontSize: 10, fontWeight: '300', marginBottom: 4, textTransform: 'uppercase' },
});
