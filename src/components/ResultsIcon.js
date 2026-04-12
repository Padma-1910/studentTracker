import React from 'react';
import Svg, { Path, G, Circle } from 'react-native-svg';

const ResultsIcon = ({ size = 24, color = '#FFFFFF', style }) => (
    <Svg 
        width={size} 
        height={size} 
        viewBox="0 0 512 512" 
        style={style}
    >
        <G fill="none" stroke={color} strokeWidth="32" strokeLinecap="round" strokeLinejoin="round">
            {/* Document Outline */}
            <Path d="M416 416a48 48 0 01-48 48H144a48 48 0 01-48-48V96a48 48 0 0148-48h224a48 48 0 0148 48v320z" />
            
            {/* A+ Text Representation */}
            <Path d="M288 128l48 128h-96L288 128z" strokeWidth="24" />
            <Path d="M240 224h96" strokeWidth="24" />
            <Path d="M352 144v64M320 176h64" strokeWidth="24" />
            
            {/* Lines */}
            <Path d="M144 144h80" />
            <Path d="M144 208h64" />
            <Path d="M144 272h224" />
            <Path d="M144 336h224" />
            
            {/* Seal/Badge at Bottom Left */}
            <Path d="M160 416a32 32 0 100-64 32 32 0 000 64z" />
            <Path d="M144 384h32M144 400h32" strokeWidth="16" />
        </G>
    </Svg>
);

export default ResultsIcon;
