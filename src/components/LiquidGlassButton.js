import React from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import LiquidGlassBox from './LiquidGlassBox';

/**
 * LiquidGlassButton - A standardized glass navigation/action button.
 * Uses the core LiquidGlassBox engine for consistency.
 */
const LiquidGlassButton = ({ 
    children, 
    onPress, 
    style, 
    radius = 16,
    containerStyle,
}) => {
    return (
        <TouchableOpacity 
            onPress={onPress} 
            activeOpacity={0.7} 
            style={[styles.wrapper, containerStyle]}
        >
            <LiquidGlassBox 
                radius={radius} 
                style={[styles.button, style]}
            >
                {children}
            </LiquidGlassBox>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    wrapper: {
        overflow: 'hidden',
    },
    button: {
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1, // Thinner border for small buttons
        borderColor: 'rgba(255, 255, 255, 0.3)',
    },
});

export default LiquidGlassButton;
