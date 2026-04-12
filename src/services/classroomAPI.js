import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = 'https://classroom.googleapis.com/v1';

// Create a central instance
const classroomApi = axios.create({
    baseURL: BASE_URL,
});

// Request interceptor to attach token
classroomApi.interceptors.request.use(async (config) => {
    const token = await AsyncStorage.getItem('accessToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Response interceptor to handle 401s
classroomApi.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response && error.response.status === 401) {
            await AsyncStorage.removeItem('accessToken');
            // We could trigger a global event here, but App.js will handle it on next check
        }
        return Promise.reject(error);
    }
);

export const getCourses = () => classroomApi.get('/courses');
export const getStudents = (courseId) => classroomApi.get(`/courses/${courseId}/students`);
export const getCourseWork = (courseId) => classroomApi.get(`/courses/${courseId}/courseWork`);
export const getCourseWorkMaterials = (courseId) => classroomApi.get(`/courses/${courseId}/courseWorkMaterials`);
export const getAnnouncements = (courseId) => classroomApi.get(`/courses/${courseId}/announcements`);
export const getStudentSubmissions = (courseId) => classroomApi.get(`/courses/${courseId}/courseWork/-/studentSubmissions`);

export default classroomApi;
