// =============================================================================
// POINT D'ENTÉE PRINCIPAL - TASKREWARD
// =============================================================================
// Ce fichier est le point d'entrée de l'application React Native
// Il enregistre le composant racine auprès du registre d'applications

import { registerRootComponent } from 'expo';

import App from './App';

// =============================================================================
// ENREGISTREMENT DE L'APPLICATION
// =============================================================================
// registerRootComponent() effectue plusieurs actions importantes:
// 1. Enregistre le composant App comme composant racine
// 2. Configure l'environnement approprié (Expo Go ou build natif)
// 3. Assure la compatibilité avec les différentes plateformes
registerRootComponent(App);
