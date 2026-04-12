import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Animated, Dimensions, Image, StatusBar } from 'react-native';
import { COLORS } from '../constants/theme';

const { width, height } = Dimensions.get('window');

/**
 * LiquidBackground - Implements an infinite scrolling tech-themed background
 * with a dark overlay to match the macOS Liquid Glass aesthetic.
 */
export default function LiquidBackground({ children }) {
  const scrollAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Infinite animation: scrolls background image from 0 to -height, then resets
    Animated.loop(
      Animated.timing(scrollAnim, {
        toValue: -height,
        duration: 30000, // 30 seconds for a full loop
        useNativeDriver: true,
      })
    ).start();
  }, [scrollAnim]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Moving Background Layer */}
      <View style={styles.backgroundWrapper}>
        <Animated.View 
          style={[
            styles.imageContainer,
            { transform: [{ translateY: scrollAnim }] }
          ]}
        >
          {/* Tiled Images for seamless looping */}
          <Image 
            source={require('../assets/bg_cool.png')} 
            style={styles.bgImage}
            resizeMode="cover"
          />
          <Image 
            source={require('../assets/bg_cool.png')} 
            style={styles.bgImage}
            resizeMode="cover"
          />
        </Animated.View>
      </View>

      {/* Deep Dark Overlay */}
      <View style={styles.overlay} />

      {/* Content Layer */}
      <View style={{ flex: 1, zIndex: 20 }}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  imageContainer: {
    height: height * 2,
    width: width,
  },
  bgImage: {
    height: height,
    width: width,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)', 
  },
});
