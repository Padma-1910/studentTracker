import React from 'react';
import Svg, { Path, G, Rect } from 'react-native-svg';

const MaterialsIcon = ({ size = 24, color = '#FFFFFF', style }) => (
    <Svg 
        width={size} 
        height={size} 
        viewBox="0 0 512 512" 
        style={style}
    >
        <G fill="none" stroke={color} strokeWidth="32" strokeLinecap="round" strokeLinejoin="round">
            {/* Document Outline */}
            <Path d="M416 221.25V416a48 48 0 01-48 48H144a48 48 0 01-48-48V96a48 48 0 0148-48h98.75a48 48 0 0133.94 14.06L401.94 187.31A48 48 0 01416 221.25z" />
            
            {/* Dog-ear fold */}
            <Path d="M256 56v120a32 32 0 0032 32h120" />
            
            {/* Horizontal Lines */}
            <Path d="M176 288h160" />
            <Path d="M176 368h160" />
            <Path d="M176 208h48" />
        </G>
    </Svg>
);

export default MaterialsIcon;
