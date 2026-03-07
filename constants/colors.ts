const THEMES = {
  dark: {
    bg: "#0A0E1A",
    bgCard: "#111827",
    bgElevated: "#1A2035",
    border: "#1E2D45",
    borderLight: "#243450",
    accent: "#E8547A",
    accentSoft: "#F4899F",
    accentDim: "rgba(232, 84, 122, 0.15)",
    accentGlow: "rgba(232, 84, 122, 0.35)",
    text: "#F0F4FF",
    textSecondary: "#8899BB",
    textMuted: "#4A5878",
    bubbleMe: "#E8547A",
    bubblePartner: "#1A2035",
    tint: "#E8547A",
    tabIconDefault: "#4A5878",
    tabIconSelected: "#E8547A",
    success: "#4ECDC4",
    warning: "#FFB347",
    gold: "#FFD700",
    gradient: { start: "#E8547A", end: "#B83A5C" },
  },
  light: {
    bg: "#F5F7FA",
    bgCard: "#FFFFFF",
    bgElevated: "#FFFFFF",
    border: "#D1D5DB",
    borderLight: "#E5E7EB",
    accent: "#E8547A",
    accentSoft: "#F4899F",
    accentDim: "rgba(232, 84, 122, 0.08)",
    accentGlow: "rgba(232, 84, 122, 0.15)",
    text: "#111827",
    textSecondary: "#4B5563",
    textMuted: "#9CA3AF",
    bubbleMe: "#E8547A",
    bubblePartner: "#F3F4F6",
    tint: "#E8547A",
    tabIconDefault: "#9CA3AF",
    tabIconSelected: "#E8547A",
    success: "#4ECDC4",
    warning: "#FFB347",
    gold: "#FFD700",
    gradient: { start: "#E8547A", end: "#B83A5C" },
  },
};

let currentTheme: keyof typeof THEMES = 'dark';

const COLORS = THEMES[currentTheme];

export const setTheme = (theme: keyof typeof THEMES) => {
  currentTheme = theme;
  Object.assign(COLORS, THEMES[theme]);
};

export const getTheme = () => currentTheme;

export { THEMES };
export default COLORS;
