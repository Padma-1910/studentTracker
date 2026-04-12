import React from 'react';
import Svg, { Path, G } from 'react-native-svg';

const AnnouncementsIcon = ({ size = 24, color = '#FFFFFF', style }) => (
    <Svg 
        width={size} 
        height={size} 
        viewBox="0 0 512 512" 
        style={style}
    >
        <G fill="none" stroke={color} strokeWidth="32" strokeLinecap="round" strokeLinejoin="round">
            {/* Outline Megaphone - Matches User Image */}
            <Path d="M160 192v128l64 32v-192l-64 32z" strokeWidth="40" />
            <Path d="M224 160l160-80v256l-160-80v-96z" strokeWidth="40" />
            <Path d="M384 80c32 0 48 32 48 64v128c0 32-16 64-48 64" strokeWidth="40" />
            
            {/* Handle */}
            <Path d="M180 340l20 40h40l-10-40" strokeWidth="40" />
            
            {/* Sound Lines */}
            <Path d="M460 160c10 20 10 50 0 70" strokeWidth="40" />
            <Path d="M490 130c20 30 20 90 0 120" strokeWidth="40" />
        </G>
    </Svg>
);

export default AnnouncementsIcon;
