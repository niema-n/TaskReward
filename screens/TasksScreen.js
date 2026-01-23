// =============================================================================
// IMPORTS
// =============================================================================
// Importation de React et des hooks nécessaires
import React, { useContext, useState } from "react";
// Composants UI de React Native
import { View, Text, StyleSheet, FlatList, Pressable, Animated, ScrollView, Modal, TextInput, Alert } from "react-native";
// Dégradés de couleurs
import { LinearGradient } from "expo-linear-gradient";
// Icônes
import { Ionicons } from "@expo/vector-icons";
// Thème global
import { theme } from "../theme";
// Contextes de données et de rôles
import { DataContext } from "../DataContext";
import { RoleContext } from "../contexts/RoleContext";
// Authentification Firebase
import { auth } from "../firebaseConfig";

// =============================================================================
// COMPOSANT BOUTON ANIMÉ
// =============================================================================
// Bouton générique avec animation de rebond pour feedback utilisateur
function AnimatedButton({ style, onPress, children, accessible, accessibilityLabel }) {
  const scaleAnim = new Animated.Value(1);

  const handlePress = () => {
    // Animation simple: réduction puis retour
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

// =============================================================================
// COMPOSANT CARTE DE TÂCHE
// =============================================================================
// Affiche les détails d'une tâche : titre, points, statut, fichier attaché, deadline
// Gère l'affichage dynamique selon l'état de la tâche
function TaskCard({ item, onStatusChange, onEditFile, onVerify, canVerify, isCompletedByUser }) {

  // Détermine la couleur selon le statut
  const getStatusColor = () => {
    if (item.status === "done") return theme.colors.success;
    if (item.status === "in_progress") return theme.colors.accent;
    return theme.colors.warning; // 'open'
  };

  // Icône associée au statut
  const getStatusIcon = () => {
    if (item.status === "done") return "checkmark-circle";
    if (item.status === "in_progress") return "timer-outline";
    return "document-outline";
  };

  // Icône associée au type de fichier
  const getFileIcon = () => {
    if (item.fileType === "Word") return "document-text-outline";
    if (item.fileType === "PowerPoint") return "easel-outline";
    if (item.fileType === "Excel") return "grid-outline";
    return "document-outline";
  };

  // Barre de progression visuelle selon le statut
  const getProgress = () => {
    if (item.status === "done") return 100;
    if (item.status === "in_progress") return 60;
    return 20; // 'open'
  };

  // Calcul du délai restant
  const getDeadlineLabel = () => {
    if (!item.deadline) return "";
    const deadline = new Date(item.deadline);
    const today = new Date();
    const daysLeft = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));

    if (daysLeft < 0) return `Échéance dépassée`;
    if (daysLeft === 0) return `Aujourd'hui`;
    if (daysLeft === 1) return `Demain`;
    return `${daysLeft} jours`;
  };

  return (
    <LinearGradient colors={[theme.colors.surface, theme.colors.surfaceLight]} style={styles.card}>
      {/* Indicateur de statut cliquable pour changer l'état (cycle simple open -> in_progress -> done -> open) */}
      <Pressable
        style={[styles.statusIndicator, { borderLeftColor: getStatusColor() }]}
        onPress={() => {
          const nextStatus = item.status === "open" ? "in_progress" : item.status === "in_progress" ? "done" : "open";
          onStatusChange(item.id, nextStatus);
        }}
      >
        <Ionicons name={getStatusIcon()} size={24} color={getStatusColor()} />
      </Pressable>

      <View style={{ flex: 1 }}>
        <Text style={styles.taskTitle}>{item.title}</Text>

        {/* Ligne méta: Points et Badge de statut */}
        <View style={styles.metaRow}>
          <Text style={styles.taskMeta}>{item.points} pts</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor() + "20" }]}>
            <Text style={[styles.statusText, { color: getStatusColor() }]}>
              {item.status === "open" ? "Ouverte" : item.status === "in_progress" ? "En cours" : "Terminée"}
            </Text>
          </View>
        </View>

        {/* Informations sur le fichier joint */}
        {item.type && item.fileType && (
          <View style={styles.fileInfoRow}>
            <Ionicons name={getFileIcon()} size={14} color={theme.colors.accent} />
            <Text style={styles.fileTypeText}>{item.fileType}</Text>
            <Text style={styles.fileNameText}>{item.fileName}</Text>
          </View>
        )}

        {/* Deadline */}
        {item.deadline && (
          <View style={styles.deadlineRow}>
            <Ionicons name="calendar-outline" size={12} color={theme.colors.textSecondary} />
            <Text style={styles.deadlineText}>{getDeadlineLabel()}</Text>
          </View>
        )}

        {/* Barre de progression */}
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: getProgress() + "%", backgroundColor: getStatusColor() }]} />
        </View>

        {/* Badge "Validée par vous" si l'utilisateur courant a complété cette tâche */}
        {isCompletedByUser && (
          <View style={styles.completedByBadge}>
            <Ionicons name="checkmark-done" size={14} color={theme.colors.success} />
            <Text style={styles.completedByText}>Validée par vous</Text>
          </View>
        )}

        {/* Bouton de validation (visible uniquement si les conditions sont réunies) */}
        {canVerify && (
          <AnimatedButton style={styles.verifyBtn} onPress={() => onVerify(item)} accessible accessibilityLabel={`Vérifier la tâche ${item.title}`}>
            <LinearGradient colors={["#34d399", "#059669"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.verifyBtnInner}>
              <LinearGradient colors={["rgba(255,255,255,0.25)", "transparent"]} style={styles.verifyGlow} />
              <View style={styles.verifyIconWrapper}>
                <Ionicons name="checkmark-done-outline" size={18} color="#0b2318" />
                <LinearGradient colors={["rgba(11, 35, 24, 0.08)", "transparent"]} style={styles.verifyIconGlow} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.verifyBtnText}>Je valide cette tâche</Text>
                <Text style={styles.verifyBtnSubtext}>+{item.points} points</Text>
              </View>
              <View style={styles.verifyArrow}>
                <Ionicons name="arrow-forward" size={16} color="#0b2318" />
              </View>
            </LinearGradient>
          </AnimatedButton>
        )}
      </View>

      {/* Bouton d'édition du fichier */}
      <Pressable
        style={[styles.downloadBtn, { backgroundColor: theme.colors.accent + "20" }]}
        onPress={() => onEditFile(item)}
      >
        <Ionicons name="pencil-outline" size={20} color={theme.colors.accent} />
      </Pressable>
    </LinearGradient>
  );
}

