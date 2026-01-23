// =============================================================================
// IMPORTS
// =============================================================================
// Importation de React et des hooks essentiels
import React, { useState, useContext, useEffect } from "react";
// Composants UI de base de React Native
import { View, Text, StyleSheet, Pressable, ScrollView, TextInput, ActivityIndicator } from "react-native";
// Dégradés pour le styling
import { LinearGradient } from "expo-linear-gradient";
// Icônes
import { Ionicons } from "@expo/vector-icons";
// Thème global
import { theme } from "../theme";
// Contexte de rôle pour la gestion de la navigation post-inscription
import { RoleContext } from "../contexts/RoleContext";
// Méthodes Firebase pour la création de compte
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebaseConfig";
// Composant Logo
import { Logo } from "../components/Logo";

const departments = ["IT", "HR", "Sales", "Ops"];
// Fournisseurs SSO simulés pour l'exemple
const ssoProviders = [
  { name: "ACME Enterprise", icon: "business", color: "#00D9FF" },
];

// =============================================================================
// COMPOSANT ECRAN D'INSCRIPTION (Nommé SignInScreen mais gère l'Inscription)
// =============================================================================
// Ce screen gère un flux d'inscription en plusieurs étapes :
// 1. SSO (Single Sign-On) ou choix de créer un compte classique
// 2. Sélection du département
// 3. Formulaire final (Nom, Email, Mot de passe)
export default function SignInScreen() {
  const { setRole, setDepartment, role } = useContext(RoleContext);

  // Détermine l'étape initiale selon si on vient du bouton "Signup" de l'accueil ou non
  const initialStep = role === "signup" ? "department" : "sso";

  // États pour la gestion du flux et du formulaire
  const [step, setStep] = useState(initialStep); // sso -> department -> name
  const [selectedSSO, setSelectedSSO] = useState({ name: "ACME Enterprise", icon: "business", color: "#00D9FF" });
  const [selectedDept, setSelectedDept] = useState(null);

  // Champs du formulaire
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // État de chargement et erreurs
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // =============================================================================
  // GESTION DES ÉTAPES
  // =============================================================================

  // Étape 1 validée : Fournisseur SSO choisi (simulé ici, mène à la sélection de département)
  const handleSSOSelect = (sso) => {
    setSelectedSSO(sso);
    setStep("department");
  };

  // Étape 2 validée : Département choisi
  const handleDeptSelect = (dept) => {
    setSelectedDept(dept);
    setStep("name"); // Passage à l'étape finale
  };

  // =============================================================================
  // LOGIQUE D'INSCRIPTION
  // =============================================================================

  // Validation simple de l'email par Regex
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Soumission du formulaire final
  const handleSignUp = async () => {
    // 1. Validations des champs
    if (!fullName.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      setError("Veuillez remplir tous les champs");
      return;
    }

    if (!validateEmail(email)) {
      setError("Format d'email invalide");
      return;
    }

    if (password !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas");
      return;
    }

    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // 2. Création de l'utilisateur dans Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 3. Création du profil utilisateur dans Firestore
      await setDoc(doc(db, "users", user.uid), {
        name: fullName,
        email: email,
        department: selectedDept, // Le département est stocké dans le profil
        role: "employee", // Rôle par défaut à l'inscription
        createdAt: new Date().toISOString(),
      });

      console.log("✅ User created successfully:", user.uid);

      // 4. Mise à jour du contexte pour rediriger l'utilisateur vers l'app
      setDepartment(selectedDept);
      setTimeout(() => setRole("employee"), 100);
    } catch (err) {
      console.error("Sign up error:", err);

      // Gestion des erreurs spécifiques Firebase pour l'affichage
      if (err.code === "auth/email-already-in-use") {
        setError("Cet email est déjà utilisé");
      } else if (err.code === "auth/invalid-email") {
        setError("Format d'email invalide");
      } else if (err.code === "auth/weak-password") {
        setError("Mot de passe trop faible");
      } else if (err.code === "auth/network-request-failed") {
        setError("Erreur de connexion réseau");
      } else if (err.code === "auth/configuration-not-found") {
        setError("Configuration Firebase incorrecte. Veuillez contacter l'administrateur.");
      } else if (err.code === "auth/api-key-not-valid") {
        setError("Clé API Firebase invalide. Veuillez vérifier la configuration.");
      } else {
        console.error("Erreur détaillée:", err.code, err.message);
        setError(`Erreur: ${err.code || "inconnue"}`);
      }
    } finally {
      setLoading(false);
    }
  };

  // Helper pour les couleurs de département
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
        {/* En-tête Global */}
        <View style={styles.header}>
          <Logo size={120} showText={false} />
          <Text style={styles.title}>ACME CORP</Text>
          <Text style={styles.subtitle}>Performance Platform</Text>
        </View>

        {/* ÉTAPE 1 : SSO (Optionnel ou Initial) */}
        {step === "sso" && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Bienvenue à ACME CORP</Text>
            <Text style={styles.stepDesc}>Connectez-vous avec votre compte entreprise</Text>

            <View style={styles.ssoGrid}>
              {ssoProviders.map((provider) => (
                <Pressable
                  key={provider.name}
                  style={styles.ssoCard}
                  onPress={() => handleSSOSelect(provider)}
                >
                  <LinearGradient
                    colors={[provider.color + "20", provider.color + "05"]}
                    style={styles.ssoCardInner}
                  >
                    <Ionicons name={provider.icon} size={32} color={provider.color} />
                    <Text style={styles.ssoCardText}>{provider.name}</Text>
                  </LinearGradient>
                </Pressable>
              ))}
            </View>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OU</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Lien vers Login */}
            <View style={styles.loginLinkContainer}>
              <Text style={styles.loginLinkText}>Vous avez déjà un compte?</Text>
              <Pressable onPress={() => setRole("login")}>
                <Text style={styles.loginLink}>Se connecter</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* ÉTAPE 2 : SÉLECTION DE DÉPARTEMENT */}
        {step === "department" && selectedSSO && (
          <View style={styles.stepContainer}>
            <Pressable onPress={() => setStep("sso")} style={styles.backBtn}>
              <Ionicons name="chevron-back" size={24} color={theme.colors.accent} />
              <Text style={styles.backText}>Retour</Text>
            </Pressable>

            <Text style={styles.stepTitle}>Sélectionnez votre département</Text>
            <Text style={styles.stepDesc}>Chaque département a ses propres tâches</Text>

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

        {/* ÉTAPE 3 : FORMULAIRE FINAL */}
        {step === "name" && selectedDept && (
          <View style={styles.stepContainer}>
            <Pressable onPress={() => setStep("department")} style={styles.backBtn}>
              <Ionicons name="chevron-back" size={24} color={theme.colors.accent} />
              <Text style={styles.backText}>Retour</Text>
            </Pressable>

            <Text style={styles.stepTitle}>Complétez votre profil</Text>
            <Text style={styles.stepDesc}>SSO: {selectedSSO.name} • Département: {selectedDept}</Text>

            {/* Affichage des erreurs */}
            {error ? (
              <View style={styles.errorContainer}>
                <Ionicons name="alert-circle" size={20} color={theme.colors.danger} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <View style={styles.formContainer}>
              {/* Nom Complet */}
              <TextInput
                style={styles.input}
                placeholder="Nom complet"
                value={fullName}
                onChangeText={(text) => {
                  setFullName(text);
                  setError("");
                }}
                placeholderTextColor={theme.colors.textTertiary}
                editable={!loading}
              />

              {/* Email */}
              <TextInput
                style={styles.input}
                placeholder="Email professionnel"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  setError("");
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholderTextColor={theme.colors.textTertiary}
                editable={!loading}
              />

              {/* Mot de passe */}
              <View>
                <Text style={styles.label}>Mot de passe (min. 8 caractères)</Text>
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

              {/* Confirmation Mot de passe */}
              <View>
                <Text style={styles.label}>Confirmer le mot de passe</Text>
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChangeText={(text) => {
                    setConfirmPassword(text);
                    setError("");
                  }}
                  secureTextEntry={!showPassword}
                  placeholderTextColor={theme.colors.textTertiary}
                  editable={!loading}
                />
              </View>

              {/* Bouton Créer mon compte */}
              <LinearGradient colors={theme.gradients.primary} style={styles.signUpBtn}>
                <Pressable onPress={handleSignUp} style={styles.signUpBtnInner} disabled={loading}>
                  {loading ? (
                    <ActivityIndicator size="small" color={theme.colors.text} />
                  ) : (
                    <>
                      <Text style={styles.signUpBtnText}>Créer mon compte</Text>
                      <Ionicons name="arrow-forward" size={20} color={theme.colors.text} />
                    </>
                  )}
                </Pressable>
              </LinearGradient>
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
  header: { alignItems: "center", marginBottom: theme.spacing.xl },
  logoContainer: { width: 80, height: 80, borderRadius: theme.borderRadius.xl, alignItems: "center", justifyContent: "center", marginBottom: theme.spacing.lg },
  title: { ...theme.typography.h2, color: theme.colors.text, marginBottom: theme.spacing.xs },
  subtitle: { ...theme.typography.body, color: theme.colors.textSecondary },
  stepContainer: { paddingHorizontal: theme.spacing.lg, marginBottom: theme.spacing.xl },
  stepTitle: { ...theme.typography.h3, color: theme.colors.text, marginBottom: theme.spacing.md },
  stepDesc: { ...theme.typography.body, color: theme.colors.textSecondary, marginBottom: theme.spacing.lg },
  ssoGrid: { gap: theme.spacing.md, marginBottom: theme.spacing.lg },
  ssoCard: { borderRadius: theme.borderRadius.lg, overflow: "hidden" },
  ssoCardInner: { flexDirection: "row", alignItems: "center", gap: theme.spacing.lg, paddingVertical: theme.spacing.md, paddingHorizontal: theme.spacing.lg },
  ssoCardText: { ...theme.typography.h5, color: theme.colors.text },
  divider: { flexDirection: "row", alignItems: "center", gap: theme.spacing.md, marginVertical: theme.spacing.xl },
  dividerLine: { flex: 1, height: 1, backgroundColor: theme.colors.border },
  dividerText: { ...theme.typography.bodySmall, color: theme.colors.textSecondary },
  loginLinkContainer: { alignItems: "center", gap: theme.spacing.xs },
  loginLinkText: { ...theme.typography.body, color: theme.colors.textSecondary },
  loginLink: { ...theme.typography.h5, color: theme.colors.accent },
  backBtn: { flexDirection: "row", alignItems: "center", gap: theme.spacing.sm, marginBottom: theme.spacing.lg },
  backText: { ...theme.typography.body, color: theme.colors.accent },
  deptGrid: { gap: theme.spacing.md },
  deptCard: { borderRadius: theme.borderRadius.lg, overflow: "hidden" },
  deptCardSelected: { borderWidth: 2, borderColor: theme.colors.primary },
  deptCardInner: { alignItems: "center", paddingVertical: theme.spacing.xl, paddingHorizontal: theme.spacing.lg },
  deptIcon: { width: 56, height: 56, borderRadius: theme.borderRadius.lg, alignItems: "center", justifyContent: "center", marginBottom: theme.spacing.md },
  deptName: { ...theme.typography.h5, color: theme.colors.text },
  formContainer: { gap: theme.spacing.md, marginBottom: theme.spacing.lg },
  input: { borderWidth: 1, borderColor: theme.colors.border, padding: theme.spacing.md, borderRadius: theme.borderRadius.md, backgroundColor: theme.colors.surface, color: theme.colors.text },
  label: { ...theme.typography.bodySmall, color: theme.colors.textSecondary, marginBottom: theme.spacing.xs },
  passwordInputContainer: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.md, backgroundColor: theme.colors.surface, paddingRight: theme.spacing.md },
  passwordInput: { flex: 1, padding: theme.spacing.md, color: theme.colors.text },
  eyeIcon: { padding: theme.spacing.sm },
  signUpBtn: { borderRadius: theme.borderRadius.lg, marginTop: theme.spacing.md, ...theme.shadows.medium },
  signUpBtnInner: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: theme.spacing.md, paddingVertical: theme.spacing.md },
  signUpBtnText: { ...theme.typography.h5, color: theme.colors.text },
  errorContainer: { flexDirection: "row", alignItems: "center", gap: theme.spacing.sm, backgroundColor: theme.colors.danger + "20", padding: theme.spacing.md, borderRadius: theme.borderRadius.md, marginBottom: theme.spacing.lg, borderWidth: 1, borderColor: theme.colors.danger + "40" },
  errorText: { ...theme.typography.bodySmall, color: theme.colors.danger, flex: 1 },
});
