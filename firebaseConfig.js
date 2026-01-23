// =============================================================================
// CONFIGURATION FIREBASE - TASKREWARD
// =============================================================================
// Ce fichier configure la connexion à Firebase pour l'application
// Contient les clés d'API et l'initialisation des services

import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { initializeAuth, getReactNativePersistence, getAuth } from "firebase/auth";
import AsyncStorage from '@react-native-async-storage/async-storage';

// =============================================================================
// CONFIGURATION DU PROJET FIREBASE
// =============================================================================
// 🔒 SÉCURITÉ: Ces clés sont publiques et sécurisées pour les applications mobiles
// Pour obtenir ces clés: Firebase Console > Project Settings > General
const firebaseConfig = {
  apiKey: "AIzaSyBE4OJWI4uo9JkQcAGCM8iOt4zWWvnM9jU",
  authDomain: "taskreward-5ee12.firebaseapp.com",
  projectId: "taskreward-5ee12",
  storageBucket: "taskreward-5ee12.firebasestorage.app",
  messagingSenderId: "34108449584",
  appId: "1:34108449584:web:c5cb05cab5f2e01eefdef5",
  measurementId: "G-4HYRBHKFM8"
};

// =============================================================================
// INITIALISATION DE L'APPLICATION FIREBASE
// =============================================================================
// Évite les réinitialisations multiples qui causent des erreurs
let app;
if (getApps().length === 0) {
  // Première initialisation de l'application
  app = initializeApp(firebaseConfig);
  console.log("🔥 Firebase initialisé avec succès");
} else {
  // Récupération de l'application déjà initialisée
  app = getApps()[0];
  console.log("🔄 Firebase déjà initialisé, utilisation de l'instance existante");
}

// =============================================================================
// INITIALISATION DE FIRESTORE (Base de données)
// =============================================================================
export const db = getFirestore(app);

// =============================================================================
// INITIALISATION DE L'AUTHENTIFICATION
// =============================================================================
// Configuration avec persistance React Native pour maintenir la session
let auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
  });
  console.log("🔐 Auth Firebase initialisé avec persistance AsyncStorage");
} catch (error) {
  // L'auth est déjà initialisée (cas fréquent en développement)
  auth = getAuth(app);
  console.log("🔄 Auth Firebase déjà initialisé, utilisation de l'instance existante");
}

export { auth };
export default app;
