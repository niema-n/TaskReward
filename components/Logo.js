// =============================================================================
// COMPOSANT LOGO - IDENTITÉ VISUELLE DE TASKREWARD
// =============================================================================
// Ce composant affiche le logo de l'application avec deux variantes:
// - Logo complet (avec texte) pour les écrans principaux
// - LogoIcon (icône seule) pour les espaces réduits

import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle, Rect, Line, Path, Text, Defs, LinearGradient, Stop, Filter } from 'react-native-svg';

// =============================================================================
// LOGO COMPLET - AVEC TEXTE "TASKREWARD"
// =============================================================================
// Représente l'identité complète de l'application
// Symbolise: Tâches (checklist) + Récompenses (étoile)
export const Logo = ({ size = 200, showText = true }) => {
  const scale = size / 200;
  
  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 200 200">
        {/* Définition des gradients pour les effets visuels */}
        <Defs>
          {/* Gradient principal bleu pour les tâches */}
          <LinearGradient id="primaryGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#0066FF" />
            <Stop offset="100%" stopColor="#4D9FFF" />
          </LinearGradient>
          
          {/* Gradient secondaire orange pour les récompenses */}
          <LinearGradient id="secondaryGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#FF6B35" />
            <Stop offset="100%" stopColor="#FF8C5C" />
          </LinearGradient>
          
          {/* Gradient d'accentuation cyan pour les highlights */}
          <LinearGradient id="accentGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#00D9FF" />
            <Stop offset="100%" stopColor="#00E5E0" />
          </LinearGradient>
        </Defs>
        
        {/* Fond circulaire avec bordure */}
        <Circle 
          cx="100" 
          cy="100" 
          r="90" 
          fill="#1A1F2E" 
          stroke="#2A3142" 
          strokeWidth="2"
        />
        
        {/* Icône principale - Checklist (TÂCHES) */}
        <Rect 
          x="40" 
          y="60" 
          width="60" 
          height="80" 
          rx="12" 
          fill="url(#primaryGradient)"
        />
        
        {/* Lignes de la checklist */}
        <Line x1="50" y1="80" x2="90" y2="80" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round"/>
        <Line x1="50" y1="95" x2="90" y2="95" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round"/>
        <Line x1="50" y1="110" x2="90" y2="110" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round"/>
        <Line x1="50" y1="125" x2="90" y2="125" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round"/>
        
        {/* Cases à cocher */}
        <Rect x="50" y="75" width="8" height="8" rx="2" fill="#00D9FF"/>
        <Rect x="50" y="90" width="8" height="8" rx="2" fill="#00D9FF"/>
        <Rect x="50" y="105" width="8" height="8" rx="2" fill="#00D9FF"/>
        <Rect x="50" y="120" width="8" height="8" rx="2" fill="#00D9FF"/>
        
        {/* Étoile (RÉCOMPENSES) */}
        <Path 
          d="M 120,75 L 127,90 L 143,92 L 132,103 L 135,119 L 120,112 L 105,119 L 108,103 L 97,92 L 113,90 Z" 
          fill="url(#secondaryGradient)" 
          stroke="#FFFFFF" 
          strokeWidth="2"
        />
        
        {/* Texte "TaskReward" */}
        {showText && (
          <Text 
            x="100" 
            y="165" 
            fontSize="18" 
            fontWeight="bold" 
            textAnchor="middle" 
            fill="#FFFFFF"
            fontFamily="Arial"
          >
            TaskReward
          </Text>
        )}
      </Svg>
    </View>
  );
};

// =============================================================================
// LOGO ICÔNE - VERSION COMPRESSÉE
// =============================================================================
// Version réduite du logo pour les espaces limités (header, navigation, etc.)
export const LogoIcon = ({ size = 64 }) => {
  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 64 64">
        {/* Réutilisation des mêmes gradients pour cohérence visuelle */}
        <Defs>
          <LinearGradient id="primaryGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#0066FF" />
            <Stop offset="100%" stopColor="#4D9FFF" />
          </LinearGradient>
          
          <LinearGradient id="secondaryGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#FF6B35" />
            <Stop offset="100%" stopColor="#FF8C5C" />
          </LinearGradient>
          
          <LinearGradient id="accentGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#00D9FF" />
            <Stop offset="100%" stopColor="#00E5E0" />
          </LinearGradient>
        </Defs>
        
        {/* Fond circulaire réduit */}
        <Circle 
          cx="32" 
          cy="32" 
          r="28" 
          fill="#1A1F2E" 
          stroke="#2A3142" 
          strokeWidth="1"
        />
        
        {/* Icône simplifiée */}
        <Rect 
          x="8" 
          y="16" 
          width="20" 
          height="26" 
          rx="4" 
          fill="url(#primaryGradient)"
        />
        
        {/* Lignes de checklist simplifiées */}
        <Line x1="12" y1="21" x2="24" y2="21" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round"/>
        <Line x1="12" y1="26" x2="24" y2="26" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round"/>
        <Line x1="12" y1="31" x2="24" y2="31" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round"/>
        <Line x1="12" y1="36" x2="24" y2="36" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round"/>
        
        {/* Cases à cocher simplifiées */}
        <Rect x="12" y="19.5" width="3" height="3" rx="0.5" fill="#00D9FF"/>
        <Rect x="12" y="24.5" width="3" height="3" rx="0.5" fill="#00D9FF"/>
        <Rect x="12" y="29.5" width="3" height="3" rx="0.5" fill="#00D9FF"/>
        <Rect x="12" y="34.5" width="3" height="3" rx="0.5" fill="#00D9FF"/>
        
        {/* Étoile simplifiée */}
        <Path 
          d="M 38,21 L 40,26 L 45,26.5 L 41.5,30 L 42.5,35 L 38,33 L 33.5,35 L 34.5,30 L 31,26.5 L 36,26 Z" 
          fill="url(#secondaryGradient)" 
          stroke="#FFFFFF" 
          strokeWidth="0.5"
        />
      </Svg>
    </View>
  );
};

// =============================================================================
// STYLES DU COMPOSANT
// =============================================================================
const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

// =============================================================================
// EXPORT PAR DÉFAUT
// =============================================================================
export default Logo;
