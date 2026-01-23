// =============================================================================
// THÈME DE L'APPLICATION TASKREWARD
// =============================================================================
// Ce fichier définit tous les styles et couleurs utilisés dans l'application
// Design moderne avec mode sombre et gradients dynamiques

export const theme = {
  // =============================================================================
  // PALETTE DE COULEURS
  // =============================================================================
  colors: {
    // Couleurs principales - Gradients bleus
    primary: "#0066FF",        // Bleu principal pour les actions
    primaryLight: "#4D9FFF",    // Bleu clair pour les survols
    primaryDark: "#0052CC",     // Bleu foncé pour les bordures
    
    // Couleurs secondaires - Gradients oranges
    secondary: "#FF6B35",       // Orange secondaire
    secondaryLight: "#FF8C5C",   // Orange clair
    secondaryDark: "#E85420",    // Orange foncé
    
    // Couleurs d'accentuation
    accent: "#00D9FF",          // Cyan pour les highlights
    success: "#00D084",         // Vert pour les succès
    warning: "#FFB627",         // Jaune pour les avertissements
    danger: "#FF4757",          // Rouge pour les erreurs
    
    // Couleurs de fond - Mode sombre
    background: "#0F1419",       // Fond principal très sombre
    surface: "#1A1F2E",         // Surface des cartes et modals
    surfaceLight: "#252B3A",     // Surface légèrement plus claire
    
    // Couleurs de texte
    text: "#FFFFFF",              // Texte principal blanc
    textSecondary: "#B0B8C1",    // Texte secondaire gris clair
    textTertiary: "#7A8390",      // Texte tertiaire gris foncé
    
    // Couleurs sémantiques
    border: "#2A3142",           // Bordures des champs
    shadow: "rgba(0, 0, 0, 0.3)", // Ombres portées
    divider: "#1E2330",
    overlay: "rgba(0,0,0,0.5)",
  },

  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
    xxxl: 48,
  },

  typography: {
    h1: { fontSize: 32, fontWeight: "800", lineHeight: 40, letterSpacing: -0.5 },
    h2: { fontSize: 28, fontWeight: "800", lineHeight: 36, letterSpacing: -0.3 },
    h3: { fontSize: 24, fontWeight: "700", lineHeight: 32 },
    h4: { fontSize: 18, fontWeight: "700", lineHeight: 26 },
    h5: { fontSize: 16, fontWeight: "600", lineHeight: 24 },
    body: { fontSize: 14, fontWeight: "500", lineHeight: 21 },
    bodySmall: { fontSize: 12, fontWeight: "500", lineHeight: 18 },
    caption: { fontSize: 11, fontWeight: "500", lineHeight: 16 },
    button: { fontSize: 15, fontWeight: "700", letterSpacing: 0.5 },
  },

  shadows: {
    low: { elevation: 2, shadowColor: "#000000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4 },
    medium: { elevation: 8, shadowColor: "#000000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
    high: { elevation: 16, shadowColor: "#000000", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 16 },
    glow: { elevation: 12, shadowColor: "#0066FF", shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.25, shadowRadius: 12 },
  },

  borderRadius: {
    sm: 6,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999,
  },

  gradients: {
    primary: ["#0066FF", "#4D9FFF"],
    secondary: ["#FF6B35", "#FF8C5C"],
    accent: ["#00D9FF", "#00E5E0"],
    success: ["#00D084", "#33E0A0"],
    premium: ["#6366F1", "#8B5CF6"],
    dark: ["#1A1F2E", "#252B3A"],
  },
};
