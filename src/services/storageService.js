import AsyncStorage from '@react-native-async-storage/async-storage';

const ATTENDANCE_KEY = '@attendance_records';
const RESULTS_KEY = '@academic_results';

export const saveAttendance = async (courseId, studentId, isPresent) => {
    try {
        const existingData = await AsyncStorage.getItem(ATTENDANCE_KEY);
        let attendance = existingData ? JSON.parse(existingData) : {};
        
        if (!attendance[courseId]) {
            attendance[courseId] = {};
        }
        
        attendance[courseId][studentId] = {
            isPresent,
            timestamp: new Date().toISOString()
        };
        
        await AsyncStorage.setItem(ATTENDANCE_KEY, JSON.stringify(attendance));
    } catch (e) {
        console.error('Error saving attendance:', e);
    }
};

export const getAttendance = async (courseId) => {
    try {
        const existingData = await AsyncStorage.getItem(ATTENDANCE_KEY);
        const attendance = existingData ? JSON.parse(existingData) : {};
        return attendance[courseId] || {};
    } catch (e) {
        console.error('Error fetching attendance:', e);
        return {};
    }
};

// --- Academic Results ---

export const getAcademicHistory = async () => {
    try {
        const data = await AsyncStorage.getItem(RESULTS_KEY);
        return data ? JSON.parse(data) : [];
    } catch (e) {
        console.error('Error fetching academic history:', e);
        return [];
    }
};

export const saveSemesterResult = async (semesterData) => {
    try {
        const history = await getAcademicHistory();
        // Add new result with a timestamp ID
        const newHistory = [...history, { ...semesterData, id: Date.now().toString() }];
        await AsyncStorage.setItem(RESULTS_KEY, JSON.stringify(newHistory));
        return true;
    } catch (e) {
        console.error('Error saving semester result:', e);
        return false;
    }
};

export const deleteSemesterResult = async (id) => {
    try {
        const history = await getAcademicHistory();
        const newHistory = history.filter(item => item.id !== id);
        await AsyncStorage.setItem(RESULTS_KEY, JSON.stringify(newHistory));
        return true;
    } catch (e) {
        console.error('Error deleting record:', e);
        return false;
    }
};
export const getBacklogs = async () => {
    try {
        const history = await getAcademicHistory();
        const backlogs = [];
        
        history.forEach(semester => {
            if (semester.subjects) {
                semester.subjects.forEach(subject => {
                    if (subject.grade === 'F') {
                        backlogs.push({
                            ...subject,
                            semesterName: semester.semesterName,
                            date: semester.date
                        });
                    }
                });
            }
        });
        
        return backlogs;
    } catch (e) {
        console.error('Error fetching backlogs:', e);
        return [];
    }
};
