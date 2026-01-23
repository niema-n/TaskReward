// =============================================================================
// ROLE CONTEXT - GESTION DES RÔLES UTILISATEURS
// =============================================================================
// Ce contexte gère les permissions et l'accès aux fonctionnalités de l'application
// Il contrôle qui voit quoi et qui peut faire quoi dans TaskReward

import React from 'react';

// =============================================================================
// CRÉATION DU CONTEXT DE RÔLES
// =============================================================================
// Valeurs par défaut : utilisateur non connecté (invité)
export const RoleContext = React.createContext({
  role: "guest",           // Rôle actuel: guest, employee, admin
  setRole: () => {},     // Fonction pour modifier le rôle
  department: null,        // Département actuel: IT, HR, Sales, Ops
  setDepartment: () => {}, // Fonction pour modifier le département
});

// =============================================================================
// UTILISATION DES RÔLES DANS L'APPLICATION
// =============================================================================
// 
// 🎯 RÔLE "GUEST" (invité) :
// - Peut voir : SignInScreen, LoginScreen
// - Ne peut pas accéder : HomeScreen, TasksScreen, RewardsScreen, AdminScreen
//
// 👤 RÔLE "EMPLOYEE" (employé) :
// - Peut voir : HomeScreen, TasksScreen, RewardsScreen
// - Peut faire : Valider les tâches de son département
// - Ne peut pas accéder : AdminScreen (gestion complète)
//
// 👑 RÔLE "ADMIN" (administrateur) :
// - Peut voir : Tous les écrans
// - Peut faire : Toutes les actions (CRUD tâches, récompenses, employés)
//
// 🏢 DÉPARTEMENTS :
// - IT : Informatique et développement
// - HR : Ressources humaines  
// - Sales : Ventes et marketing
// - Ops : Opérations et logistique
//
// 📱 UTILISATION CONCRÈTE :
// Dans App.js, le RoleContext.Provider enveloppe toute l'application
// et conditionne l'affichage des écrans selon le rôle de l'utilisateur
