import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path, Circle, Defs, LinearGradient, Stop, G, Line, Rect, Text as SvgText } from 'react-native-svg';
import { COLORS, SIZES, FONTS } from '../constants/theme';
import LiquidGlassBox from './LiquidGlassBox';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CHART_WIDTH = SCREEN_WIDTH - (SIZES.padding * 4) - 24;
const CHART_HEIGHT = 200;

/**
 * Helper to calculate control points for smooth Bezier curves
 */
const controlPoints = (current, previous, next, reverse) => {
    const p = previous || current;
    const n = next || current;
    const smoothing = 0.2;
    const length = Math.sqrt(Math.pow(n.x - p.x, 2) + Math.pow(n.y - p.y, 2));
    const angle = Math.atan2(n.y - p.y, n.x - p.x) + (reverse ? Math.PI : 0);
    const x = current.x + Math.cos(angle) * length * smoothing;
    const y = current.y + Math.sin(angle) * length * smoothing;
    return { x, y };
};

const getBezierPath = (points) => {
    if (points.length < 2) return '';
    return points.reduce((acc, point, i, a) => {
        if (i === 0) return `M ${point.x},${point.y}`;
        const cp1 = controlPoints(a[i - 1], a[i - 2], point);
        const cp2 = controlPoints(point, a[i - 1], a[i + 1], true);
        return `${acc} C ${cp1.x},${cp1.y} ${cp2.x},${cp2.y} ${point.x},${point.y}`;
    }, '');
};

const calculateRegression = (pts) => {
    const n = pts.length;
    if (n < 2) return { m: 0, b: pts[0]?.cgpa || 0 };
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
    pts.forEach((pt, i) => {
        sumX += i;
        sumY += pt.cgpa;
        sumXY += i * pt.cgpa;
        sumX2 += i * i;
    });
    const m = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const b = (sumY - m * sumX) / n;
    return { m, b };
};

