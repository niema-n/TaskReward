// =============================================================================
// IMPORTS
// =============================================================================
// React et hooks pour la gestion d'état et des effets
import React, { useContext, useEffect } from "react";
// Composants de base React Native pour l'interface utilisateur
import { View, Text, StyleSheet, Pressable, Image, Animated, ScrollView } from "react-native";
// Gradient linéaire pour les arrière-plans esthétiques
import { LinearGradient } from "expo-linear-gradient";
// Bibliothèque d'icônes vectorielles
import { Ionicons } from "@expo/vector-icons";
// Contextes de l'application pour la gestion globale de l'état
import { RoleContext } from "../contexts/RoleContext";
import { DataContext } from "../DataContext";
// Thème de l'application (couleurs, espacements, etc.)
import { theme } from "../theme";
// Fonctions d'authentification Firebase
import { signOut } from "firebase/auth";
import { auth } from "../firebaseConfig";
// Composant Logo personnalisé
import { Logo } from "../components/Logo";

// =============================================================================
// COMPOSANT BOUTON ANIMÉ
// =============================================================================
// Ce composant crée un bouton avec une animation de redimensionnement (scale) 
// et d'opacité lorsqu'il est pressé, pour un feedback utilisateur agréable.
function AnimatedButton({ style, onPress, children, accessible, accessibilityLabel, gradient }) {
  // Valeurs animées pour l'échelle (taille) et l'opacité
  const scaleAnim = new Animated.Value(1);
  const opacityAnim = new Animated.Value(1);

  // Fonction déclenchée lors de l'appui sur le bouton (réduction légère)
  const handlePressIn = () => {
    Animated.parallel([
      Animated.timing(scaleAnim, { toValue: 0.94, duration: 80, useNativeDriver: true }),
      Animated.timing(opacityAnim, { toValue: 0.8, duration: 80, useNativeDriver: true }),
    ]).start();
  };

  // Fonction déclenchée lors du relâchement (retour à la taille normale)
  const handlePressOut = () => {
    Animated.parallel([
      Animated.timing(scaleAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
      Animated.timing(opacityAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
    ]).start();
  };

  // Le contenu du bouton encapsulé dans une vue animée
  const content = (
    <Animated.View style={{ transform: [{ scale: scaleAnim }], opacity: opacityAnim }}>
      <Pressable
        style={style}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessible={accessible}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
      >
        {children}
      </Pressable>
    </Animated.View>
  );

  // Si un gradient est fourni, on l'applique autour du bouton
  if (gradient) {
    return (
      <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={style}>
        {content}
      </LinearGradient>
    );
  }

  return content;
}

// =============================================================================
// COMPOSANT DIRECT DE STATISTIQUE
// =============================================================================
// Ce composant affiche une carte avec une icône, une valeur et un libellé
// avec une animation d'apparition au chargement.
function StatCard({ label, value, icon, color }) {
  const scaleAnim = new Animated.Value(0.8);
  const opacityAnim = new Animated.Value(0);

  // Animation d'entrée lors du montage du composant
  useEffect(() => {
    Animated.parallel([
      Animated.timing(scaleAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(opacityAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity: opacityAnim, transform: [{ scale: scaleAnim }], flex: 1 }}>
      <LinearGradient colors={[theme.colors.surface, theme.colors.surfaceLight]} style={styles.statCard}>
        <View style={[styles.iconBox, { borderColor: color }]}>
          <Ionicons name={icon} size={24} color={color} />
        </View>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
      </LinearGradient>
    </Animated.View>
  );
}

// =============================================================================
// ÉCRAN D'ACCUEIL (HOME SCREEN)
// =============================================================================
// Écran principal affichant le tableau de bord, les statistiques et les actions
export default function HomeScreen({ navigation }) {
  // Récupération du rôle et du département de l'utilisateur connecté
  const { role, setRole, department, setDepartment } = useContext(RoleContext);
  // Récupération des tâches depuis le contexte de données
  const { tasks } = useContext(DataContext);

  // =============================================================================
  // LOGIQUE MÉTIER
  // =============================================================================

  // Filtrage des tâches selon le rôle
  // Si employé avec un département défini : on montre ses tâches
  // Si admin ou invité : on montre toutes les tâches (ou logique à adapter)
  const deptTasks = department ? tasks.filter((t) => t.department === department) : tasks;

  // Calcul du nombre de tâches en cours ou ouvertes
  const tasksInProgress = deptTasks.filter((t) => t.status === "in_progress" || t.status === "open").length;

  // Calcul du total des points disponibles pour les tâches affichées
  const totalPoints = deptTasks.reduce((sum, t) => sum + (t.points || 0), 0);

  // Fonction de déconnexion
  const logout = async () => {
    try {
      await signOut(auth);
      console.log("✅ Déconnexion réussie");
      // Réinitialisation de l'état local
      setRole("guest");
      setDepartment(null);
    } catch (err) {
      console.error("❌ Erreur de déconnexion:", err);
    }
  };

  // Fonctions de navigation simplifiées pour le mode démo/invité
  // (Ces fonctions semblent manquer dans le code original, elles devraient
  // probablement utiliser navigation.navigate ou setRole pour la démo)
  const loginAsEmployee = () => {
    // Logique pour se connecter en tant qu'employé (ou navigation vers Login)
    navigation.navigate('Login'); // Exemple supposé
  };

  const loginAsAdmin = () => {
    // Logique pour se connecter en tant qu'admin (ou navigation vers Login)
    navigation.navigate('Login'); // Exemple supposé
  };

  // =============================================================================
  // RENDU UI
  // =============================================================================
  return (
    // Fond général avec un dégradé sombre
    <LinearGradient colors={theme.gradients.dark} style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* En-tête avec Logo et Nom de l'entreprise */}
        <View style={styles.header}>
          <Logo size={60} showText={false} />
          <View>
            <Text style={styles.company}>ACME CORP</Text>
            <Text style={styles.tagline}>Plateforme de Performance</Text>
          </View>
        </View>

        {/* Section Héro : Message de bienvenue et motivation */}
        <LinearGradient colors={theme.gradients.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
          <Ionicons name="rocket-outline" size={56} color={theme.colors.text} style={{ marginBottom: 12 }} />
          <Text style={styles.heroTitle}>Maximisez votre potentiel</Text>
          <Text style={styles.heroSubtitle}>Complétez les tâches et gagnez des récompenses exclusives</Text>
        </LinearGradient>

        {/* Grille de statistiques : Cartes affichant les KPI cles */}
        <View style={styles.statsContainer}>
          <StatCard label="Tâches en cours" value={tasksInProgress.toString()} icon="checkmark-circle-outline" color={theme.colors.accent} />
          <StatCard label="Points disponibles" value={totalPoints.toString()} icon="star-outline" color={theme.colors.secondary} />
        </View>

        {/* Carte de mise en avant d'une fonctionnalité */}
        <View style={styles.featureCard}>
          <View style={styles.featureContent}>
            <View style={styles.featureBadge}>
              <Ionicons name="flash-outline" size={18} color={theme.colors.text} />
            </View>
            <Text style={styles.featureTitle}>Système de récompenses avancé</Text>
            <Text style={styles.featureText}>Gagnez des points sur chaque tâche et échangez-les pour des avantages premium</Text>
          </View>
        </View>

        {/* Section d'Appel à l'Action (CTA) */}
        {/* Affiche les boutons de connexion si invité, ou infos profil si connecté */}
        {role === "guest" ? (
          <View style={styles.ctaSection}>
            <AnimatedButton
              gradient={theme.gradients.primary}
              onPress={loginAsEmployee}
              accessible={true}
              accessibilityLabel="Se connecter comme Employé"
              style={styles.primaryBtn}
            >
              <Text style={styles.primaryText}>Employé</Text>
            </AnimatedButton>

            <AnimatedButton
              gradient={theme.gradients.secondary}
              onPress={loginAsAdmin}
              accessible={true}
              accessibilityLabel="Se connecter comme Admin"
              style={styles.secondaryBtn}
            >
              <Text style={styles.secondaryText}>Admin</Text>
            </AnimatedButton>
          </View>
        ) : (
          <View style={styles.ctaSection}>
            {/* Informations du profil utilisateur */}
            <View style={styles.profileInfo}>
              <View style={styles.profileHeader}>
                <Ionicons name={role === "admin" ? "shield-outline" : "person-outline"} size={24} color={theme.colors.accent} />
                <View>
                  <Text style={styles.profileRole}>{role.toUpperCase()}</Text>
                  {department && (
                    <Text style={styles.profileDept}>
                      {department === "IT" ? "Informatique" : department === "HR" ? "RH" : department === "Sales" ? "Ventes" : "Opérations"}
                    </Text>
                  )}
                </View>
              </View>
            </View>
            {/* Bouton de déconnexion */}
            <LinearGradient colors={["rgba(255, 71, 87, 0.2)", "rgba(255, 135, 135, 0.2)"]} style={styles.logoutBtn}>
              <Pressable onPress={logout} style={styles.logoutBtnInner}>
                <Ionicons name="log-out-outline" size={20} color={theme.colors.danger} />
                <Text style={styles.logoutBtnText}>Se déconnecter</Text>
              </Pressable>
            </LinearGradient>
          </View>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

// =============================================================================
// STYLES
// =============================================================================
// Définition des styles pour tous les composants de l'écran
const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 40 },

  // Header styles
  header: { flexDirection: "row", alignItems: "center", paddingTop: theme.spacing.xl, paddingHorizontal: theme.spacing.lg, marginBottom: theme.spacing.xxxl },
  logo: { width: 50, height: 50, marginRight: theme.spacing.lg, resizeMode: "contain" },
  company: { ...theme.typography.h3, color: theme.colors.text },
  tagline: { ...theme.typography.bodySmall, color: theme.colors.textSecondary },

  // Hero section styles
  hero: {
    marginHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.xxxl,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    alignItems: "center",
    marginBottom: theme.spacing.xl,
    ...theme.shadows.high,
  },
  heroTitle: { ...theme.typography.h2, color: theme.colors.text, textAlign: "center", marginBottom: theme.spacing.md },
  heroSubtitle: { ...theme.typography.body, color: "rgba(255,255,255,0.8)", textAlign: "center" },

  // Stats grid styles
  statsContainer: { flexDirection: "row", paddingHorizontal: theme.spacing.lg, marginBottom: theme.spacing.xl, gap: theme.spacing.lg },
  statCard: {
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    alignItems: "center",
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.medium,
  },
  iconBox: { width: 48, height: 48, borderRadius: 12, borderWidth: 2, alignItems: "center", justifyContent: "center", marginBottom: theme.spacing.md },
  statValue: { ...theme.typography.h3, color: theme.colors.text, marginBottom: theme.spacing.xs },
  statLabel: { ...theme.typography.bodySmall, color: theme.colors.textSecondary },

  // Feature card styles
  featureCard: {
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.surfaceLight,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.accent,
  },
  featureContent: { gap: theme.spacing.md },
  featureBadge: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "rgba(0,217,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  featureTitle: { ...theme.typography.h5, color: theme.colors.text },
  featureText: { ...theme.typography.body, color: theme.colors.textSecondary, lineHeight: 20 },

  // CTA & Buttons styles
  ctaSection: { paddingHorizontal: theme.spacing.lg, gap: theme.spacing.lg, marginTop: theme.spacing.xl },
  primaryBtn: { padding: theme.spacing.lg, borderRadius: theme.borderRadius.lg, alignItems: "center", ...theme.shadows.high },
  primaryText: { ...theme.typography.button, color: theme.colors.text },
  secondaryBtn: { padding: theme.spacing.lg, borderRadius: theme.borderRadius.lg, alignItems: "center", ...theme.shadows.high },
  secondaryText: { ...theme.typography.button, color: theme.colors.text },

  // Profile styles
  profileInfo: { paddingHorizontal: theme.spacing.lg, paddingVertical: theme.spacing.lg, backgroundColor: theme.colors.surface, borderRadius: theme.borderRadius.lg },
  profileHeader: { flexDirection: "row", alignItems: "center", gap: theme.spacing.lg },
  profileRole: { ...theme.typography.h5, color: theme.colors.accent, fontWeight: "700" },
  profileDept: { ...theme.typography.caption, color: theme.colors.textSecondary, marginTop: theme.spacing.xs },
  logoutBtn: { borderRadius: theme.borderRadius.lg, ...theme.shadows.low },
  logoutBtnInner: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: theme.spacing.md, paddingVertical: theme.spacing.md },
  logoutBtnText: { ...theme.typography.h5, color: theme.colors.danger },
});
