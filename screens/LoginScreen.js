// =============================================================================
// IMPORTS
// =============================================================================
// Importation de React et des hooks nécessaires (useState pour l'état local, useContext pour l'état global)
import React, { useState, useContext } from "react";
// Importation des composants React Native de base pour construire l'interface
import { View, Text, StyleSheet, Pressable, ScrollView, TextInput, ActivityIndicator } from "react-native";
// Importation du LinearGradient pour les arrière-plans dégradés esthétiques
import { LinearGradient } from "expo-linear-gradient";
// Importation des icônes vectorielles Ion
import { Ionicons } from "@expo/vector-icons";
// Importation du thème global de l'application (couleurs, polices, etc.)
import { theme } from "../theme";
// Importation du contexte de rôle pour gérer la navigation et les permissions basées sur l'utilisateur
import { RoleContext } from "../contexts/RoleContext";
// Importation de la méthode d'authentification par email/mot de passe de Firebase
import { signInWithEmailAndPassword } from "firebase/auth";
// Importation pour interagir avec Firestore (lire/écrire des documents)
import { doc, getDoc, setDoc } from "firebase/firestore";
// Importation de l'instance d'authentification et de la base de données Firebase configurées
import { auth, db } from "../firebaseConfig";
// Importation du composant Logo personnalisé
import { Logo } from "../components/Logo";

// Liste des départements disponibles pour la sélection
const departments = ["IT", "HR", "Sales", "Ops"];

