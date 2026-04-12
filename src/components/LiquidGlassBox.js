import React from 'react';
import { StyleSheet, View, Platform } from 'react-native';
import Svg, { Rect, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import { COLORS, SIZES } from '../constants/theme';

/**
 * LiquidGlassBox - A macOS-inspired container that implements the provided
 * 'Liquid Glass' effect. Includes specular highlights (inner shadows) and
 * simulated SVG distortion for that fluid refractive look.
 */
export default function LiquidGlassBox({ children, style, contentStyle, radius = SIZES.radius }) {
  const flattenedStyle = StyleSheet.flatten(style) || {};

  // Extract layout-related styles to apply to the content layer
  const {
    padding,
    paddingHorizontal,
    paddingVertical,
    paddingLeft,
    paddingRight,
    paddingTop,
    paddingBottom,
    alignItems,
    justifyContent,
    flexDirection,
    flexWrap,
    ...containerStyle
  } = flattenedStyle;

  const extractedContentStyle = {
    padding,
    paddingHorizontal,
    paddingVertical,
    paddingLeft,
    paddingRight,
    paddingTop,
    paddingBottom,
    alignItems,
    justifyContent,
    flexDirection,
    flexWrap,
  };

  return (
    <View style={[styles.container, containerStyle, { borderRadius: radius }]}>
      {/* Base Frosted Layer */}
      <View style={[styles.frosted, { borderRadius: radius }]} pointerEvents="none" />

      {/* Shine Gradient Layer */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg height="100%" width="100%">
          <Defs>
            <SvgLinearGradient id="shine" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="white" stopOpacity="0.2" />
              <Stop offset="0.4" stopColor="white" stopOpacity="0" />
              <Stop offset="0.6" stopColor="white" stopOpacity="0" />
              <Stop offset="1" stopColor="white" stopOpacity="0.1" />
            </SvgLinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#shine)" rx={radius} />
        </Svg>
      </View>

      {/* Specular Highlight Layer (Top-Left Brilliance) */}
      <View style={[styles.highlight, { borderRadius: radius }]} pointerEvents="none" />
      
      {/* Secondary Inner Glow */}
      <View style={[styles.innerGlow, { borderRadius: radius }]} pointerEvents="none" />

      {/* Depth Layer (Bottom-Right Shadow) */}
      <View style={[styles.depth, { borderRadius: radius }]} pointerEvents="none" />

      {/* Content Layer */}
      <View style={[styles.content, extractedContentStyle, contentStyle]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)', 
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.4)', // Higher brilliance
    elevation: 8,
  },
  content: {
    zIndex: 10,
  },
  highlight: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    borderRightWidth: 0,
    borderBottomWidth: 0,
    borderTopWidth: 0,
    zIndex: 5,
  },
  innerGlow: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    margin: 2,
    zIndex: 4,
  },
  depth: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 0, 0, 0.3)',
    borderLeftWidth: 0,
    borderTopWidth: 0,
    zIndex: 6,
  },
  frosted: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)', // Slightly deeper obsidian
  }
});
