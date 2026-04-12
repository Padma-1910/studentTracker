import React, { useState, useEffect, useCallback, memo } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
    Modal, FlatList, SafeAreaView, Alert, KeyboardAvoidingView, Platform,
    StatusBar
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getCourses } from '../services/classroomAPI';
import { saveSemesterResult } from '../services/storageService';
import { COLORS, SIZES, FONTS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import LiquidGlassBox from '../components/LiquidGlassBox';
import LiquidGlassButton from '../components/LiquidGlassButton';

const getGradeInfo = (marks) => {
    const m = parseFloat(marks) || 0;
    if (m >= 90) return { grade: 'O', point: 10 };
    if (m >= 80) return { grade: 'A+', point: 9 };
    if (m >= 70) return { grade: 'A', point: 8 };
    if (m >= 60) return { grade: 'B+', point: 7 };
    if (m >= 50) return { grade: 'B', point: 6 };
    if (m >= 45) return { grade: 'C', point: 5 };
    if (m >= 40) return { grade: 'P', point: 4 };
    return { grade: 'F', point: 0 };
};

// Simplified and ultra-robust Subject Card
const SubjectItem = memo(({ sub, index, onUpdate, onRemove, onSelectCourse }) => {
    return (
        <LiquidGlassBox style={styles.subjectCard}>
            <View style={styles.subjectTop}>
                <TouchableOpacity
                    style={styles.nameInputContainer}
                    onPress={() => onSelectCourse(index)}
                >
                    <Text style={[styles.nameText, !sub.name && { color: COLORS.textSecondary }]}>
                        {sub.name || 'Select or type subject...'}
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => onRemove(index)} style={styles.deleteBtnContainer}>
                    <Text style={styles.deleteBtn}>✕</Text>
                </TouchableOpacity>
            </View>

            <TextInput
                style={styles.manualNameInput}
                placeholder="Subject name..."
                value={sub.name}
                onChangeText={(val) => onUpdate(index, 'name', val)}
                placeholderTextColor={COLORS.textSecondary + '80'}
            />

            <View style={styles.inputsRow}>
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Credits</Text>
                    <TextInput
                        style={styles.input}
                        keyboardType="numeric"
                        placeholder="0"
                        value={sub.credits.toString()}
                        onChangeText={(val) => onUpdate(index, 'credits', val)}
                        selectTextOnFocus
                        placeholderTextColor={COLORS.textSecondary + '80'}
                        editable={true}
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Marks</Text>
                    <TextInput
                        style={styles.input}
                        keyboardType="numeric"
                        placeholder="0"
                        value={sub.marks.toString()}
                        onChangeText={(val) => onUpdate(index, 'marks', val)}
                        selectTextOnFocus
                        placeholderTextColor={COLORS.textSecondary + '80'}
                        editable={true}
                    />
                </View>

                <View style={styles.gradeColumn}>
                    <Text style={styles.label}>Grade</Text>
                    <View style={styles.gradeDisplay}>
                        <Text style={styles.gradeLetter}>{sub.grade}</Text>
                        <Text style={styles.gradePoint}>{sub.point} pts</Text>
                    </View>
                </View>
            </View>
        </LiquidGlassBox>
    );
});