// =============================================================================
// COMPOSANT ECRAN DE CONNEXION
// =============================================================================
// Gère l'authentification de l'utilisateur et la redirection initiale.
// Si l'utilisateur n'a pas de profil complet, il sera invité à sélectionner son département.
export default function LoginScreen() {
  // Récupération des fonctions pour mettre à jour le contexte global (rôle et département)
  const { setRole, setDepartment } = useContext(RoleContext);

  // =============================================================================
  // ÉTATS LOCAUX
  // =============================================================================
  // État pour gérer quelle étape afficher : formulaire de login ('login') ou sélection de département ('department')
  const [step, setStep] = useState("login");
  // États pour les champs du formulaire
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false); // Bascule pour afficher/masquer le mot de passe
  const [selectedDept, setSelectedDept] = useState(null);
  // États pour la gestion de l'UI pendant le chargement et les erreurs
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // =============================================================================
  // LOGIQUE D'AUTHENTIFICATION
  // =============================================================================
  // Fonction asynchrone pour gérer la soumission du formulaire de connexion
  const handleLogin = async () => {
    // Validation basique des champs
    if (!email.trim() || !password.trim()) {
      setError("Veuillez remplir tous les champs");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // 1. Authentification auprès de Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Récupération du profil utilisateur étendu depuis Firestore
      const userDoc = await getDoc(doc(db, "users", user.uid));

      if (userDoc.exists()) {
        const userData = userDoc.data();

        // 3. Mise à jour du contexte global avec les données de l'utilisateur
        setDepartment(userData.department);

        // Définition du rôle (admin ou employé) pour la logique de navigation
        if (userData.role === "admin") {
          setRole("admin");
        } else {
          setRole("employee");
        }
      } else {
        // 4. Si aucun document utilisateur n'existe (première connexion ou données manquantes),
        // on redirige vers l'étape de sélection du département pour compléter le profil.
        setStep("department");
      }
    } catch (err) {
      console.error("Login error:", err);

      // Gestion des erreurs Firebase avec des messages conviviaux pour l'utilisateur
      if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password" || err.code === "auth/user-not-found") {
        setError("Email ou mot de passe incorrect");
      } else if (err.code === "auth/invalid-email") {
        setError("Format d'email invalide");
      } else if (err.code === "auth/too-many-requests") {
        setError("Trop de tentatives. Réessayez plus tard");
      } else if (err.code === "auth/configuration-not-found") {
        setError("Configuration Firebase incorrecte. Veuillez contacter l'administrateur.");
      } else if (err.code === "auth/api-key-not-valid") {
        setError("Clé API Firebase invalide. Veuillez vérifier la configuration.");
      } else {
        // Fallback pour les erreurs non gérées spécifiquement
        console.error("Erreur détaillée:", err.code, err.message);
        setError(`Erreur: ${err.code || "inconnue"}`);
      }
    } finally {
      // Arrêt de l'indicateur de chargement quoi qu'il arrive
      setLoading(false);
    }
  };

  // =============================================================================
  // LOGIQUE DE SÉLECTION DE DÉPARTEMENT
  // =============================================================================
  // Appelé lorsqu'un utilisateur sélectionne son département (si profil incomplet)
  const handleDeptSelect = async (dept) => {
    setSelectedDept(dept);
    setDepartment(dept);

    // Mise à jour ou création du profil utilisateur dans Firestore
    if (auth.currentUser) {
      try {
        const userRef = doc(db, "users", auth.currentUser.uid);
        // On sauvegarde l'email, le département, le rôle par défaut et la date
        await setDoc(userRef, {
          email: auth.currentUser.email,
          department: dept,
          role: "employee",
          createdAt: new Date().toISOString(),
        });
      } catch (err) {
        console.error("Error saving department:", err);
      }
    }

    // Petite pause pour laisser l'UI se mettre à jour avant de changer le rôle global
    // ce qui déclenchera la navigation vers l'écran principal
    setTimeout(() => setRole("employee"), 100);
  };

  // Fonction utilitaire pour obtenir la couleur associée à un département
  const getDeptColor = (dept) => {
    const colors = { IT: theme.colors.accent, HR: theme.colors.success, Sales: theme.colors.secondary, Ops: theme.colors.warning };
    return colors[dept] || theme.colors.primary;
  };

  // =============================================================================
  // RENDU UI
  // =============================================================================
  return (
    <LinearGradient colors={theme.gradients.dark} style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* En-tête avec Logo */}
        <View style={styles.header}>
          <Logo size={120} showText={false} />
          <Text style={styles.title}>ACME CORP</Text>
          <Text style={styles.subtitle}>{step === "login" ? "Se connecter" : "Sélectionner votre département"}</Text>
        </View>

        {/* ÉTAPE 1 : FORMULAIRE DE CONNEXION */}
        {step === "login" && (
          <View style={styles.formContainer}>
            {/* Affichage des erreurs s'il y en a */}
            {error ? (
              <View style={styles.errorContainer}>
                <Ionicons name="alert-circle" size={20} color={theme.colors.danger} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {/* Champ Email */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                placeholder="vous@acme.com"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  setError(""); // Efface l'erreur lors de la saisie
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholderTextColor={theme.colors.textTertiary}
                editable={!loading}
              />
            </View>

            {/* Champ Mot de passe avec bascule visible/masqué */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Mot de passe</Text>
              <View style={styles.passwordInputContainer}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="••••••••"
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    setError("");
                  }}
                  secureTextEntry={!showPassword}
                  placeholderTextColor={theme.colors.textTertiary}
                  editable={!loading}
                />
                <Pressable onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                  <Ionicons name={showPassword ? "eye-outline" : "eye-off-outline"} size={20} color={theme.colors.textSecondary} />
                </Pressable>
              </View>
            </View>

            {/* Lien Mot de passe oublié (visuel seulement pour l'instant) */}
            <Pressable style={styles.forgotBtn}>
              <Text style={styles.forgotText}>Mot de passe oublié?</Text>
            </Pressable>

            {/* Bouton de Connexion */}
            <LinearGradient colors={theme.gradients.primary} style={styles.loginBtn}>
              <Pressable onPress={handleLogin} style={styles.loginBtnInner} disabled={loading}>
                {loading ? (
                  <ActivityIndicator size="small" color={theme.colors.text} />
                ) : (
                  <>
                    <Text style={styles.loginBtnText}>Se connecter</Text>
                    <Ionicons name="arrow-forward" size={20} color={theme.colors.text} />
                  </>
                )}
              </Pressable>
            </LinearGradient>

            {/* Séparateur 'OU' */}
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OU</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Lien vers l'Inscription */}
            <View style={styles.signupContainer}>
              <Text style={styles.signupText}>Nouveau dans ACME?</Text>
              <Pressable onPress={() => setRole("signup")}>
                <Text style={styles.signupLink}>Créer un compte</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* ÉTAPE 2 : SÉLECTION DE DÉPARTEMENT */}
        {/* Affiché uniquement si l'utilisateur n'a pas encore de département assigné */}
        {step === "department" && (
          <View style={styles.stepContainer}>
            {/* Bouton retour */}
            <Pressable onPress={() => setStep("login")} style={styles.backBtn}>
              <Ionicons name="chevron-back" size={24} color={theme.colors.accent} />
              <Text style={styles.backText}>Retour</Text>
            </Pressable>

            <Text style={styles.stepTitle}>Sélectionnez votre département</Text>
            <Text style={styles.stepDesc}>Chaque département a ses propres tâches</Text>

            {/* Grille des départements */}
            <View style={styles.deptGrid}>
              {departments.map((dept) => (
                <Pressable
                  key={dept}
                  style={[
                    styles.deptCard,
                    selectedDept === dept && styles.deptCardSelected,
                  ]}
                  onPress={() => handleDeptSelect(dept)}
                >
                  <LinearGradient
                    colors={[getDeptColor(dept) + "20", getDeptColor(dept) + "05"]}
                    style={styles.deptCardInner}
                  >
                    <View style={[styles.deptIcon, { backgroundColor: getDeptColor(dept) + "30" }]}>
                      <Ionicons
                        name={dept === "IT" ? "code-outline" : dept === "HR" ? "people-outline" : dept === "Sales" ? "trending-up-outline" : "cog-outline"}
                        size={28}
                        color={getDeptColor(dept)}
                      />
                    </View>
                    <Text style={styles.deptName}>
                      {dept === "IT" ? "Informatique" : dept === "HR" ? "RH" : dept === "Sales" ? "Ventes" : "Opérations"}
                    </Text>
                  </LinearGradient>
                </Pressable>
              ))}
            </View>
          </View>
        )}

      </ScrollView>
    </LinearGradient>
  );
}

// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: "center", paddingVertical: theme.spacing.xl },
  // Header styles
  header: { alignItems: "center", marginBottom: theme.spacing.xl },
  logoContainer: { width: 80, height: 80, borderRadius: theme.borderRadius.xl, alignItems: "center", justifyContent: "center", marginBottom: theme.spacing.lg },
  title: { ...theme.typography.h2, color: theme.colors.text, marginBottom: theme.spacing.xs },
  subtitle: { ...theme.typography.body, color: theme.colors.textSecondary },
  // Form styles
  formContainer: { paddingHorizontal: theme.spacing.lg, marginBottom: theme.spacing.xl },
  inputGroup: { marginBottom: theme.spacing.lg },
  label: { ...theme.typography.body, color: theme.colors.text, marginBottom: theme.spacing.sm, fontWeight: "600" },
  input: { borderWidth: 1, borderColor: theme.colors.border, padding: theme.spacing.md, borderRadius: theme.borderRadius.md, backgroundColor: theme.colors.surface, color: theme.colors.text },
  passwordInputContainer: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.md, backgroundColor: theme.colors.surface },
  passwordInput: { flex: 1, padding: theme.spacing.md, color: theme.colors.text },
  eyeIcon: { paddingRight: theme.spacing.md },
  forgotBtn: { alignSelf: "flex-end", marginBottom: theme.spacing.lg },
  forgotText: { ...theme.typography.bodySmall, color: theme.colors.accent },
  // Buttons styles
  loginBtn: { borderRadius: theme.borderRadius.lg, ...theme.shadows.medium, marginBottom: theme.spacing.lg },
  loginBtnInner: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: theme.spacing.md, paddingVertical: theme.spacing.md },
  loginBtnText: { ...theme.typography.h5, color: theme.colors.text },
  // Divider styles
  divider: { flexDirection: "row", alignItems: "center", gap: theme.spacing.md, marginVertical: theme.spacing.lg },
  dividerLine: { flex: 1, height: 1, backgroundColor: theme.colors.border },
  dividerText: { ...theme.typography.bodySmall, color: theme.colors.textSecondary },
  adminBtn: { borderRadius: theme.borderRadius.lg, ...theme.shadows.low, marginBottom: theme.spacing.lg },
  adminBtnInner: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: theme.spacing.md, paddingVertical: theme.spacing.md },
  adminBtnText: { ...theme.typography.h5, color: theme.colors.primary },
  // Signup section styles
  signupContainer: { alignItems: "center", gap: theme.spacing.xs, paddingHorizontal: theme.spacing.lg },
  signupText: { ...theme.typography.body, color: theme.colors.textSecondary },
  signupLink: { ...theme.typography.h5, color: theme.colors.accent },
  // Error styles
  errorContainer: { flexDirection: "row", alignItems: "center", gap: theme.spacing.sm, backgroundColor: theme.colors.danger + "20", padding: theme.spacing.md, borderRadius: theme.borderRadius.md, marginBottom: theme.spacing.lg, borderWidth: 1, borderColor: theme.colors.danger + "40" },
  errorText: { ...theme.typography.bodySmall, color: theme.colors.danger, flex: 1 },
  // Department step styles
  stepContainer: { paddingHorizontal: theme.spacing.lg, marginBottom: theme.spacing.xl },
  stepTitle: { ...theme.typography.h3, color: theme.colors.text, marginBottom: theme.spacing.md },
  stepDesc: { ...theme.typography.body, color: theme.colors.textSecondary, marginBottom: theme.spacing.lg },
  backBtn: { flexDirection: "row", alignItems: "center", gap: theme.spacing.sm, marginBottom: theme.spacing.lg },
  backText: { ...theme.typography.body, color: theme.colors.accent },
  deptGrid: { gap: theme.spacing.md },
  deptCard: { borderRadius: theme.borderRadius.lg, overflow: "hidden" },
  deptCardSelected: { borderWidth: 2, borderColor: theme.colors.primary },
  deptCardInner: { alignItems: "center", paddingVertical: theme.spacing.xl, paddingHorizontal: theme.spacing.lg },
  deptIcon: { width: 56, height: 56, borderRadius: theme.borderRadius.lg, alignItems: "center", justifyContent: "center", marginBottom: theme.spacing.md },
  deptName: { ...theme.typography.h5, color: theme.colors.text },
});
