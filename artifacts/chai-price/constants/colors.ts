const primary = "#C8762F";
const primaryDark = "#A85E22";
const background = "#FAFAF8";
const backgroundDark = "#0F0E0C";
const surface = "#FFFFFF";
const surfaceDark = "#1C1A17";
const cardDark = "#252219";
const border = "#EDE9E3";
const borderDark = "#2E2B25";
const textPrimary = "#1A1714";
const textSecondary = "#7C7268";
const textTertiary = "#B5AFA8";
const destructive = "#E05252";

export default {
  light: {
    primary,
    primaryDark,
    background,
    surface,
    card: surface,
    border,
    text: textPrimary,
    textSecondary,
    textTertiary,
    tint: primary,
    tabIconDefault: textTertiary,
    tabIconSelected: primary,
    destructive,
    inputBackground: "#F5F2ED",
    shadow: "rgba(0,0,0,0.08)",
    totalBg: "#FEF7ED",
    totalBorder: "#F5E4C8",
  },
  dark: {
    primary,
    primaryDark,
    background: backgroundDark,
    surface: surfaceDark,
    card: cardDark,
    border: borderDark,
    text: "#F5F0E8",
    textSecondary: "#9A9188",
    textTertiary: "#5A554E",
    tint: primary,
    tabIconDefault: "#5A554E",
    tabIconSelected: primary,
    destructive,
    inputBackground: "#1C1A17",
    shadow: "rgba(0,0,0,0.4)",
    totalBg: "#1E1A12",
    totalBorder: "#3A2E1A",
  },
};
