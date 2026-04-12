import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { COLORS, SIZES, FONTS } from '../constants/theme';

export default function MaterialCard({ material }) {
    const { title, alternateLink, dueDate, description } = material;
    
    const formattedDate = dueDate 
        ? `${dueDate.day}/${dueDate.month}/${dueDate.year}`
        : 'No due date';

    const handleOpenLink = () => {
        if (alternateLink) Linking.openURL(alternateLink);
    };

    return (
        <TouchableOpacity style={styles.card} onPress={handleOpenLink}>
            <View style={styles.header}>
                <View style={styles.typeBadge}>
                    <Text style={styles.typeText}>Material</Text>
                </View>
                <Text style={styles.date}>{formattedDate}</Text>
            </View>
            <Text style={styles.title} numberOfLines={2}>{title}</Text>
            {description && (
                <Text style={styles.description} numberOfLines={2}>{description}</Text>
            )}
            <Text style={styles.linkText}>View in Classroom →</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: COLORS.white,
        padding: 16,
        borderRadius: SIZES.radius,
        marginBottom: 12,
        borderLeftWidth: 4,
        borderLeftColor: COLORS.primary,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8, alignItems: 'center' },
    typeBadge: { backgroundColor: COLORS.background, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
    typeText: { fontSize: 10, fontWeight: '700', color: COLORS.primary, textTransform: 'uppercase' },
    date: { ...FONTS.caption },
    title: { ...FONTS.h3, color: COLORS.text, marginBottom: 4 },
    description: { ...FONTS.body, color: COLORS.textSecondary, marginBottom: 12 },
    linkText: { ...FONTS.caption, color: COLORS.primary, fontWeight: '600' }
});