// =============================================================================
// ÉCRAN PRINCIPAL DES TÂCHES
// =============================================================================
export default function TasksScreen() {
  // Récupération des données et fonctions du contexte
  const { tasks, updateTask, completeTask, getFileContent, updateFileContent, downloadFile } = useContext(DataContext);
  const { department, role } = useContext(RoleContext);

  // États locaux pour le modal d'édition de fichier
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingFile, setEditingFile] = useState(null);
  const [fileContent, setFileContent] = useState("");

  // ID de l'utilisateur courant pour vérifications
  const currentUserId = auth.currentUser?.uid;

  // Filtrage des tâches par département de l'utilisateur
  const deptTasks = tasks.filter((t) => t.department === department);

  // Changement de statut d'une tâche
  const handleStatusChange = (taskId, newStatus) => {
    updateTask(taskId, { status: newStatus });
  };

  // Ouverture du modal d'édition de fichier
  const handleEditFile = (task) => {
    setEditingFile(task);
    setFileContent(getFileContent(task.fileName));
    setShowEditModal(true);
  };

  // Validation d'une tâche par l'utilisateur (gagne des points)
  const handleVerifyTask = (task) => {
    if (!currentUserId) {
      Alert.alert("Connexion requise", "Veuillez vous reconnecter pour valider vos tâches.");
      return;
    }

    const confirmVerification = async () => {
      const result = await completeTask(task.id, currentUserId);
      if (result.success) {
        Alert.alert("Bravo !", `Vous venez de gagner ${result.pointsEarned} points.`);
      } else if (result.alreadyCompleted) {
        Alert.alert("Déjà validée", "Cette tâche a déjà été marquée comme terminée.");
      } else {
        Alert.alert("Erreur", result.error || "Impossible de valider la tâche pour le moment.");
      }
    };

    Alert.alert(
      "Valider la tâche",
      `Confirmez-vous l'accomplissement de « ${task.title} » ?`,
      [
        { text: "Annuler", style: "cancel" },
        { text: "Confirmer", onPress: () => confirmVerification() },
      ],
      { cancelable: true }
    );
  };

  // Sauvegarde des modifications du fichier
  const handleSaveFile = () => {
    updateFileContent(editingFile.fileName, fileContent);
    setShowEditModal(false);
    setEditingFile(null);
    setFileContent("");
  };

  // Simulation de téléchargement de fichier
  const handleDownloadFile = (task) => {
    const content = getFileContent(task.fileName);
    downloadFile(task.fileName, content);
    alert(`✓ Fichier téléchargé: ${task.fileName}`);
  };

  // Statistiques rapides
  const completedCount = deptTasks.filter((t) => t.status === "done").length;
  const totalPoints = deptTasks.reduce((sum, t) => sum + t.points, 0);

  // Couleur du département
  const getDeptColor = () => {
    const colors = { IT: theme.colors.accent, HR: theme.colors.success, Sales: theme.colors.secondary, Ops: theme.colors.warning };
    return colors[department] || theme.colors.primary;
  };

  // =============================================================================
  // RENDU UI
  // =============================================================================
  return (
    <LinearGradient colors={theme.gradients.dark} style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* En-tête avec Badge Département et Stats */}
        <View style={styles.headerSection}>
          <View style={styles.headerTop}>
            <Text style={styles.header}>Mes Tâches</Text>
            {department && (
              <View style={[styles.deptBadge, { backgroundColor: getDeptColor() + "20" }]}>
                <View style={[styles.deptDot, { backgroundColor: getDeptColor() }]} />
                <Text style={[styles.deptBadgeText, { color: getDeptColor() }]}>
                  {department === "IT" ? "Informatique" : department === "HR" ? "RH" : department === "Sales" ? "Ventes" : "Opérations"}
                </Text>
              </View>
            )}
          </View>
          <LinearGradient colors={["rgba(0, 217, 255, 0.2)", "rgba(99, 102, 241, 0.2)"]} style={styles.statsBar}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Complétées</Text>
              <Text style={styles.statValue}>{completedCount}/{deptTasks.length}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Points totaux</Text>
              <Text style={styles.statValue}>{totalPoints}</Text>
            </View>
          </LinearGradient>
        </View>

        {/* Liste des tâches */}
        <FlatList
          data={deptTasks}
          keyExtractor={(t) => t.id}
          renderItem={({ item }) => {
            // Logique pour afficher le bouton de validation
            const canVerify =
              role === "employee" &&
              currentUserId &&
              item.status !== "done" &&
              (item.assignedTo === currentUserId || !item.assignedTo);

            return (
              <TaskCard
                item={item}
                onStatusChange={handleStatusChange}
                onEditFile={handleEditFile}
                onVerify={handleVerifyTask}
                canVerify={!!canVerify}
                isCompletedByUser={currentUserId && item.completedBy === currentUserId}
              />
            );
          }}
          scrollEnabled={false}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      </ScrollView>

      {/* Modal d'édition de fichier */}
      <Modal visible={showEditModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <LinearGradient colors={theme.gradients.dark} style={styles.editModalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Éditer: {editingFile?.fileName}</Text>
              <Pressable onPress={() => setShowEditModal(false)}>
                <Ionicons name="close" size={24} color={theme.colors.text} />
              </Pressable>
            </View>

            <Text style={styles.editLabel}>{editingFile?.fileType || "Fichier"}</Text>
            <TextInput
              style={styles.editInput}
              multiline
              value={fileContent}
              onChangeText={setFileContent}
              placeholderTextColor={theme.colors.textTertiary}
            />

            <View style={styles.editButtonsRow}>
              <Pressable
                style={[styles.editBtn, { backgroundColor: theme.colors.danger + "20" }]}
                onPress={() => handleDownloadFile(editingFile)}
              >
                <Ionicons name="download-outline" size={16} color={theme.colors.danger} />
                <Text style={{ color: theme.colors.danger, marginLeft: 4 }}>Télécharger</Text>
              </Pressable>
              <Pressable
                style={[styles.editBtn, { backgroundColor: theme.colors.success + "20" }]}
                onPress={handleSaveFile}
              >
                <Ionicons name="save-outline" size={16} color={theme.colors.success} />
                <Text style={{ color: theme.colors.success, marginLeft: 4 }}>Enregistrer</Text>
              </Pressable>
            </View>
          </LinearGradient>
        </View>
      </Modal>
    </LinearGradient>
  );
}

// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  container: { flex: 1 },
  headerSection: { paddingHorizontal: theme.spacing.lg, paddingTop: theme.spacing.lg, marginBottom: theme.spacing.xl },
  headerTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: theme.spacing.md },
  header: { ...theme.typography.h2, color: theme.colors.text },
  deptBadge: { flexDirection: "row", alignItems: "center", gap: theme.spacing.xs, paddingHorizontal: theme.spacing.md, paddingVertical: theme.spacing.xs, borderRadius: theme.borderRadius.sm },
  deptDot: { width: 8, height: 8, borderRadius: 4 },
  deptBadgeText: { ...theme.typography.caption, fontWeight: "600" },
  statsBar: { flexDirection: "row", borderRadius: theme.borderRadius.lg, paddingHorizontal: theme.spacing.lg, paddingVertical: theme.spacing.md },
  statItem: { flex: 1, alignItems: "center" },
  statLabel: { ...theme.typography.caption, color: theme.colors.textSecondary, marginBottom: theme.spacing.xs },
  statValue: { ...theme.typography.h4, color: theme.colors.text },
  divider: { width: 1, backgroundColor: "rgba(255, 255, 255, 0.1)", height: 40 },
  addBtnContainer: { paddingHorizontal: theme.spacing.lg, marginBottom: theme.spacing.lg },
  verifyBtn: { marginTop: theme.spacing.md, borderRadius: theme.borderRadius.xl, overflow: "hidden", ...theme.shadows.medium },
  verifyBtnInner: { position: "relative", flexDirection: "row", alignItems: "center", paddingVertical: theme.spacing.md, paddingHorizontal: theme.spacing.lg },
  verifyGlow: { position: "absolute", top: -30, left: -20, right: -20, height: 60, opacity: 0.6, borderRadius: 999, transform: [{ rotate: "-10deg" }] },
  verifyIconWrapper: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.25)", alignItems: "center", justifyContent: "center", marginRight: theme.spacing.md },
  verifyIconGlow: { position: "absolute", width: "100%", height: "100%", borderRadius: 20 },
  verifyBtnText: { ...theme.typography.button, color: "#0b2318", fontSize: 15, fontWeight: "700" },
  verifyBtnSubtext: { ...theme.typography.caption, color: "rgba(11,35,24,0.8)", marginTop: -2, fontWeight: "600" },
  verifyArrow: { width: 32, height: 32, borderRadius: 16, backgroundColor: "rgba(255,255,255,0.35)", alignItems: "center", justifyContent: "center" },
  card: { flexDirection: "row", alignItems: "flex-start", borderRadius: theme.borderRadius.lg, marginHorizontal: theme.spacing.lg, marginBottom: theme.spacing.md, padding: theme.spacing.lg, gap: theme.spacing.md, ...theme.shadows.medium },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: theme.spacing.lg },
  emptyTitle: { ...theme.typography.h3, color: theme.colors.text, marginBottom: theme.spacing.md, textAlign: "center" },
  emptyMessage: { ...theme.typography.body, color: theme.colors.textSecondary, textAlign: "center" },
  cardActions: { flexDirection: "row", gap: theme.spacing.xs },
  smallBtn: { width: 36, height: 36, borderRadius: theme.borderRadius.sm, alignItems: "center", justifyContent: "center" },
  statusIndicator: { width: 48, height: 48, borderRadius: theme.borderRadius.md, borderLeftWidth: 4, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.05)" },
  taskTitle: { ...theme.typography.h5, color: theme.colors.text, marginBottom: theme.spacing.xs },
  fileInfoRow: { flexDirection: "row", alignItems: "center", gap: theme.spacing.sm, marginBottom: theme.spacing.md, paddingHorizontal: theme.spacing.sm, paddingVertical: theme.spacing.xs, backgroundColor: "rgba(0, 217, 255, 0.1)", borderRadius: theme.borderRadius.sm },
  fileTypeText: { ...theme.typography.caption, color: theme.colors.accent, fontWeight: "600", marginRight: theme.spacing.xs },
  fileNameText: { ...theme.typography.caption, color: theme.colors.textSecondary, flex: 1 },
  downloadBtn: { width: 44, height: 44, borderRadius: theme.borderRadius.md, alignItems: "center", justifyContent: "center" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0, 0, 0, 0.6)", justifyContent: "flex-end" },
  editModalContent: { borderTopLeftRadius: theme.borderRadius.xl, borderTopRightRadius: theme.borderRadius.xl, padding: theme.spacing.lg, maxHeight: "85%" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: theme.spacing.lg },
  modalTitle: { ...theme.typography.h4, color: theme.colors.text, flex: 1 },
  editLabel: { ...theme.typography.caption, color: theme.colors.textSecondary, marginBottom: theme.spacing.sm },
  editInput: { borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surface, color: theme.colors.text, borderRadius: theme.borderRadius.md, paddingHorizontal: theme.spacing.md, paddingVertical: theme.spacing.md, minHeight: 200, marginBottom: theme.spacing.lg, textAlignVertical: "top" },
  editButtonsRow: { flexDirection: "row", gap: theme.spacing.md },
  editBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", padding: theme.spacing.md, borderRadius: theme.borderRadius.md },
  metaRow: { flexDirection: "row", alignItems: "center", gap: theme.spacing.md, marginBottom: theme.spacing.md },
  taskMeta: { ...theme.typography.bodySmall, color: theme.colors.textSecondary },
  statusBadge: { paddingHorizontal: theme.spacing.md, paddingVertical: theme.spacing.xs, borderRadius: theme.borderRadius.sm },
  statusText: { ...theme.typography.caption, fontWeight: "600" },
  deadlineRow: { flexDirection: "row", alignItems: "center", gap: theme.spacing.xs, marginBottom: theme.spacing.md },
  deadlineText: { ...theme.typography.bodySmall, color: theme.colors.textSecondary },
  progressBar: { height: 4, backgroundColor: theme.colors.border, borderRadius: 2, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 2 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0, 0, 0, 0.6)", justifyContent: "center", alignItems: "center" },
  modalContent: { width: "85%", borderRadius: theme.borderRadius.xl, padding: theme.spacing.lg, ...theme.shadows.high },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: theme.spacing.lg },
  modalTitle: { ...theme.typography.h3, color: theme.colors.text },
  input: { borderWidth: 1, borderColor: theme.colors.border, padding: theme.spacing.md, borderRadius: theme.borderRadius.md, backgroundColor: theme.colors.surface, color: theme.colors.text, marginBottom: theme.spacing.md },
  statusLabel: { ...theme.typography.body, color: theme.colors.textSecondary, marginBottom: theme.spacing.md },
  statusPicker: { flexDirection: "row", gap: theme.spacing.sm, marginBottom: theme.spacing.lg },
  statusOption: { flex: 1, paddingVertical: theme.spacing.md, borderRadius: theme.borderRadius.md, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, alignItems: "center" },
  statusOptionActive: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  statusOptionText: { ...theme.typography.bodySmall, color: theme.colors.textSecondary },
  statusOptionTextActive: { color: theme.colors.text, fontWeight: "600" },
  modalButtons: { flexDirection: "row", gap: theme.spacing.md, marginTop: theme.spacing.lg },
  modalBtn: { flex: 1, borderRadius: theme.borderRadius.md, overflow: "hidden" },
  btnText: { ...theme.typography.button, color: theme.colors.text },
});
