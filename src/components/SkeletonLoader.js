import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';

const SkeletonLoader = ({ width, height, borderRadius = 8, style }) => {
    const pulseAnim = useRef(new Animated.Value(0.12)).current;

    useEffect(() => {
        const pulse = Animated.sequence([
            Animated.timing(pulseAnim, {
                toValue: 0.25,
                duration: 1200,
                useNativeDriver: true,
            }),
            Animated.timing(pulseAnim, {
                toValue: 0.12,
                duration: 1200,
                useNativeDriver: true,
            }),
        ]);

        Animated.loop(pulse).start();
    }, [pulseAnim]);

    return (
        <View style={[styles.container, { width, height, borderRadius }, style]}>
            <Animated.View 
                style={[
                    StyleSheet.absoluteFill, 
                    { 
                        backgroundColor: '#FFFFFF',
                        opacity: pulseAnim,
                        borderRadius
                    }
                ]} 
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        overflow: 'hidden',
    },
});

export default SkeletonLoader;
