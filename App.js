// =============================================================================
// IMPORTATIONS
// =============================================================================
import React, { useState, useContext, useEffect, lazy, Suspense } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { View, ActivityIndicator, Text } from "react-native";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "./firebaseConfig";

// =============================================================================
// LAZY LOADING - Amélioration des performances
// =============================================================================
// Les écrans ne sont chargés que lorsqu'ils sont utilisés
// Réduit le temps de démarrage et la mémoire utilisée
const HomeScreen = lazy(() => import("./screens/HomeScreen"));
const TasksScreen = lazy(() => import("./screens/TasksScreen"));
const RewardsScreen = lazy(() => import("./screens/RewardsScreen"));
const AdminScreen = lazy(() => import("./screens/AdminScreen"));
const SignInScreen = lazy(() => import("./screens/SignInScreen"));
const LoginScreen = lazy(() => import("./screens/LoginScreen"));

// =============================================================================
// IMPORTATIONS DES CONTEXTES ET SERVICES
// =============================================================================
import { DataProvider, DataContext } from "./DataContext"; // Gestion des données (tâches, récompenses, employés)
import { RoleContext } from "./contexts/RoleContext"; // Gestion des rôles utilisateur
import { theme } from "./theme"; // Thème de l'application

// =============================================================================
// CONFIGURATION DE LA NAVIGATION
// =============================================================================
const Tab = createBottomTabNavigator();

// =============================================================================
// COMPOSANT PRINCIPAL - Gestion de l'état d'authentification
// =============================================================================
function AppContent() {
  // Récupération des données depuis le DataContext
  const { loading, error, loadDataFromFirestore = () => { } } = useContext(DataContext);

  // États locaux pour l'authentification et les permissions
  const [role, setRole] = useState("guest"); // Rôle: guest, employee, admin
  const [department, setDepartment] = useState(null); // Département: IT, HR, Sales, Ops
  const [authLoading, setAuthLoading] = useState(true); // État de chargement de l'auth

  // =============================================================================
  // EFFET - Surveillance des changements d'authentification
  // =============================================================================
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        console.log("✅ Utilisateur connecté:", user.email);

        try {
          // Récupération du profil utilisateur depuis Firestore
          const userDoc = await getDoc(doc(db, "users", user.uid));

          if (userDoc.exists()) {
            const userData = userDoc.data();
            console.log("📋 Profil chargé:", userData);

            // Mise à jour des états avec les données de Firestore
            setDepartment(userData.department);
            setRole(userData.role || "employee");

            // Chargement des données partagées une fois authentifié
            await loadDataFromFirestore();
          } else {
            console.warn("⚠️ Profil utilisateur non trouvé dans Firestore");
            setRole("guest");
            setDepartment(null);
          }
        } catch (error) {
          console.error("❌ Erreur chargement profil:", error);
          setRole("guest");
          setDepartment(null);
        }
      } else {
        console.log("🔴 Utilisateur déconnecté");
        // Réinitialisation des états lors de la déconnexion
        setRole("guest");
        setDepartment(null);
      }

      // Arrêt du chargement d'authentification
      setAuthLoading(false);
    });

    // Nettoyage de l'écouteur d'authentification
    return unsubscribe;
  }, []); // [] = exécuté une seule fois au montage

  // Show loading screen while checking authentication
  if (authLoading || loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: theme.colors.background }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={{ color: theme.colors.textSecondary, marginTop: 16 }}>Chargement...</Text>
      </View>
    );
  }

  // Show error if any
  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: theme.colors.background }}>
        <Text style={{ color: theme.colors.danger }}>Erreur de connexion: {error}</Text>
      </View>
    );
  }

  // Auth screens - not using tabs
  if (role === "guest" || role === "signup") {
    return (
      <RoleContext.Provider value={{ role, setRole, department, setDepartment }}>
        <NavigationContainer>
          <Suspense fallback={
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: theme.colors.background }}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
              <Text style={{ color: theme.colors.textSecondary, marginTop: theme.spacing.md }}>Chargement...</Text>
            </View>
          }>
            <SignInScreen />
          </Suspense>
        </NavigationContainer>
      </RoleContext.Provider>
    );
  }

  if (role === "login") {
    return (
      <RoleContext.Provider value={{ role, setRole, department, setDepartment }}>
        <NavigationContainer>
          <Suspense fallback={
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: theme.colors.background }}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
              <Text style={{ color: theme.colors.textSecondary, marginTop: theme.spacing.md }}>Chargement...</Text>
            </View>
          }>
            <LoginScreen />
          </Suspense>
        </NavigationContainer>
      </RoleContext.Provider>
    );
  }

  // Employee/Admin screens - using tabs
  if (role === "employee") {
    return (
      <RoleContext.Provider value={{ role, setRole, department, setDepartment }}>
        <NavigationContainer>
          <Suspense fallback={
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: theme.colors.background }}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
              <Text style={{ color: theme.colors.textSecondary, marginTop: theme.spacing.md }}>Chargement...</Text>
            </View>
          }>
            <Tab.Navigator
              screenOptions={({ route }) => ({
                headerShown: true,
                tabBarIcon: ({ color, size }) => {
                  let icon = "home-outline";
                  if (route.name === "Home") icon = "home-outline";
                  if (route.name === "Tasks") icon = "list-outline";
                  if (route.name === "Rewards") icon = "gift-outline";
                  return <Ionicons name={icon} size={size} color={color} />;
                },
              })}
            >
              <Tab.Screen name="Home" component={HomeScreen} options={{ title: "Accueil" }} />
              <Tab.Screen name="Tasks" component={TasksScreen} options={{ title: "Tâches" }} />
              <Tab.Screen name="Rewards" component={RewardsScreen} options={{ title: "Cadeaux" }} />
            </Tab.Navigator>
          </Suspense>
        </NavigationContainer>
      </RoleContext.Provider>
    );
  }

  if (role === "admin") {
    return (
      <RoleContext.Provider value={{ role, setRole, department, setDepartment }}>
        <NavigationContainer>
          <Suspense fallback={
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: theme.colors.background }}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
              <Text style={{ color: theme.colors.textSecondary, marginTop: theme.spacing.md }}>Chargement...</Text>
            </View>
          }>
            <Tab.Navigator
              screenOptions={({ route }) => ({
                headerShown: true,
                tabBarIcon: ({ color, size }) => {
                  let icon = "settings-outline";
                  if (route.name === "Home") icon = "home-outline";
                  if (route.name === "Admin") icon = "settings-outline";
                  return <Ionicons name={icon} size={size} color={color} />;
                },
              })}
            >
              <Tab.Screen name="Home" component={HomeScreen} options={{ title: "Accueil" }} />
              <Tab.Screen name="Admin" component={AdminScreen} options={{ title: "Administration" }} />
            </Tab.Navigator>
          </Suspense>
        </NavigationContainer>
      </RoleContext.Provider>
    );
  }

  // Fallback - shouldn't reach here
  return null;
}

export default function App() {
  return (
    <DataProvider>
      <AppContent />
    </DataProvider>
  );
}