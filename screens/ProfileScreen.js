// =============================================================================
// IMPORTS
// =============================================================================
// React et hooks (useEffect pour les animations, useContext pour les données)
import React, { useEffect, useContext, useState } from "react";
// Composants React Native pour l'interface et les animations
import { View, Text, StyleSheet, Pressable, Animated, ScrollView } from "react-native";
// Icônes vectorielles pour l'UI
import { Ionicons } from "@expo/vector-icons";
// Dégradés de couleurs
import { LinearGradient } from "expo-linear-gradient";
// Thème global (couleurs, espacements...)
import { theme } from "../theme";
// Import des données utilisateur et contexte
import { DataContext } from "../DataContext";
import { RoleContext } from "../contexts/RoleContext";

// =============================================================================
// COMPOSANT BOUTON ANIMÉ
// =============================================================================
// Bouton avec une animation de rebond (scale) lors du clic
function AnimatedButton({ style, onPress, children, accessible, accessibilityLabel }) {
  // Valeur animée pour l'échelle du bouton
  const scaleAnim = new Animated.Value(1);

  const handlePress = () => {
    // Séquence d'animation : réduction puis retour à la taille normale (effet rebond)
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.96, duration: 100, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();
    // Appel de la fonction onPress passée en prop
    onPress?.();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable style={style} onPress={handlePress} accessible={accessible} accessibilityLabel={accessibilityLabel} accessibilityRole="button">
        {children}
      </Pressable>
    </Animated.View>
  );
}

// =============================================================================
// ÉCRAN DE PROFIL
// =============================================================================
// Affiche les informations de l'utilisateur, ses statistiques et ses réalisations
export default function ProfileScreen() {
  // Récupération des données utilisateur depuis les contextes
  const { user, tasks: userTasks, rewards } = useContext(DataContext);
  const { role, department } = useContext(RoleContext);
  
  // États pour les données utilisateur
  const [userData, setUserData] = useState({
    name: user?.name || "Utilisateur",
    role: user?.role || role || "Employé",
    department: user?.department || department || "Non spécifié",
    totalPoints: user?.totalPoints || 0,
    completedTasks: userTasks?.filter(t => t.status === 'done').length || 0
  });

  // Valeurs animées pour les compteurs de points et de tâches
  const points = new Animated.Value(0);
  const tasksAnimated = new Animated.Value(0);

  // Animation des compteurs au chargement de l'écran
  useEffect(() => {
    // Animation vers les vraies valeurs
    Animated.parallel([
      Animated.timing(points, { 
        toValue: userData.totalPoints, 
        duration: 1500, 
        useNativeDriver: false 
      }),
      Animated.timing(tasksAnimated, { 
        toValue: userData.completedTasks, 
        duration: 1500, 
        useNativeDriver: false 
      }),
    ]).start();
  }, [userData]);

  // Interpolation pour convertir la valeur animée en chaîne de caractères
  const pointsInterpolated = points.interpolate({
    inputRange: [0, userData.totalPoints || 100],
    outputRange: ["0", String(userData.totalPoints || "0")],
  });

  const tasksInterpolated = tasksAnimated.interpolate({
    inputRange: [0, userData.completedTasks || 10],
    outputRange: ["0", String(userData.completedTasks || "0")],
  });

  // Fonction pour modifier le profil
  const handleEditProfile = () => {
    console.log("Modification du profil pour:", userData.name);
    // TODO: Ouvrir un modal ou une page de modification
    // Navigation vers EditProfileScreen ou ouverture d'un modal
  };

  // =============================================================================
  // RENDU UI
  // =============================================================================
  return (
    <LinearGradient colors={theme.gradients.dark} style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* CARTE DE PROFIL PRINCIPALE (HÉROS) */}
        <LinearGradient colors={theme.gradients.primary} style={styles.heroCard}>
          <View style={styles.avatarSection}>
            {/* Avatar de l'utilisateur avec bordure et fond semi-transparent */}
            <LinearGradient colors={["rgba(255,255,255,0.2)", "rgba(255,255,255,0.05)"]} style={styles.avatar}>
              <Ionicons
                name="person"
                size={48}
                color={theme.colors.text}
                accessible={true}
                accessibilityLabel="Avatar utilisateur"
              />
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{userData.name}</Text>
              <Text style={styles.role}>{userData.role}</Text>
              <Text style={styles.department}>{userData.department}</Text>
            </View>
          </View>

          {/* Badges de statut (Actif, Série en cours...) */}
          <View style={styles.badgeRow}>
            <View style={styles.badge}>
              <Ionicons name="star" size={16} color={theme.colors.warning} />
              <Text style={styles.badgeText}>Actif</Text>
            </View>
            <View style={styles.badge}>
              <Ionicons name="flame" size={16} color={theme.colors.danger} />
              <Text style={styles.badgeText}>Steak +5</Text>
            </View>
          </View>
        </LinearGradient>

        {/* CARTES DE STATISTIQUES (GRID) */}
        <View style={styles.statsGrid}>
          {/* Carte Tâches Complétées */}
          <LinearGradient colors={[theme.colors.surface, theme.colors.surfaceLight]} style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: "rgba(0, 208, 132, 0.2)" }]}>
              <Ionicons
                name="checkmark-done"
                size={24}
                color={theme.colors.success}
                accessible={true}
                accessibilityLabel="Tâches complétées"
              />
            </View>
            {/* Affichage animé du nombre */}
            <Animated.Text style={styles.statNumber}>{tasksInterpolated}</Animated.Text>
            <Text style={styles.statLabel}>Tâches complétées</Text>
          </LinearGradient>

          {/* Carte Points Gagnés */}
          <LinearGradient colors={[theme.colors.surface, theme.colors.surfaceLight]} style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: "rgba(255, 182, 39, 0.2)" }]}>
              <Ionicons
                name="star"
                size={24}
                color={theme.colors.warning}
                accessible={true}
                accessibilityLabel="Points gagnés"
              />
            </View>
            <Animated.Text style={styles.statNumber}>{pointsInterpolated}</Animated.Text>
            <Text style={styles.statLabel}>Points gagnés</Text>
          </LinearGradient>
        </View>

        {/* SECTION RÉALISATIONS (ACHIEVEMENTS) */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Réalisations</Text>
          <View style={styles.achievements}>
            {/* Badge Top 10 */}
            <View
              style={[styles.achievementBadge, { backgroundColor: "rgba(255, 182, 39, 0.2)" }]}
              accessible={true}
              accessibilityLabel="Réalisation: Top 10"
            >
              <Ionicons name="trophy" size={28} color={theme.colors.warning} />
              <Text style={styles.achievementLabel}>Top 10</Text>
            </View>
            {/* Badge Rapidité */}
            <View
              style={[styles.achievementBadge, { backgroundColor: "rgba(99, 102, 241, 0.2)" }]}
              accessible={true}
              accessibilityLabel="Réalisation: Rapidité"
            >
              <Ionicons name="flash-outline" size={28} color={theme.colors.primary} />
              <Text style={styles.achievementLabel}>Rapidité</Text>
            </View>
            {/* Badge Fidèle */}
            <View
              style={[styles.achievementBadge, { backgroundColor: "rgba(139, 92, 246, 0.2)" }]}
              accessible={true}
              accessibilityLabel="Réalisation: Fidèle"
            >
              <Ionicons name="heart" size={28} color="#A78BFA" />
              <Text style={styles.achievementLabel}>Fidèle</Text>
            </View>
          </View>
        </View>

        {/* BOUTON MODIFIER LE PROFIL */}
        <AnimatedButton
          style={styles.editBtn}
          onPress={handleEditProfile}
          accessible={true}
          accessibilityLabel="Modifier le profil"
        >
          <LinearGradient colors={theme.gradients.secondary} style={styles.editBtnGradient}>
            <Ionicons name="pencil" size={20} color={theme.colors.text} />
            <Text style={styles.editText}>Modifier le profil</Text>
          </LinearGradient>
        </AnimatedButton>
      </ScrollView>
    </LinearGradient>
  );
}

// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingBottom: theme.spacing.xl,
  },
  // Style de la carte héros (profil principal)
  heroCard: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.xl,
    marginHorizontal: theme.spacing.md,
    marginTop: theme.spacing.lg,
    borderRadius: theme.borderRadius.xl,
    ...theme.shadows.large,
  },
  avatarSection: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: theme.spacing.xl,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    marginRight: theme.spacing.lg,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
  },
  name: {
    ...theme.typography.h2,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  role: {
    ...theme.typography.body,
    color: "rgba(255,255,255,0.8)",
  },
  badgeRow: {
    flexDirection: "row",
    gap: theme.spacing.md,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.xs,
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  badgeText: {
    color: theme.colors.text,
    ...theme.typography.bodySmall,
    fontWeight: "600",
  },
  // Grille des statistiques
  statsGrid: {
    flexDirection: "row",
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    marginTop: theme.spacing.xl,
  },
  statCard: {
    flex: 1,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    alignItems: "center",
    ...theme.shadows.medium,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: theme.spacing.md,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: "900",
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  statLabel: {
    ...theme.typography.bodySmall,
    color: theme.colors.textSecondary,
    textAlign: "center",
  },
  // Section réalisations
  section: {
    marginTop: theme.spacing.xl,
    paddingHorizontal: theme.spacing.md,
  },
  sectionTitle: {
    ...theme.typography.h3,
    color: theme.colors.text,
    marginBottom: theme.spacing.lg,
  },
  achievements: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: theme.spacing.md,
  },
  achievementBadge: {
    flex: 1,
    paddingVertical: theme.spacing.lg,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    alignItems: "center",
    ...theme.shadows.medium,
  },
  achievementLabel: {
    ...theme.typography.bodySmall,
    color: theme.colors.text,
    marginTop: theme.spacing.sm,
    fontWeight: "600",
    textAlign: "center",
  },
  // Bouton d'édition
  editBtn: {
    marginHorizontal: theme.spacing.md,
    marginTop: theme.spacing.xl,
    overflow: "hidden",
    borderRadius: theme.borderRadius.md,
  },
  editBtnGradient: {
    flexDirection: "row",
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    justifyContent: "center",
    alignItems: "center",
    gap: theme.spacing.md,
  },
  editText: {
    color: theme.colors.text,
    ...theme.typography.button,
    fontWeight: "700",
  },
});
