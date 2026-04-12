import React from 'react';
import Svg, { Path, G, Circle } from 'react-native-svg';

const BacklogIcon = ({ size = 24, color = '#FFFFFF', style }) => (
    <Svg 
        width={size} 
        height={size} 
        viewBox="0 0 512 512" 
        style={style}
    >
        <G fill="none" stroke={color} strokeWidth="32" strokeLinecap="round" strokeLinejoin="round">
            {/* Document Outline with Warning Style */}
            <Path d="M416 416a48 48 0 01-48 48H144a48 48 0 01-48-48V96a48 48 0 0148-48h224a48 48 0 0148 48v320z" />
            
            {/* Exclamation Mark in Center */}
            <Path d="M256 160v120" strokeWidth="40" />
            <Circle cx="256" cy="360" r="24" fill={color} stroke="none" />
            
            {/* Diagonal "Failed" Slash Accent */}
            <Path d="M128 416L384 96" strokeOpacity="0.15" strokeWidth="20" />
        </G>
    </Svg>
);

export default BacklogIcon;
