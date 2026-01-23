// =============================================================================
// IMPORTS
// =============================================================================
// Importation de React et des hooks : 
// useState pour l'état local, useContext pour l'état global, useEffect pour les effets de bord
import React, { useState, useContext, useEffect } from "react";
// Composants React Native pour la structure et l'interface
import { View, Text, StyleSheet, FlatList, Pressable, Animated, ScrollView, Modal, TextInput } from "react-native";
// Icônes vectorielles
import { Ionicons } from "@expo/vector-icons";
// Dégradés de couleurs
import { LinearGradient } from "expo-linear-gradient";
// Thème global
import { theme } from "../theme";
// Contextes de données et de rôles
import { DataContext } from "../DataContext";
import { RoleContext } from "../contexts/RoleContext";

// =============================================================================
// COMPOSANT BOUTON ANIMÉ
// =============================================================================
// Bouton générique avec animation de rebond au clic
function AnimatedButton({ style, onPress, children, accessible, accessibilityLabel }) {
  const scaleAnim = new Animated.Value(1);

  const handlePress = () => {
    // Animation de réduction puis retour à la taille normale
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.96, duration: 100, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();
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

// Liste des icônes disponibles pour les récompenses
const iconList = ["gift-outline", "star-outline", "trophy-outline", "medal-outline", "ribbon-outline", "film-outline"];

// =============================================================================
// COMPOSANT CARTE DE RÉCOMPENSE
// =============================================================================
// Affiche une récompense individuelle avec son titre, ses points et une indication
// de progression si l'utilisateur n'a pas assez de points.
function RewardCard({ item, onEdit, onDelete, showActions, userPoints, canClaim }) {
  // Calcul des points manquants pour obtenir la récompense
  const missingPoints = Math.max(item.points - (userPoints || 0), 0);

  // Détermine la couleur de fond (gradient) selon la valeur de la récompense (Tier)
  const getTierGradient = () => {
    if (item.points > 140) return theme.gradients.premium; // Niveau Premium
    if (item.points > 100) return theme.gradients.secondary; // Niveau Intermédiaire
    if (item.points > 60) return theme.gradients.accent; // Niveau Base
    return theme.gradients.primary; // Niveau Standard
  };

  return (
    <LinearGradient colors={getTierGradient()} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
      {/* Conteneur de l'icône */}
      <LinearGradient colors={["rgba(0, 217, 255, 0.3)", "rgba(0, 217, 255, 0.05)"]} style={styles.iconContainer}>
        <Ionicons name={item.icon || "gift-outline"} size={28} color={theme.colors.primary} />
      </LinearGradient>

      {/* Informations de la récompense */}
      <View style={{ flex: 1 }}>
        <Text style={styles.rewardTitle}>{item.title}</Text>
        <View style={styles.pointsDisplay}>
          <Ionicons name="star" size={14} color={theme.colors.warning} />
          <Text style={styles.pointsText}>{item.points} pts</Text>
        </View>
        {/* Affichage des points manquants si nécessaire */}
        {missingPoints > 0 && (
          <View style={styles.missingPointsContainer}>
            <Ionicons name="hourglass-outline" size={12} color={theme.colors.textSecondary} />
            <Text style={styles.missingPointsText}>Encore {missingPoints} pts</Text>
          </View>
        )}
      </View>

      {/* Actions d'édition et suppression (pour Admin uniquement) */}
      {showActions && (
        <View style={styles.cardActions}>
          <Pressable style={[styles.smallBtn, { backgroundColor: "rgba(0, 217, 255, 0.2)" }]} onPress={() => onEdit(item)}>
            <Ionicons name="pencil" size={16} color={theme.colors.accent} />
          </Pressable>
          <Pressable style={[styles.smallBtn, { backgroundColor: "rgba(255, 71, 87, 0.2)" }]} onPress={() => onDelete(item.id)}>
            <Ionicons name="trash" size={16} color={theme.colors.danger} />
          </Pressable>
        </View>
      )}
    </LinearGradient>
  );
}

// =============================================================================
// ÉCRAN DES RÉCOMPENSES (REWARDS SCREEN)
// =============================================================================
export default function RewardsScreen() {
  // Récupération des données et fonctions du contexte global
  const { rewards, employees, addReward, updateReward, deleteReward } = useContext(DataContext);
  const { role, department } = useContext(RoleContext);

  // États locaux pour la gestion du formulaire (modal)
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [points, setPoints] = useState("");
  const [selectedIcon, setSelectedIcon] = useState("gift-outline");
  const [editingId, setEditingId] = useState(null);
  const [allRewards, setAllRewards] = useState([]);

  // Vérification si l'utilisateur est admin
  const isAdmin = role === "admin";

  // Récupérer les points de l'utilisateur connecté (Simulation avec un email en dur pour l'instant)
  // TODO: Remplacer par l'email réel de l'utilisateur authentifié via Firebase Auth
  const currentUserEmail = "niemaelaarab@gmail.com";
  const currentUserPoints = employees.find(e => e.email === currentUserEmail)?.totalPoints || 0;

  // Mise à jour de la liste locale des récompenses quand le contexte change
  useEffect(() => {
    setAllRewards(rewards);
  }, [rewards]);

  // Log pour débogage lors du changement des employés ou de l'utilisateur courant
  useEffect(() => {
    const updatedPoints = employees.find(e => e.email === currentUserEmail)?.totalPoints || 0;
    console.log("Points utilisateur mis à jour:", updatedPoints);
  }, [employees, currentUserEmail]);

  // =============================================================================
  // GESTION DU FORMULAIRE
  // =============================================================================

  // Ajout ou mise à jour d'une récompense
  const handleAddOrUpdate = () => {
    if (!isAdmin) return;
    if (!title.trim() || !points.trim()) return;

    if (editingId) {
      updateReward(editingId, { title, points: parseInt(points), icon: selectedIcon });
      setEditingId(null);
    } else {
      addReward({ title, points: parseInt(points), icon: selectedIcon });
    }
    resetForm();
  };

  // Réinitialisation du formulaire
  const resetForm = () => {
    setTitle("");
    setPoints("");
    setSelectedIcon("gift-outline");
    setShowModal(false);
  };

  // Préparation du formulaire pour l'édition
  const handleEdit = (reward) => {
    if (!isAdmin) return;
    setEditingId(reward.id);
    setTitle(reward.title);
    setPoints(String(reward.points));
    setSelectedIcon(reward.icon || "gift-outline");
    setShowModal(true);
  };

  // Calcul du total de points de toutes les récompenses (statistique)
  const totalRewardsValue = rewards.reduce((sum, r) => sum + r.points, 0);

  // =============================================================================
  // RENDU UI
  // =============================================================================
  return (
    <LinearGradient colors={theme.gradients.dark} style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* En-tête avec statistiques */}
        <View style={styles.headerSection}>
          <Text style={styles.header}>Mes Récompenses</Text>
          <LinearGradient colors={["rgba(139, 92, 246, 0.2)", "rgba(99, 102, 241, 0.2)"]} style={styles.statsBar}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Mes points</Text>
              <Text style={styles.statValue}>{currentUserPoints}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Disponibles</Text>
              <Text style={styles.statValue}>{rewards.length}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Points totaux</Text>
              <Text style={styles.statValue}>{totalRewardsValue}</Text>
            </View>
          </LinearGradient>
        </View>

        {/* Bouton d'ajout (visible uniquement pour Admin) */}
        {isAdmin && (
          <View style={styles.addBtnContainer}>
            <LinearGradient colors={theme.gradients.primary} style={styles.addBtnWrapper}>
              <Pressable onPress={() => setShowModal(true)} style={styles.addBtnContent}>
                <Ionicons name="add-circle" size={22} color={theme.colors.text} />
                <Text style={styles.addBtnText}>Nouvelle récompense</Text>
              </Pressable>
            </LinearGradient>
          </View>
        )}

        {/* Liste des récompenses */}
        {allRewards.length > 0 ? (
          <FlatList
            data={allRewards}
            keyExtractor={(r) => r.id}
            renderItem={({ item }) => {
              // Vérification si l'utilisateur peut réclamer la récompense (logique visuelle)
              const missingPoints = Math.max(item.points - currentUserPoints, 0);
              return (
                <RewardCard
                  item={item}
                  onEdit={handleEdit}
                  onDelete={deleteReward}
                  showActions={isAdmin}
                  userPoints={currentUserPoints}
                  canClaim={currentUserPoints >= item.points}
                />
              );
            }}
            scrollEnabled={false}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        ) : (
          // État vide
          <View style={styles.emptyState}>
            <Ionicons name="gift-outline" size={48} color={theme.colors.textSecondary} />
            <Text style={styles.emptyStateText}>Aucune récompense disponible pour le moment</Text>
          </View>
        )}
      </ScrollView>

      {/* Modal d'ajout / modification */}
      {isAdmin && (
        <Modal visible={showModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <LinearGradient colors={theme.gradients.dark} style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{editingId ? "Modifier la récompense" : "Ajouter une récompense"}</Text>
                <Pressable onPress={resetForm}>
                  <Ionicons name="close" size={24} color={theme.colors.text} />
                </Pressable>
              </View>

              {/* Champ Titre */}
              <TextInput
                style={styles.input}
                placeholder="Titre de la récompense"
                value={title}
                onChangeText={setTitle}
                placeholderTextColor={theme.colors.textTertiary}
              />

              {/* Champ Points */}
              <TextInput
                style={styles.input}
                placeholder="Nombre de points"
                value={points}
                onChangeText={setPoints}
                keyboardType="number-pad"
                placeholderTextColor={theme.colors.textTertiary}
              />

              {/* Choix de l'icône */}
              <Text style={styles.iconLabel}>Sélectionner une icône</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.iconScroll}>
                {iconList.map((icon) => (
                  <Pressable
                    key={icon}
                    style={[
                      styles.iconOption,
                      selectedIcon === icon && styles.iconOptionSelected,
                    ]}
                    onPress={() => setSelectedIcon(icon)}
                  >
                    <Ionicons name={icon} size={24} color={selectedIcon === icon ? theme.colors.primary : theme.colors.textSecondary} />
                  </Pressable>
                ))}
              </ScrollView>

              {/* Boutons du modal */}
              <View style={styles.modalButtons}>
                <LinearGradient colors={theme.gradients.secondary} style={styles.modalBtn}>
                  <Pressable onPress={resetForm} style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                    <Text style={styles.btnText}>Annuler</Text>
                  </Pressable>
                </LinearGradient>
                <LinearGradient colors={theme.gradients.primary} style={styles.modalBtn}>
                  <Pressable onPress={handleAddOrUpdate} style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                    <Text style={styles.btnText}>{editingId ? "Modifier" : "Ajouter"}</Text>
                  </Pressable>
                </LinearGradient>
              </View>
            </LinearGradient>
          </View>
        </Modal>
      )}
    </LinearGradient>
  );
}

// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  container: { flex: 1 },
  headerSection: { paddingHorizontal: theme.spacing.lg, paddingTop: theme.spacing.lg, marginBottom: theme.spacing.xl },
  header: { ...theme.typography.h2, color: theme.colors.text, marginBottom: theme.spacing.md },
  statsBar: { flexDirection: "row", borderRadius: theme.borderRadius.lg, paddingHorizontal: theme.spacing.lg, paddingVertical: theme.spacing.md },
  statItem: { flex: 1, alignItems: "center" },
  statLabel: { ...theme.typography.caption, color: theme.colors.textSecondary, marginBottom: theme.spacing.xs },
  statValue: { ...theme.typography.h4, color: theme.colors.text },
  divider: { width: 1, backgroundColor: "rgba(255, 255, 255, 0.1)", height: 40 },
  addBtnContainer: { paddingHorizontal: theme.spacing.lg, marginBottom: theme.spacing.lg },
  addBtnWrapper: { borderRadius: theme.borderRadius.lg, ...theme.shadows.medium },
  addBtnContent: { flexDirection: "row", alignItems: "center", gap: theme.spacing.md, paddingVertical: theme.spacing.md, paddingHorizontal: theme.spacing.lg },
  addBtnText: { ...theme.typography.h5, color: theme.colors.text },
  card: { flexDirection: "row", alignItems: "center", borderRadius: theme.borderRadius.lg, marginHorizontal: theme.spacing.lg, marginBottom: theme.spacing.md, padding: theme.spacing.lg, gap: theme.spacing.lg, ...theme.shadows.low },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyStateText: {
    color: theme.colors.textSecondary,
    marginTop: 16,
    textAlign: 'center',
    fontSize: 16,
  },
  cardActions: { flexDirection: "row", gap: theme.spacing.xs },
  smallBtn: { width: 36, height: 36, borderRadius: theme.borderRadius.sm, alignItems: "center", justifyContent: "center" },
  iconContainer: { width: 56, height: 56, borderRadius: theme.borderRadius.lg, alignItems: "center", justifyContent: "center" },
  rewardTitle: { ...theme.typography.h5, color: theme.colors.text, marginBottom: theme.spacing.xs },
  pointsDisplay: { flexDirection: "row", alignItems: "center", gap: theme.spacing.xs, marginBottom: theme.spacing.xs },
  missingPointsContainer: { flexDirection: "row", alignItems: "center", gap: theme.spacing.xs },
  missingPointsText: { ...theme.typography.caption, color: theme.colors.textSecondary },
  pointsText: { ...theme.typography.bodySmall, color: theme.colors.warning, fontWeight: "600" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0, 0, 0, 0.6)", justifyContent: "center", alignItems: "center" },
  modalContent: { width: "85%", borderRadius: theme.borderRadius.xl, padding: theme.spacing.lg, ...theme.shadows.high },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: theme.spacing.lg },
  modalTitle: { ...theme.typography.h3, color: theme.colors.text },
  input: { borderWidth: 1, borderColor: theme.colors.border, padding: theme.spacing.md, borderRadius: theme.borderRadius.md, backgroundColor: theme.colors.surface, color: theme.colors.text, marginBottom: theme.spacing.md },
  iconLabel: { ...theme.typography.body, color: theme.colors.textSecondary, marginBottom: theme.spacing.md },
  iconScroll: { marginBottom: theme.spacing.lg, marginHorizontal: -theme.spacing.lg, paddingHorizontal: theme.spacing.lg },
  iconOption: { width: 50, height: 50, borderRadius: theme.borderRadius.md, alignItems: "center", justifyContent: "center", marginRight: theme.spacing.md, backgroundColor: theme.colors.surfaceLight },
  iconOptionSelected: { backgroundColor: theme.colors.primary },
  modalButtons: { flexDirection: "row", gap: theme.spacing.md, marginTop: theme.spacing.lg },
  modalBtn: { flex: 1, borderRadius: theme.borderRadius.md, overflow: "hidden" },
  btnText: { ...theme.typography.button, color: theme.colors.text },
});
