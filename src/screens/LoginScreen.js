import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ImageBackground } from 'react-native';
import { signIn, signOut } from '../services/googleAuth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, SIZES, FONTS } from '../constants/theme';
import LiquidGlassBox from '../components/LiquidGlassBox';

export default function LoginScreen({ onLogin }) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async () => {
        try {
            setLoading(true);
            setError('');
            
            // Force sign out first to ensure we get a fresh account picker
            try { await signOut(); } catch (err) { /* ignore if already signed out */ }
            
            const { accessToken } = await signIn();
            if (!accessToken) throw new Error('No access token received');

            await AsyncStorage.setItem('accessToken', accessToken);
            onLogin(accessToken);
        } catch (e) {
            console.error('Google Sign-In Error:', e);
            if (e.code === 'DEVELOPER_ERROR') {
                setError('Google Sign-In configuration error. Please check your developer console.');
            } else {
                setError('Failed to sign in. Please ensure you have a stable connection and try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <LiquidGlassBox style={styles.content}>
                <View style={styles.logoContainer}>
                    <Text style={styles.logoText}>ST</Text>
                </View>
                <Text style={styles.title}>StudentTracker</Text>
                <Text style={styles.subtitle}>Manage your classrooms with ease</Text>
                
                <TouchableOpacity 
                    style={styles.button} 
                    onPress={handleLogin}
                    disabled={loading}
                    activeOpacity={0.8}
                >
                    {loading ? (
                        <ActivityIndicator color={COLORS.white} />
                    ) : (
                        <Text style={styles.buttonText}>Sign in with Google</Text>
                    )}
                </TouchableOpacity>

                {error ? <Text style={styles.error}>{error}</Text> : null}
            </LiquidGlassBox>
            <Text style={styles.footer}>Powered by Google Classroom API</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: 'transparent', justifyContent: 'center' },
    content: { 
        margin: SIZES.padding, 
        paddingVertical: 60,
        paddingHorizontal: SIZES.padding,
        alignItems: 'center',
    },
    logoContainer: { 
        width: 120, 
        height: 120, 
        borderRadius: 40, 
        backgroundColor: 'rgba(255, 255, 255, 0.05)', 
        justifyContent: 'center', 
        alignItems: 'center',
        marginBottom: 32,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    logoText: { color: COLORS.white, fontSize: 56, fontWeight: '300', opacity: 0.9 },
    title: { ...FONTS.h1, color: COLORS.white, fontSize: 36, fontWeight: '300', marginBottom: 12 },
    subtitle: { ...FONTS.body, color: 'rgba(255,255,255,0.5)', marginBottom: 60, textAlign: 'center', fontWeight: '300' },
    button: { 
        backgroundColor: COLORS.primary, 
        width: '100%', 
        paddingVertical: 24, 
        borderRadius: 24, 
        alignItems: 'center',
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 12,
    },
    buttonText: { color: COLORS.white, fontSize: 18, fontWeight: '300' },
    error: { ...FONTS.caption, color: COLORS.danger, marginTop: 16, fontWeight: '700' },
    footer: { position: 'absolute', bottom: 40, alignSelf: 'center', ...FONTS.caption, color: COLORS.textSecondary, fontWeight: '700', textTransform: 'uppercase' },
});