export default function ResultAnalyzerNative({ data = [] }) {
    const fallbackData = [
        { semester: "Sem 1", cgpa: 7.8 },
        { semester: "Sem 2", cgpa: 8.1 },
        { semester: "Sem 3", cgpa: 8.4 },
        { semester: "Sem 4", cgpa: 8.2 },
        { semester: "Sem 5", cgpa: 8.5 },
    ];

    const actualDataSource = data.length > 0 ? data : fallbackData;
    const { m, b } = useMemo(() => calculateRegression(actualDataSource), [actualDataSource]);

    // Metrics
    const cgpas = actualDataSource.length > 0 ? actualDataSource.map(d => d.cgpa) : [0];
    const latestCGPA = (cgpas[cgpas.length - 1] || 0);
    const totalCredits = actualDataSource.length * 20;
    const trend = m || 0;

    // Chart Mapping
    const minCGPA = 5, maxCGPA = 10, range = maxCGPA - minCGPA;
    const xStep = CHART_WIDTH / (actualDataSource.length - 1);
    const getY = (val) => CHART_HEIGHT - ((val - minCGPA) / range * CHART_HEIGHT);
    const getX = (i) => i * xStep;

    const points = actualDataSource.map((pt, i) => ({ x: getX(i), y: getY(pt.cgpa), val: pt.cgpa }));
    const createPath = (pts) => getBezierPath(pts);

    return (
        <LiquidGlassBox style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Performance Trend</Text>
                {trend > 0 && (
                    <View style={[styles.trendBadge, { backgroundColor: 'rgba(52, 168, 83, 0.1)' }]}>
                        <Text style={[styles.trendBadgeText, { color: '#34A853' }]}>+{trend.toFixed(1)} Improved</Text>
                    </View>
                )}
            </View>

            <View style={styles.metricsGrid}>
                <View style={styles.metricCard}>
                    <Text style={styles.metricLabel}>Current CGPA</Text>
                    <Text style={styles.metricValue}>{latestCGPA.toFixed(2)}</Text>
                </View>
                <View style={[styles.metricCard, { backgroundColor: 'rgba(255,255,255,0.02)' }]}>
                    <Text style={styles.metricLabel}>Total Credits</Text>
                    <Text style={styles.metricValue}>{totalCredits}</Text>
                </View>
            </View>

            {actualDataSource.length > 0 ? (
                <View style={styles.chartWrapper}>
                    <View style={styles.yAxis}>
                        {[10, 8, 5, 0].map(val => (
                            <Text key={val} style={styles.yText}>{val}</Text>
                        ))}
                    </View>

                    <View style={styles.svgWrapper}>
                        <Svg height={CHART_HEIGHT} width="100%">
                            <Defs>
                                <LinearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
                                    <Stop offset="0" stopColor={COLORS.primary} stopOpacity="1" />
                                    <Stop offset="1" stopColor={COLORS.primary} stopOpacity="0.5" />
                                </LinearGradient>
                            </Defs>
                            {points.length > 1 && (
                                <Path
                                    d={createPath(points)}
                                    fill="none"
                                    stroke="url(#lineGrad)"
                                    strokeWidth="4"
                                    strokeLinecap="round"
                                />
                            )}
                            {points.map((p, i) => (
                                <G key={i}>
                                    <Circle 
                                        cx={p.x} cy={p.y} r="6" 
                                        fill={COLORS.white} 
                                        stroke={COLORS.primary} 
                                        strokeWidth="2" 
                                    />
                                    <SvgText
                                        x={p.x}
                                        y={p.y - 15}
                                        fontSize="10"
                                        fill="#fff"
                                        fontWeight="300"
                                        textAnchor="middle"
                                    >
                                        {p.val.toFixed(1)}
                                    </SvgText>
                                </G>
                            ))}
                        </Svg>
                    </View>
                </View>
            ) : (
                <View style={[styles.chartWrapper, { justifyContent: 'center', alignItems: 'center' }]}>
                    <Text style={styles.legendText}>No semester data yet</Text>
                </View>
            )}

            <View style={styles.footer}>
                <View style={styles.legend}>
                    <View style={styles.legendItem}>
                        <View style={[styles.dot, { backgroundColor: COLORS.primary }]} />
                        <Text style={styles.legendText}>Semester SGPA</Text>
                    </View>
                </View>
            </View>
        </LiquidGlassBox>
    );
}

const styles = StyleSheet.create({
    container: {
        borderRadius: 36,
        marginHorizontal: SIZES.padding,
        marginBottom: 24,
        padding: SIZES.padding,
    },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
    title: { ...FONTS.h3, color: COLORS.white, fontSize: 18, fontWeight: '300' },
    trendBadge: { 
        paddingHorizontal: 16, 
        paddingVertical: 8, 
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    trendBadgeText: { fontSize: 10, fontWeight: '300', textTransform: 'uppercase' },
    metricsGrid: { flexDirection: 'row', gap: 16, marginBottom: 32 },
    metricCard: {
        flex: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 24,
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    metricLabel: { fontSize: 10, color: 'rgba(255,255,255,0.4)', fontWeight: '300', textTransform: 'uppercase', marginBottom: 6 },
    metricValue: { fontSize: 32, fontWeight: '300', color: COLORS.white },
    chartWrapper: { flexDirection: 'row', height: CHART_HEIGHT, paddingHorizontal: 12 },
    yAxis: { justifyContent: 'space-between', height: CHART_HEIGHT, paddingRight: 16 },
    yText: { fontSize: 10, color: 'rgba(255,255,255,0.3)', fontWeight: '300' },
    svgWrapper: { flex: 1 },
    footer: { marginTop: 24, borderTopWidth: 1, borderTopColor: 'rgba(255, 255, 255, 0.05)', paddingTop: 20 },
    legend: { flexDirection: 'row', justifyContent: 'center', gap: 24 },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    dot: { width: 8, height: 8, borderRadius: 4 },
    legendText: { fontSize: 11, color: 'rgba(255,255,255,0.5)', fontWeight: '300' },
});
