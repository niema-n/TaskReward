// =============================================================================
// COMPOSANT LAZY SCREEN - ÉCRAN DE CHARGEMENT
// =============================================================================
// Ce composant s'affiche pendant le chargement d'un écran en lazy loading
// Il fournit une expérience utilisateur cohérente avec un indicateur de chargement

import React, { Suspense } from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { theme } from '../theme';

// =============================================================================
// COMPOSANT D'ÉCRAN DE CHARGEMENT
// =============================================================================
// Utilisé dans App.js pour envelopper les écrans chargés en lazy
// Affiche un spinner et un texte pendant que l'écran se charge
const LoadingScreen = () => (
  <View style={{ 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: theme.colors.background 
  }}>
    {/* Spinner de chargement avec la couleur principale du thème */}
    <ActivityIndicator size="large" color={theme.colors.primary} />
    
    {/* Texte informatif pendant le chargement */}
    <Text style={{ 
      color: theme.colors.textSecondary, 
      marginTop: theme.spacing.md,
      fontSize: 14 
    }}>
      Chargement...
    </Text>
  </View>
);

// =============================================================================
// WRAPPER POUR ÉCRANS LAZY-LOADED
// =============================================================================
// Permet d'envelopper n'importe quel composant avec un fallback de chargement
export const LazyScreen = ({ children, fallback = <LoadingScreen /> }) => (
  <Suspense fallback={fallback}>
    {children}
  </Suspense>
);

// =============================================================================
// EXPORT PAR DÉFAUT
// =============================================================================
export default LoadingScreen;
