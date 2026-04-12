export const COLORS = {
    primary: '#4285F4', // Google Blue
    secondary: '#34A853', // Google Green
    accent: '#FBBC05', // Google Yellow
    danger: '#EA4335', // Google Red
    macosGlass: 'rgba(255, 255, 255, 0.15)',
    macosGlassHighlight: 'rgba(255, 255, 255, 0.7)',
    white: '#FFFFFF',
    text: '#FFFFFF', // High contrast on dark cool background
    textSecondary: 'rgba(255, 255, 255, 0.7)',
};

export const SIZES = {
    padding: 20,
    radius: 30, // macOS rounding
    h1: 34,
    h2: 24,
    h3: 18,
    body: 16,
    caption: 12,
};

export const FONTS = {
    h1: { fontSize: SIZES.h1, fontWeight: '300', color: COLORS.text },
    h2: { fontSize: SIZES.h2, fontWeight: '300', color: COLORS.text },
    h3: { fontSize: SIZES.h3, fontWeight: '300', color: COLORS.text },
    body: { fontSize: SIZES.body, fontWeight: '300', color: COLORS.text },
    caption: { fontSize: SIZES.caption, fontWeight: '300', color: COLORS.textSecondary },
};
