import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getStudents } from '../services/classroomAPI';
import { getAttendance, saveAttendance } from '../services/storageService';
import StudentCard from '../components/StudentCard';
import { COLORS, SIZES, FONTS } from '../constants/theme';

export default function StudentsScreen({ route, navigation }) {
    const { courseId, courseName } = route.params;
    const [students, setStudents] = useState([]);
    const [filteredStudents, setFilteredStudents] = useState([]);
    const [attendance, setAttendance] = useState({});
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            const token = await AsyncStorage.getItem('accessToken');
            if (!token) return;

            // Fetch students from API and attendance from local storage in parallel
            const [studentsRes, attendanceData] = await Promise.all([
                getStudents(courseId),
                getAttendance(courseId)
            ]);

            const studentList = studentsRes.data.students || [];
            setStudents(studentList);
            setFilteredStudents(studentList);
            setAttendance(attendanceData);
        } catch (e) {
            console.error('Error fetching students:', e);
        } finally {
            setLoading(false);
        }
    }, [courseId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleSearch = (query) => {
        setSearchQuery(query);
        if (query.trim() === '') {
            setFilteredStudents(students);
        } else {
            const filtered = students.filter(s => 
                s.profile?.name?.fullName?.toLowerCase().includes(query.toLowerCase()) ||
                s.profile?.emailAddress?.toLowerCase().includes(query.toLowerCase())
            );
            setFilteredStudents(filtered);
        }
    };

    const toggleAttendance = async (studentId) => {
        const newState = !attendance[studentId]?.isPresent;
        const newAttendance = {
            ...attendance,
            [studentId]: { isPresent: newState, timestamp: new Date().toISOString() }
        };
        
        setAttendance(newAttendance);
        await saveAttendance(courseId, studentId, newState);
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity 
                style={styles.backBtn}
                onPress={() => navigation.goBack()}
            >
                <Text style={styles.backBtnText}>←</Text>
            </TouchableOpacity>
            <Text style={styles.screenTitle}>Class Roster</Text>
            <Text style={styles.subtitle}>{courseName}</Text>
            
            <View style={styles.searchContainer}>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search students..."
                    value={searchQuery}
                    onChangeText={handleSearch}
                    placeholderTextColor="rgba(255,255,255,0.4)"
                />
            </View>

            <View style={styles.summaryContainer}>
                <Text style={styles.summaryText}>
                    {students.length} Students • {Object.values(attendance).filter(a => a.isPresent).length} Present
                </Text>
            </View>
        </View>
    );

    if (loading && students.length === 0) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.secondary} />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <FlatList
                data={filteredStudents}
                keyExtractor={(item) => item.userId}
                ListHeaderComponent={renderHeader}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => (
                    <StudentCard 
                        student={item}
                        isPresent={!!attendance[item.userId]?.isPresent}
                        onToggleAttendance={() => toggleAttendance(item.userId)}
                    />
                )}
                onRefresh={fetchData}
                refreshing={loading}
                ListEmptyComponent={
                    !loading && (
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>No students found</Text>
                        </View>
                    )
                }
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: 'transparent' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: { paddingHorizontal: 0, paddingTop: 48, alignItems: 'center', marginBottom: 16 },
    backBtn: {
        position: 'absolute',
        left: 0,
        top: 50,
        width: 44,
        height: 44,
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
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
    subtitle: { ...FONTS.caption, color: 'rgba(255,255,255,0.4)', marginBottom: 20 },
    searchContainer: { 
        backgroundColor: 'rgba(255,255,255,0.05)', 
        borderRadius: 20, 
        paddingHorizontal: 20,
        paddingVertical: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        width: '100%',
    },
    searchInput: { ...FONTS.body, color: COLORS.white, padding: 0, fontWeight: '300' },
    summaryContainer: { 
        backgroundColor: 'rgba(255,255,255,0.08)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.15)',
    },
    summaryText: { ...FONTS.caption, color: COLORS.white, fontWeight: '300', textTransform: 'uppercase' },
    listContent: { paddingBottom: 40, paddingHorizontal: 0 },
    emptyContainer: { alignItems: 'center', marginTop: 50 },
    emptyText: { ...FONTS.body, color: 'rgba(255,255,255,0.4)' }
});
