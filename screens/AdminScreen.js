// =============================================================================
// IMPORTATIONS DES DÉPENDANCES
// =============================================================================
// React et hooks pour la gestion d'état et le cycle de vie
import React, { useState, useContext } from "react";
// Composants React Native pour l'interface utilisateur
import { View, Text, StyleSheet, TextInput, Pressable, FlatList, Animated, ScrollView, Modal } from "react-native";
// Composants externes pour les effets visuels
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
// Fichiers de configuration locaux
import { theme } from "../theme";
import { DataContext } from "../DataContext";

// Liste des icônes disponibles pour les récompenses
const iconList = [
  "gift-outline",
  "gift",
  "trophy-outline",
  "trophy",
  "medal-outline",
  "medal",
  "star-outline",
  "star",
  "heart-outline",
  "heart",
  "ribbon-outline",
  "ribbon",
  "pricetag-outline",
  "pricetag",
  "cart-outline",
  "cart",
  "wallet-outline",
  "wallet",
  "cafe-outline",
  "restaurant-outline",
  "game-controller-outline",
  "desktop-outline",
  "headset-outline",
  "airplane-outline"
];


export default function AdminScreen() {
  // Récupération des données et fonctions depuis le contexte
  const { tasks, rewards, employees, users, addTask, updateTask, deleteTask, addReward, updateReward, deleteReward, addEmployee, updateEmployee, deleteEmployee } = useContext(DataContext);

  // =============================================================================
  // ÉTATS DE GESTION DES RÉCOMPENSES
  // =============================================================================
  // États pour le modal des récompenses
  const [activeTab, setActiveTab] = useState("rewards");
  const [showRewardModal, setShowRewardModal] = useState(false);
  const [editingRewardId, setEditingRewardId] = useState(null);
  const [rewardTitle, setRewardTitle] = useState("");
  const [rewardPoints, setRewardPoints] = useState("");
  const [selectedIcon, setSelectedIcon] = useState("gift");

  // États pour le modal des employés
  const [employeeName, setEmployeeName] = useState("");
  const [employeeEmail, setEmployeeEmail] = useState("");
  const [employeeDept, setEmployeeDept] = useState("");
  const [editingEmployeeId, setEditingEmployeeId] = useState(null);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);

  // Tasks state
  const [taskTitle, setTaskTitle] = useState("");
  const [taskPoints, setTaskPoints] = useState("");
  const [taskDept, setTaskDept] = useState("");
  const [taskStatus, setTaskStatus] = useState("open");
  const [taskDeadline, setTaskDeadline] = useState("");
  const [taskType, setTaskType] = useState("");
  const [taskAssignedTo, setTaskAssignedTo] = useState("");
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [selectedTaskDept, setSelectedTaskDept] = useState("");
  const [selectedTaskEmployee, setSelectedTaskEmployee] = useState("");

  // =============================================================================
  // FONCTIONS DE GESTION DES RÉCOMPENSES
  // =============================================================================

  // Ajouter ou modifier une récompense
  const handleAddOrUpdateReward = () => {
    if (!rewardTitle.trim() || !rewardPoints.trim()) return;

    if (editingRewardId) {
      updateReward(editingRewardId, { title: rewardTitle, points: parseInt(rewardPoints), icon: selectedIcon });
      setEditingRewardId(null);
    } else {
      addReward({ title: rewardTitle, points: parseInt(rewardPoints), icon: selectedIcon });
    }
    resetRewardForm();
  };

  // Réinitialiser le formulaire des récompenses
  const resetRewardForm = () => {
    setRewardTitle("");
    setRewardPoints("");
    setSelectedIcon("gift-outline");
    setShowRewardModal(false);
  };

  // Démarrer l'édition d'une récompense existante
  const startEditReward = (reward) => {
    setEditingRewardId(reward.id);
    setRewardTitle(reward.title);
    setRewardPoints(String(reward.points));
    setSelectedIcon(reward.icon || "gift-outline");
    setShowRewardModal(true);
  };

  // =============================================================================
  // FONCTIONS DE GESTION DES EMPLOYÉS
  // =============================================================================

  // Ajouter ou modifier un employé
  const handleAddOrUpdateEmployee = () => {
    if (!employeeName.trim() || !employeeEmail.trim() || !employeeDept.trim()) return;

    if (editingEmployeeId) {
      updateEmployee(editingEmployeeId, { name: employeeName, email: employeeEmail, department: employeeDept });
      setEditingEmployeeId(null);
    } else {
      addEmployee({ name: employeeName, email: employeeEmail, department: employeeDept });
    }
    resetEmployeeForm();
  };

  // Réinitialiser le formulaire des employés
  const resetEmployeeForm = () => {
    setEmployeeName("");
    setEmployeeEmail("");
    setEmployeeDept("");
    setShowEmployeeModal(false);
  };

  // Démarrer l'édition d'un employé existant
  const startEditEmployee = (employee) => {
    setEditingEmployeeId(employee.id);
    setEmployeeName(employee.name);
    setEmployeeEmail(employee.email);
    setEmployeeDept(employee.department);
    setShowEmployeeModal(true);
  };

  // =============================================================================
  // FONCTIONS DE GESTION DES TÂCHES
  // =============================================================================

  // Ajouter ou modifier une tâche
  const handleAddOrUpdateTask = () => {
    if (!taskTitle.trim() || !taskPoints.trim() || !taskDept.trim() || !taskAssignedTo) return;

    const payload = { title: taskTitle, points: parseInt(taskPoints), department: taskDept, status: taskStatus, deadline: taskDeadline, type: taskType, assignedTo: taskAssignedTo };

    if (editingTaskId) {
      updateTask(editingTaskId, payload);
      setEditingTaskId(null);
    } else {
      addTask(payload);
    }
    resetTaskForm();
  };

  // Réinitialiser le formulaire des tâches
  const resetTaskForm = () => {
    setTaskTitle("");
    setTaskPoints("");
    setTaskDept("");
    setTaskStatus("open");
    setTaskDeadline("");
    setTaskType("");
    setTaskAssignedTo("");
    setShowTaskModal(false);
  };

  // Démarrer l'édition d'une tâche existante
  const startEditTask = (task) => {
    setEditingTaskId(task.id);
    setTaskTitle(task.title || "");
    setTaskPoints(String(task.points || ""));
    setTaskDept(task.department || "");
    setTaskStatus(task.status || "open");
    setTaskDeadline(task.deadline || "");
    setTaskType(task.type || "");
    setTaskAssignedTo(task.assignedTo || "");
    setShowTaskModal(true);
  };

  // =============================================================================
  // FONCTIONS UTILITAIRES - STYLING DYNAMIQUE
  // =============================================================================

  // Déterminer le gradient selon le nombre de points (niveau de récompense)
  const getTierGradient = (points) => {
    if (points > 140) return theme.gradients.premium;  // Niveau premium
    if (points > 100) return theme.gradients.secondary; // Niveau secondaire
    return theme.gradients.accent;  // Niveau de base
  };

  // Déterminer la couleur selon le département
  const getDeptColor = (dept) => {
    const colors = {
      IT: theme.colors.accent,
      HR: theme.colors.success,
      Sales: theme.colors.secondary,
      Ops: theme.colors.warning
    };
    return colors[dept] || theme.colors.primary;
  };

  // =============================================================================
  // RENDU PRINCIPAL DE L'INTERFACE ADMIN
  // =============================================================================

  return (
    <LinearGradient colors={theme.gradients.dark} style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.headerSection}>
          <Text style={styles.title}>Tableau de bord Admin</Text>

          {/* Tabs */}
          <View style={styles.tabsContainer}>
            <Pressable
              style={[styles.tab, activeTab === "rewards" && styles.tabActive]}
              onPress={() => setActiveTab("rewards")}
            >
              <Ionicons name="gift-outline" size={18} color={activeTab === "rewards" ? theme.colors.primary : theme.colors.textSecondary} />
              <Text style={[styles.tabText, activeTab === "rewards" && styles.tabTextActive]}>Récompenses</Text>
            </Pressable>
            <Pressable
              style={[styles.tab, activeTab === "tasks" && styles.tabActive]}
              onPress={() => setActiveTab("tasks")}
            >
              <Ionicons name="clipboard-outline" size={18} color={activeTab === "tasks" ? theme.colors.primary : theme.colors.textSecondary} />
              <Text style={[styles.tabText, activeTab === "tasks" && styles.tabTextActive]}>Tâches</Text>
            </Pressable>
            <Pressable
              style={[styles.tab, activeTab === "employees" && styles.tabActive]}
              onPress={() => setActiveTab("employees")}
            >
              <Ionicons name="people-outline" size={18} color={activeTab === "employees" ? theme.colors.primary : theme.colors.textSecondary} />
              <Text style={[styles.tabText, activeTab === "users" && styles.tabTextActive]}>Utilisateurs</Text>
            </Pressable>
          </View>
        </View>

        {/* Rewards Tab */}
        {activeTab === "rewards" && (
          <>
            <LinearGradient colors={["rgba(99, 102, 241, 0.2)", "rgba(139, 92, 246, 0.2)"]} style={styles.statsOverview}>
              <View style={styles.stat}>
                <Ionicons name="gift-outline" size={24} color={theme.colors.primary} />
                <Text style={styles.statValue}>{rewards.length}</Text>
                <Text style={styles.statLabel}>Récompenses</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.stat}>
                <Ionicons name="star-outline" size={24} color={theme.colors.secondary} />
                <Text style={styles.statValue}>{rewards.reduce((sum, r) => sum + r.points, 0)}</Text>
                <Text style={styles.statLabel}>Points totaux</Text>
              </View>
            </LinearGradient>

            <View style={styles.actionSection}>
              <LinearGradient colors={theme.gradients.primary} style={styles.addBtn}>
                <Pressable onPress={() => setShowRewardModal(true)} style={styles.addBtnContent}>
                  <Ionicons name="add-circle" size={24} color={theme.colors.text} />
                  <Text style={styles.addBtnText}>Nouvelle récompense</Text>
                </Pressable>
              </LinearGradient>
            </View>

            <FlatList
              data={rewards}
              keyExtractor={(r) => r.id}
              renderItem={({ item }) => (
                <LinearGradient colors={getTierGradient(item.points)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
                  <View style={styles.rewardContent}>
                    <LinearGradient
                      colors={[
                        "rgba(0, 217, 255, 0.3)",
                        "rgba(0, 217, 255, 0.05)",
                      ]}
                      style={styles.iconContainer}
                    >
                      <Ionicons name={item.icon || "gift-outline"} size={28} color={theme.colors.primary} />
                    </LinearGradient>
                    <View style={styles.rewardInfo}>
                      <Text style={styles.rewardTitle}>{item.title}</Text>
                      <View style={styles.pointsRow}>
                        <Ionicons name="star" size={14} color={theme.colors.warning} />
                        <Text style={styles.points}>{item.points} points</Text>
                      </View>
                    </View>
                  </View>
                  <View style={styles.actions}>
                    <Pressable style={[styles.iconBtn, { backgroundColor: "rgba(0, 217, 255, 0.2)" }]} onPress={() => startEditReward(item)}>
                      <Ionicons name="pencil" size={18} color={theme.colors.accent} />
                    </Pressable>
                    <Pressable style={[styles.iconBtn, { backgroundColor: "rgba(255, 71, 87, 0.2)" }]} onPress={() => deleteReward(item.id)}>
                      <Ionicons name="trash" size={18} color={theme.colors.danger} />
                    </Pressable>
                  </View>
                </LinearGradient>
              )}
              scrollEnabled={false}
              contentContainerStyle={{ paddingHorizontal: theme.spacing.lg, paddingBottom: 30 }}
            />
          </>
        )}

        {/* Tasks Tab */}
        {activeTab === "tasks" && (
          <>
            <View style={{ paddingHorizontal: theme.spacing.lg, marginBottom: theme.spacing.md }}>
              <Text style={[theme.typography.body, { color: theme.colors.textSecondary, marginBottom: theme.spacing.sm }]}>Sélectionnez le département</Text>
              <View style={{ flexDirection: "row", gap: theme.spacing.md, marginBottom: theme.spacing.md }}>
                {["IT", "HR", "Sales", "Ops"].map((d) => (
                  <Pressable key={d} onPress={() => { setSelectedTaskDept(d); setSelectedTaskEmployee(""); }} style={[styles.tab, selectedTaskDept === d && styles.tabActive, { borderBottomWidth: 0, paddingVertical: 8 }]}>
                    <Text style={[styles.tabText, selectedTaskDept === d && styles.tabTextActive]}>
                      {d === "IT" ? "Informatique" : d === "HR" ? "RH" : d === "Sales" ? "Ventes" : "Opérations"}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {selectedTaskDept && (
                <>
                  <Text style={[theme.typography.body, { color: theme.colors.textSecondary, marginBottom: theme.spacing.sm }]}>Sélectionnez l'utilisateur</Text>
                  <View style={{ flexDirection: "row", gap: theme.spacing.sm, marginBottom: theme.spacing.md, flexWrap: "wrap" }}>
                    {users && users.filter((u) => u.department === selectedTaskDept).map((user) => (
                      <Pressable key={user.id} onPress={() => setSelectedTaskEmployee(user.id)} style={[styles.tab, selectedTaskEmployee === user.id && styles.tabActive, { borderBottomWidth: 0, paddingVertical: 8 }]}>
                        <Text style={{ color: selectedTaskEmployee === user.id ? theme.colors.text : theme.colors.textSecondary, fontSize: 12 }}>{user.name}</Text>
                      </Pressable>
                    ))}
                  </View>
                </>
              )}
            </View>

            {!selectedTaskDept ? (
              <View style={{ paddingHorizontal: theme.spacing.lg }}>
                <Text style={{ color: theme.colors.textSecondary }}>Veuillez sélectionner un département pour gérer ses tâches.</Text>
              </View>
            ) : !selectedTaskEmployee ? (
              <View style={{ paddingHorizontal: theme.spacing.lg }}>
                <Text style={{ color: theme.colors.textSecondary }}>Veuillez sélectionner un employé pour gérer ses tâches.</Text>
              </View>
            ) : (
              <>
                <LinearGradient colors={["rgba(99, 102, 241, 0.2)", "rgba(0, 217, 255, 0.08)"]} style={styles.statsOverview}>
                  <View style={styles.stat}>
                    <Ionicons name="clipboard-outline" size={24} color={theme.colors.primary} />
                    <Text style={styles.statValue}>{tasks.filter((t) => t.department === selectedTaskDept && t.assignedTo === selectedTaskEmployee).length}</Text>
                    <Text style={styles.statLabel}>Tâches</Text>
                  </View>
                  <View style={styles.divider} />
                  <View style={styles.stat}>
                    <Ionicons name="star-outline" size={24} color={theme.colors.secondary} />
                    <Text style={styles.statValue}>{tasks.filter((t) => t.department === selectedTaskDept && t.assignedTo === selectedTaskEmployee).reduce((sum, t) => sum + (t.points || 0), 0)}</Text>
                    <Text style={styles.statLabel}>Points totaux</Text>
                  </View>
                </LinearGradient>

                <View style={styles.actionSection}>
                  <LinearGradient colors={theme.gradients.primary} style={styles.addBtn}>
                    <Pressable onPress={() => { setTaskDept(selectedTaskDept); setTaskAssignedTo(selectedTaskEmployee); setEditingTaskId(null); setShowTaskModal(true); }} style={styles.addBtnContent}>
                      <Ionicons name="add-circle" size={24} color={theme.colors.text} />
                      <Text style={styles.addBtnText}>Nouvelle tâche</Text>
                    </Pressable>
                  </LinearGradient>
                </View>

                <FlatList
                  data={tasks.filter((t) => t.department === selectedTaskDept && t.assignedTo === selectedTaskEmployee)}
                  keyExtractor={(t) => t.id}
                  renderItem={({ item }) => (
                    <LinearGradient colors={getTierGradient(item.points || 0)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
                      <View style={styles.rewardContent}>
                        <LinearGradient
                          colors={["rgba(0, 217, 255, 0.18)", "rgba(0, 217, 255, 0.02)"]}
                          style={styles.iconContainer}
                        >
                          <Ionicons name="clipboard" size={24} color={theme.colors.primary} />
                        </LinearGradient>
                        <View style={styles.rewardInfo}>
                          <Text style={styles.rewardTitle}>{item.title}</Text>
                          <View style={styles.pointsRow}>
                            <Ionicons name="star" size={14} color={theme.colors.warning} />
                            <Text style={styles.points}>{item.points || 0} pts</Text>
                          </View>
                          <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                            {item.status === "open" ? "Ouverte" : item.status === "in_progress" ? "En cours" : "Terminée"} • {item.deadline || "Aucune date"}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.actions}>
                        <Pressable style={[styles.iconBtn, { backgroundColor: "rgba(0, 217, 255, 0.2)" }]} onPress={() => startEditTask(item)}>
                          <Ionicons name="pencil" size={18} color={theme.colors.accent} />
                        </Pressable>
                        <Pressable style={[styles.iconBtn, { backgroundColor: "rgba(255, 71, 87, 0.2)" }]} onPress={() => deleteTask(item.id)}>
                          <Ionicons name="trash" size={18} color={theme.colors.danger} />
                        </Pressable>
                      </View>
                    </LinearGradient>
                  )}
                  scrollEnabled={false}
                  contentContainerStyle={{ paddingHorizontal: theme.spacing.lg, paddingBottom: 30 }}
                />
              </>
            )}
          </>
        )}

        {/* Employees Tab */}
        {activeTab === "employees" && (
          <>
            <LinearGradient colors={["rgba(0, 217, 255, 0.2)", "rgba(139, 92, 246, 0.2)"]} style={styles.statsOverview}>
              <View style={styles.stat}>
                <Ionicons name="people-outline" size={24} color={theme.colors.accent} />
                <Text style={styles.statValue}>{users.length}</Text>
                <Text style={styles.statLabel}>Utilisateurs</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.stat}>
                <Ionicons name="trending-up-outline" size={24} color={theme.colors.primary} />
                <Text style={styles.statValue}>{Math.round(employees.reduce((sum, e) => sum + e.totalPoints, 0) / Math.max(employees.length, 1))}</Text>
                <Text style={styles.statLabel}>Points moy.</Text>
              </View>
            </LinearGradient>

            <View style={styles.actionSection}>
              <LinearGradient colors={theme.gradients.secondary} style={styles.addBtn}>
                <Pressable onPress={() => setShowEmployeeModal(true)} style={styles.addBtnContent}>
                  <Ionicons name="add-circle" size={24} color={theme.colors.text} />
                  <Text style={styles.addBtnText}>Nouvel utilisateur</Text>
                </Pressable>
              </LinearGradient>
            </View>

            <FlatList
              data={employees}
              keyExtractor={(e) => e.id}
              renderItem={({ item }) => (
                <LinearGradient colors={["rgba(99, 102, 241, 0.1)", "rgba(0, 217, 255, 0.1)"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.employeeCard}>
                  <View style={styles.employeeHeader}>
                    <View style={[styles.employeeAvatar, { backgroundColor: getDeptColor(item.department) + "30" }]}>
                      <Ionicons name="person" size={24} color={getDeptColor(item.department)} />
                    </View>
                    <View style={styles.employeeInfo}>
                      <Text style={styles.employeeName}>{item.name}</Text>
                      <Text style={styles.employeeEmail}>{item.email}</Text>
                    </View>
                  </View>

                  <View style={styles.employeeMeta}>
                    <View style={[styles.deptBadge, { backgroundColor: getDeptColor(item.department) + "20" }]}>
                      <Text style={[styles.deptText, { color: getDeptColor(item.department) }]}>
                        {item.department === "IT" ? "Informatique" : item.department === "HR" ? "RH" : item.department === "Sales" ? "Ventes" : "Opérations"}
                      </Text>
                    </View>
                    <View style={styles.pointsBadge}>
                      <Ionicons name="star" size={14} color={theme.colors.warning} />
                      <Text style={styles.pointsValue}>{item.totalPoints}</Text>
                    </View>
                  </View>

                  <View style={styles.employeeActions}>
                    <Pressable style={[styles.smallBtn, { backgroundColor: "rgba(0, 217, 255, 0.2)" }]} onPress={() => startEditEmployee(item)}>
                      <Ionicons name="pencil" size={16} color={theme.colors.accent} />
                    </Pressable>
                    <Pressable style={[styles.smallBtn, { backgroundColor: "rgba(255, 71, 87, 0.2)" }]} onPress={() => deleteEmployee(item.id)}>
                      <Ionicons name="trash" size={16} color={theme.colors.danger} />
                    </Pressable>
                  </View>
                </LinearGradient>
              )}
              scrollEnabled={false}
              contentContainerStyle={{ paddingHorizontal: theme.spacing.lg, paddingBottom: 30 }}
            />
          </>
        )}
      </ScrollView>

      {/* Reward Modal */}
      <Modal visible={showRewardModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <LinearGradient colors={theme.gradients.dark} style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editingRewardId ? "Modifier la récompense" : "Ajouter une récompense"}</Text>
              <Pressable onPress={resetRewardForm}>
                <Ionicons name="close" size={24} color={theme.colors.text} />
              </Pressable>
            </View>

            <View style={{ flex: 1, padding: theme.spacing.lg, paddingBottom: 100 }}>
              <TextInput
                style={styles.input}
                placeholder="Titre de la récompense"
                value={rewardTitle}
                onChangeText={setRewardTitle}
                placeholderTextColor={theme.colors.textTertiary}
              />

              <TextInput
                style={styles.input}
                placeholder="Nombre de points"
                value={rewardPoints}
                onChangeText={setRewardPoints}
                keyboardType="number-pad"
                placeholderTextColor={theme.colors.textTertiary}
              />

              <Text style={styles.iconLabel}>Sélectionner une icône</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.iconScroll}>
                {iconList.map((icon) => (
                  <Pressable key={icon} style={[styles.iconOption, selectedIcon === icon && styles.iconOptionSelected]} onPress={() => setSelectedIcon(icon)}>
                    <Ionicons name={icon} size={24} color={selectedIcon === icon ? theme.colors.primary : theme.colors.textSecondary} />
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            <View style={styles.modalButtons}>
              <LinearGradient colors={theme.gradients.secondary} style={styles.modalBtn}>
                <Pressable onPress={resetRewardForm} style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                  <Text style={styles.btnText}>Annuler</Text>
                </Pressable>
              </LinearGradient>
              <LinearGradient colors={theme.gradients.primary} style={styles.modalBtn}>
                <Pressable onPress={handleAddOrUpdateReward} style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                  <Text style={styles.btnText}>{editingRewardId ? "Modifier" : "Ajouter"}</Text>
                </Pressable>
              </LinearGradient>
            </View>
          </LinearGradient>
        </View>
      </Modal>

      {/* Employee Modal */}
      <Modal visible={showEmployeeModal} transparent
      // =============================================================================
      // ADMIN SCREEN - PANNEAU D'ADMINISTRATION COMPLET
      // =============================================================================
      // Ce composant représente le tableau de bord principal pour les administrateurs de TaskReward.
      // Il permet une gestion complète de toutes les données de l'application:
      //
      // FONCTIONNALITÉS PRINCIPALES:
      // - Gestion des tâches : Création, modification, suppression des tâches par département
      // - Gestion des récompenses : Configuration des cadeaux et points nécessaires
      // - Gestion des employés : Ajout, modification, suppression des utilisateurs
      // - Statistiques : Vue d'ensemble des performances et métriques
      //
      // STRUCTURE:
      // - Navigation par onglets (Récompenses, Tâches, Utilisateurs)
      // - Modaux pour les formulaires d'ajout/modification
      // - Affichage des statistiques en temps réel
      // - Interface responsive avec gradients et animations
      >
        <View style={styles.modalOverlay}>
          <LinearGradient colors={theme.gradients.dark} style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editingEmployeeId ? "Modifier l'utilisateur" : "Ajouter un utilisateur"}</Text>
              <Pressable onPress={resetEmployeeForm}>
                <Ionicons name="close" size={24} color={theme.colors.text} />
              </Pressable>
            </View>

            <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
              {/* FORMULAIRE D'AJOUT/MODIFICATION D'EMPLOYÉ */}
              {/*
                Ce formulaire permet d'ajouter ou de modifier un employé.
                Il comprend les champs suivants :
                - Nom complet
                - Email
                - Département
              */}
              <TextInput
                style={styles.input}
                placeholder="Nom complet"
                value={employeeName}
                onChangeText={setEmployeeName}
                placeholderTextColor={theme.colors.textTertiary}
              />

              <TextInput
                style={styles.input}
                placeholder="Email"
                value={employeeEmail}
                onChangeText={setEmployeeEmail}
                keyboardType="email-address"
                placeholderTextColor={theme.colors.textTertiary}
              />

              <TextInput
                style={styles.input}
                placeholder="Département (IT, HR, Sales, Ops)"
                value={employeeDept}
                onChangeText={setEmployeeDept}
                placeholderTextColor={theme.colors.textTertiary}
              />
            </ScrollView>

            <View style={styles.modalButtons}>
              <LinearGradient colors={theme.gradients.secondary} style={styles.modalBtn}>
                <Pressable onPress={resetEmployeeForm} style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                  <Text style={styles.btnText}>Annuler</Text>
                </Pressable>
              </LinearGradient>
              <LinearGradient colors={theme.gradients.primary} style={styles.modalBtn}>
                <Pressable onPress={handleAddOrUpdateEmployee} style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                  <Text style={styles.btnText}>{editingEmployeeId ? "Modifier" : "Ajouter"}</Text>
                </Pressable>
              </LinearGradient>
            </View>
          </LinearGradient>
        </View>
      </Modal>

      {/* Task Modal */}
      <Modal visible={showTaskModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <LinearGradient colors={theme.gradients.dark} style={[styles.modalContent, { maxHeight: "80%" }]}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{editingTaskId ? "Modifier la tâche" : "Ajouter une tâche"}</Text>
                <Pressable onPress={resetTaskForm}>
                  <Ionicons name="close" size={24} color={theme.colors.text} />
                </Pressable>
              </View>

              <TextInput
                style={styles.input}
                placeholder="Titre de la tâche"
                value={taskTitle}
                onChangeText={setTaskTitle}
                placeholderTextColor={theme.colors.textTertiary}
              />

              <TextInput
                style={styles.input}
                placeholder="Points"
                value={taskPoints}
                onChangeText={setTaskPoints}
                keyboardType="number-pad"
                placeholderTextColor={theme.colors.textTertiary}
              />

              <TextInput
                style={[styles.input, { backgroundColor: theme.colors.surfaceLight }]}
                placeholder="Département"
                value={taskDept}
                editable={false}
                placeholderTextColor={theme.colors.textTertiary}
              />

              <Text style={styles.iconLabel}>Sélectionner l'employé</Text>
              <View style={{ flexDirection: "row", gap: theme.spacing.sm, marginBottom: theme.spacing.md, flexWrap: "wrap" }}>
                {users && users.length > 0 && users.filter((u) => u.department === selectedTaskDept).map((user) => (
                  <Pressable key={user.id} onPress={() => setTaskAssignedTo(user.id)} style={[styles.iconOption, taskAssignedTo === user.id && { backgroundColor: theme.colors.primary }]} >
                    <Text style={{ color: taskAssignedTo === user.id ? theme.colors.text : theme.colors.textSecondary, fontSize: 12 }}>{user.name}</Text>
                  </Pressable>
                ))}
              </View>

              <TextInput
                style={styles.input}
                placeholder="Statut (open, in_progress, done)"
                value={taskStatus}
                onChangeText={setTaskStatus}
                placeholderTextColor={theme.colors.textTertiary}
              />

              <TextInput
                style={styles.input}
                placeholder="Deadline (YYYY-MM-DD)"
                value={taskDeadline}
                onChangeText={setTaskDeadline}
                placeholderTextColor={theme.colors.textTertiary}
              />

              <TextInput
                style={styles.input}
                placeholder="Type (rapport, presentation, documentation, formulaire)"
                value={taskType}
                onChangeText={setTaskType}
                placeholderTextColor={theme.colors.textTertiary}
              />
            </ScrollView>

            <View style={styles.modalButtons}>
              <LinearGradient colors={theme.gradients.secondary} style={styles.modalBtn}>
                <Pressable onPress={resetTaskForm} style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                  <Text style={styles.btnText}>Annuler</Text>
                </Pressable>
              </LinearGradient>
              <LinearGradient colors={theme.gradients.primary} style={styles.modalBtn}>
                <Pressable onPress={handleAddOrUpdateTask} style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                  <Text style={styles.btnText}>{editingTaskId ? "Modifier" : "Ajouter"}</Text>
                </Pressable>
              </LinearGradient>
            </View>
          </LinearGradient>
        </View>
      </Modal>
    </LinearGradient>
  );
}

// =============================================================================
// STYLES DU COMPOSANT ADMIN SCREEN
// =============================================================================
// Styles utilisés pour tous les éléments de l'interface d'administration
// Organisation par sections pour une meilleure maintenabilité
const styles = StyleSheet.create({
  // =============================================================================
  // STYLES PRINCIPAUX - CONTENEUR ET EN-TÊTE
  // =============================================================================
  container: { flex: 1 },  // Conteneur principal qui occupe tout l'écran
  headerSection: { paddingHorizontal: theme.spacing.lg, paddingTop: theme.spacing.lg, marginBottom: theme.spacing.lg },  // Section d'en-tête avec espacement
  title: { ...theme.typography.h2, color: theme.colors.text, marginBottom: theme.spacing.lg },  // Titre principal du tableau de bord

  // =============================================================================
  // STYLES DE NAVIGATION PAR ONGLETS
  // =============================================================================
  tabsContainer: { flexDirection: "row", gap: theme.spacing.md, marginBottom: theme.spacing.lg, borderBottomWidth: 1, borderBottomColor: theme.colors.border },  // Conteneur des onglets
  tab: { flex: 1, flexDirection: "row", alignItems: "center", gap: theme.spacing.sm, paddingVertical: theme.spacing.md, paddingHorizontal: theme.spacing.md, borderBottomWidth: 2, borderBottomColor: "transparent" },  // Style de base pour chaque onglet
  tabActive: { borderBottomColor: theme.colors.primary },  // Style pour l'onglet actif
  tabText: { ...theme.typography.bodySmall, color: theme.colors.textSecondary },  // Texte des onglets inactifs
  tabTextActive: { color: theme.colors.primary, fontWeight: "600" },  // Texte de l'onglet actif

  // =============================================================================
  // STYLES DES STATISTIQUES
  // =============================================================================
  statsOverview: { flexDirection: "row", borderRadius: theme.borderRadius.lg, padding: theme.spacing.lg, marginBottom: theme.spacing.xl },  // Conteneur des statistiques
  stat: { flex: 1, alignItems: "center" },  // Conteneur pour chaque statistique individuelle
  statValue: { ...theme.typography.h3, color: theme.colors.text, marginVertical: theme.spacing.xs },  // Valeur numérique de la statistique
  statLabel: { ...theme.typography.caption, color: theme.colors.textSecondary },  // Libellé de la statistique
  divider: { width: 1, backgroundColor: "rgba(255, 255, 255, 0.1)", height: 40 },  // Séparateur vertical entre les statistiques

  // =============================================================================
  // STYLES DES SECTIONS D'ACTION ET BOUTONS
  // =============================================================================
  actionSection: { paddingHorizontal: theme.spacing.lg, marginBottom: theme.spacing.xl },  // Section contenant les boutons d'action
  addBtn: { borderRadius: theme.borderRadius.lg, ...theme.shadows.medium },  // Style du bouton d'ajout
  addBtnContent: { flexDirection: "row", alignItems: "center", gap: theme.spacing.md, paddingVertical: theme.spacing.md, paddingHorizontal: theme.spacing.lg },  // Contenu du bouton d'ajout
  addBtnText: { ...theme.typography.h5, color: theme.colors.text },  // Texte du bouton d'ajout
  // =============================================================================
  // STYLES DES CARTES ET CONTENU
  // =============================================================================
  card: { flexDirection: "row", alignItems: "center", borderRadius: theme.borderRadius.lg, marginBottom: theme.spacing.md, padding: theme.spacing.lg, gap: theme.spacing.lg, ...theme.shadows.low, marginHorizontal: theme.spacing.lg },  // Style des cartes pour récompenses/tâches
  rewardContent: { flex: 1, flexDirection: "row", alignItems: "center", gap: theme.spacing.lg },  // Contenu des cartes de récompenses
  iconContainer: { width: 56, height: 56, borderRadius: theme.borderRadius.lg, alignItems: "center", justifyContent: "center" },  // Conteneur pour les icônes
  rewardInfo: { flex: 1 },  // Section d'information de la récompense
  rewardTitle: { ...theme.typography.h5, color: theme.colors.text, marginBottom: theme.spacing.xs },  // Titre de la récompense
  pointsRow: { flexDirection: "row", alignItems: "center", gap: theme.spacing.xs },  // Ligne affichant les points
  points: { ...theme.typography.bodySmall, color: theme.colors.warning },  // Style du texte des points
  actions: { flexDirection: "row", gap: theme.spacing.sm },  // Conteneur des boutons d'action
  iconBtn: { width: 40, height: 40, borderRadius: theme.borderRadius.sm, alignItems: "center", justifyContent: "center" },  // Boutons d'action (éditer/supprimer)

  // =============================================================================
  // STYLES DES CARTES EMPLOYÉS
  // =============================================================================
  employeeCard: { borderRadius: theme.borderRadius.lg, marginBottom: theme.spacing.md, padding: theme.spacing.lg, gap: theme.spacing.md, ...theme.shadows.low, marginHorizontal: theme.spacing.lg },  // Carte d'employé
  employeeHeader: { flexDirection: "row", alignItems: "center", gap: theme.spacing.lg, marginBottom: theme.spacing.md },  // En-tête de la carte employé
  employeeAvatar: { width: 48, height: 48, borderRadius: theme.borderRadius.lg, alignItems: "center", justifyContent: "center" },  // Avatar de l'employé
  employeeInfo: { flex: 1 },  // Section d'information de l'employé
  employeeName: { ...theme.typography.h5, color: theme.colors.text, marginBottom: theme.spacing.xs },  // Nom de l'employé
  employeeEmail: { ...theme.typography.bodySmall, color: theme.colors.textSecondary },  // Email de l'employé
  employeeMeta: { flexDirection: "row", alignItems: "center", gap: theme.spacing.md, marginBottom: theme.spacing.md },  // Métadonnées de l'employé
  deptBadge: { paddingHorizontal: theme.spacing.md, paddingVertical: theme.spacing.xs, borderRadius: theme.borderRadius.sm },  // Badge de département
  deptText: { ...theme.typography.caption, fontWeight: "600" },  // Texte du badge de département
  pointsBadge: { flexDirection: "row", alignItems: "center", gap: theme.spacing.xs, paddingHorizontal: theme.spacing.md, paddingVertical: theme.spacing.xs, backgroundColor: "rgba(255, 193, 7, 0.2)", borderRadius: theme.borderRadius.sm },  // Badge de points
  pointsValue: { ...theme.typography.caption, color: theme.colors.warning, fontWeight: "600" },  // Valeur des points
  employeeActions: { flexDirection: "row", gap: theme.spacing.xs },  // Actions sur l'employé
  smallBtn: { width: 36, height: 36, borderRadius: theme.borderRadius.sm, alignItems: "center", justifyContent: "center" },  // Petits boutons d'action

  // =============================================================================
  // STYLES DES MODAUX
  // =============================================================================
  modalOverlay: { flex: 1, backgroundColor: "rgba(0, 0, 0, 0.6)", justifyContent: "center", alignItems: "center" },  // Overlay semi-transparent des modaux
  modalContent: {
    margin: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    padding: 0,
    maxHeight: "90%",
    minHeight: 500,
    width: "95%",
    position: "relative",
  },  // Contenu principal des modaux
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: theme.spacing.lg },  // En-tête des modaux
  modalTitle: { ...theme.typography.h3, color: theme.colors.text },  // Titre des modaux
  // =============================================================================
  // STYLES DES FORMULAIRES ET BOUTONS DES MODAUX
  // =============================================================================
  input: { borderWidth: 1, borderColor: theme.colors.border, padding: theme.spacing.md, borderRadius: theme.borderRadius.md, backgroundColor: theme.colors.surface, color: theme.colors.text, marginBottom: theme.spacing.md },  // Champs de saisie des formulaires
  iconLabel: { ...theme.typography.body, color: theme.colors.textSecondary, marginBottom: theme.spacing.md },  // Libellés pour les sélections d'icônes
  iconScroll: { marginBottom: theme.spacing.lg, marginHorizontal: -theme.spacing.lg, paddingHorizontal: theme.spacing.lg },  // Conteneur de défilement horizontal pour les icônes
  iconOption: { width: 50, height: 50, borderRadius: theme.borderRadius.md, alignItems: "center", justifyContent: "center", marginRight: theme.spacing.md, backgroundColor: theme.colors.surfaceLight },  // Option d'icône individuelle
  iconOptionSelected: { backgroundColor: theme.colors.primary },  // Style pour l'icône sélectionnée

  // =============================================================================
  // STYLES DES BOUTONS DES MODAUX
  // =============================================================================
  modalButtons: {
    flexDirection: "row",
    gap: theme.spacing.md,
    padding: theme.spacing.lg,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    borderBottomLeftRadius: theme.borderRadius.lg,
    borderBottomRightRadius: theme.borderRadius.lg,
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },  // Conteneur des boutons d'action des modaux (fixé en bas)
  modalBtn: { flex: 1, borderRadius: theme.borderRadius.md, overflow: "hidden" },  // Style individuel des boutons de modal
  btnText: { ...theme.typography.button, color: theme.colors.text },  // Texte des boutons
});