export default function CalculatorScreen({ navigation }) {
    const [courses, setCourses] = useState([]);
    const [semesterName, setSemesterName] = useState('');
    const [subjects, setSubjects] = useState([{ id: 'init-1', name: '', credits: '', marks: '', grade: 'F', point: 0 }]);
    const [showPicker, setShowPicker] = useState(null);

    useEffect(() => {
        const fetchClassroomCourses = async () => {
            try {
                const token = await AsyncStorage.getItem('accessToken');
                if (token) {
                    const res = await getCourses(token);
                    setCourses(res.data.courses || []);
                }
            } catch (e) {
                console.error('Error fetching courses:', e);
            }
        };
        fetchClassroomCourses();
    }, []);

    const updateSubject = useCallback((index, field, value) => {
        setSubjects(prev => {
            const next = [...prev];
            next[index] = { ...next[index], [field]: value };

            if (field === 'marks') {
                const info = getGradeInfo(value);
                next[index].grade = info.grade;
                next[index].point = info.point;
            }
            return next;
        });
    }, []);

    const addSubject = () => {
        setSubjects(prev => [...prev, {
            id: `sub-${Date.now()}`,
            name: '',
            credits: '',
            marks: '',
            grade: 'F',
            point: 0
        }]);
    };

    const removeSubject = useCallback((index) => {
        setSubjects(prev => {
            if (prev.length > 1) {
                return prev.filter((_, i) => i !== index);
            }
            return prev;
        });
    }, []);

    const calculateSGPA = () => {
        let totalWeightedPoints = 0;
        let totalCredits = 0;

        subjects.forEach(s => {
            const credit = parseFloat(s.credits) || 0;
            totalWeightedPoints += credit * (s.point || 0);
            totalCredits += credit;
        });

        return totalCredits > 0 ? (totalWeightedPoints / totalCredits).toFixed(2) : '0.00';
    };

    const handleSave = async () => {
        if (!semesterName) {
            Alert.alert('Missing Info', 'Please enter a name for this semester.');
            return;
        }
        const sgpa = calculateSGPA();
        const totalCredits = subjects.reduce((sum, s) => sum + (parseFloat(s.credits) || 0), 0);
        const success = await saveSemesterResult({
            semesterName,
            subjects,
            sgpa: parseFloat(sgpa),
            totalCredits,
            date: new Date().toISOString()
        });
        if (success) {
            Alert.alert('Success', 'Result saved!', [
                { text: 'View History', onPress: () => navigation.navigate('History') },
                { text: 'OK', style: 'cancel' }
            ]);
        }
    };

    const selectCourse = (courseName) => {
        updateSubject(showPicker, 'name', courseName);
        setShowPicker(null);
    };

    const sgpa = calculateSGPA();

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#000" />
            <View style={styles.header}>
                <LiquidGlassButton 
                    onPress={() => navigation.goBack()} 
                    radius={22}
                    style={styles.backBtn}
                >
                    <Text style={styles.backBtnText}>←</Text>
                </LiquidGlassButton>
                <Text style={styles.screenTitle}>SGPA Calculator</Text>
                <LiquidGlassBox style={styles.sgpaCard}>
                    <Text style={styles.sgpaLabel}>Current Semester SGPA</Text>
                    <Text style={styles.sgpaValue}>{sgpa === '0.00' ? '–' : sgpa}</Text>
                </LiquidGlassBox>
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.semesterSection}>
                    <Text style={styles.label}>Semester Name</Text>
                    <LiquidGlassBox radius={36} style={styles.semesterGlass}>
                        <TextInput
                            style={styles.semInput}
                            value={semesterName}
                            onChangeText={setSemesterName}
                            placeholder="e.g. 5th Semester"
                            placeholderTextColor="rgba(255,255,255,0.5)"
                            underlineColorAndroid="transparent"
                        />
                    </LiquidGlassBox>
                </View>

                {subjects.map((sub, index) => (
                    <SubjectItem
                        key={sub.id || index}
                        sub={sub}
                        index={index}
                        onUpdate={updateSubject}
                        onRemove={removeSubject}
                        onSelectCourse={(idx) => setShowPicker(idx)}
                    />
                ))}

                <TouchableOpacity style={styles.addBtn} onPress={addSubject}>
                    <Text style={styles.addBtnText}>+ Add Subject</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                    <Text style={styles.saveBtnText}>Save Results</Text>
                </TouchableOpacity>
            </ScrollView>

            {/* Course Picker Modal - Only render content when open */}
            <Modal visible={showPicker !== null} animationType="fade" transparent onRequestClose={() => setShowPicker(null)}>
                {showPicker !== null && (
                    <TouchableOpacity
                        style={styles.modalOverlay}
                        activeOpacity={1}
                        onPress={() => setShowPicker(null)}
                    >
                        <View style={styles.modalContent}>
                            <Text style={styles.modalTitle}>Choose Course</Text>
                            <FlatList
                                data={courses}
                                keyExtractor={(item) => item.id}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        style={styles.pickerItem}
                                        onPress={() => selectCourse(item.name)}
                                    >
                                        <Text style={styles.pickerItemText}>{item.name}</Text>
                                    </TouchableOpacity>
                                )}
                                ListFooterComponent={() => (
                                    <TouchableOpacity
                                        style={styles.pickerItem}
                                        onPress={() => setShowPicker(null)}
                                    >
                                        <Text style={[styles.pickerItemText, { color: COLORS.danger, fontWeight: '700' }]}>Cancel</Text>
                                    </TouchableOpacity>
                                )}
                            />
                        </View>
                    </TouchableOpacity>
                )}
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: 'transparent' },
    scrollView: { flex: 1 },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 8,
        paddingBottom: 40,
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 48,
        marginBottom: 10,
        alignItems: 'center',
    },
    backBtn: {
        width: 44,
        height: 44,
        marginTop: 6,
    },
    backBtnText: {
        color: COLORS.white,
        fontSize: 24,
        fontWeight: '300',
    },
    semesterSection: {
        marginBottom: 28,
    },
    semesterGlass: {
        width: '100%',
        paddingVertical: 4,
        paddingHorizontal: 4,
    },
    sgpaCard: {
        padding: 40,
        borderRadius: 48,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    screenTitle: {
        fontSize: 42,
        color: COLORS.white,
        fontWeight: '300',
        marginBottom: 24,
        textAlign: 'center',
    },
    sgpaLabel: { color: 'rgba(255,255,255,0.4)', fontSize: 13, fontWeight: '300', textTransform: 'uppercase' },
    sgpaValue: { color: COLORS.white, fontSize: 72, fontWeight: '400', marginTop: 12 },
    semInput: {
        width: '100%',
        backgroundColor: 'transparent',
        paddingVertical: 20,
        paddingHorizontal: 20,
        borderRadius: 28,
        fontSize: 20,
        color: COLORS.white,
        fontWeight: '500',
        borderWidth: 0,
    },
    subjectCard: {
        borderRadius: 36,
        paddingVertical: 28,
        paddingHorizontal: SIZES.padding,
        marginBottom: 20,
    },
    subjectTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    nameInputContainer: { flex: 1, marginRight: 10 },
    nameText: { fontSize: 18, fontWeight: '300', color: COLORS.white },
    deleteBtnContainer: {
        width: 36, height: 36,
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center'
    },
    deleteBtn: { fontSize: 16, color: 'rgba(255,255,255,0.4)', fontWeight: '300' },
    manualNameInput: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.5)',
        marginBottom: 24,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.1)',
        fontWeight: '300'
    },
    inputsRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
    },
    inputGroup: {
        flex: 1,
        minWidth: 0,
    },
    gradeColumn: {
        width: 76,
        flexShrink: 0,
        color: 'rgba(255,255,255,0.4)',
    },
    label: { fontSize: 11, color: 'rgba(255,255,255,0.4)', marginBottom: 10, fontWeight: '600', textTransform: 'uppercase' },
    input: {
        backgroundColor: 'rgba(255,255,255,0.02)',
        paddingVertical: 16,
        paddingHorizontal: 12,
        borderRadius: 18,
        fontSize: 22,
        fontWeight: '700',
        color: COLORS.white,
        textAlign: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
        height: 64,
    },
    gradeDisplay: {
        height: 64,
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    gradeLetter: { fontSize: 26, fontWeight: '800', color: COLORS.white },
    gradePoint: { fontSize: 9, color: 'rgba(255,255,255,0.45)', fontWeight: '300', marginTop: 2 },
    addBtn: {
        paddingVertical: 22,
        paddingHorizontal: 24,
        borderRadius: 24,
        borderWidth: 1.5,
        borderColor: 'rgba(255,255,255,0.2)',
        borderStyle: 'dashed',
        alignItems: 'center',
        marginBottom: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
    },
    addBtnText: { color: COLORS.white, fontWeight: '300', fontSize: 18, opacity: 0.8 },
    saveBtn: {
        backgroundColor: COLORS.primary,
        paddingVertical: 18,
        paddingHorizontal: 20,
        borderRadius: 20,
        alignItems: 'center',
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 5,
    },
    saveBtnText: { color: COLORS.white, fontSize: 18, fontWeight: '900' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
    modalContent: {
        backgroundColor: 'rgba(20, 20, 20, 0.98)',
        borderTopLeftRadius: 36, borderTopRightRadius: 36,
        padding: 24, maxHeight: '80%', paddingBottom: 40,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    modalTitle: { fontSize: 22, fontWeight: '900', color: COLORS.white, marginBottom: 24, textAlign: 'center' },
    pickerItem: { paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
    pickerItemText: { fontSize: 17, color: COLORS.white, fontWeight: '600' },
});
