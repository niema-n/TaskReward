// =============================================================================
// IMPORTATIONS FIREBASE ET REACT
// =============================================================================
import React, { createContext, useState, useEffect } from "react";
// Importations des fonctions Firestore modulaires
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  writeBatch,
  getDoc,
  setDoc,
} from "firebase/firestore";
// Configuration de la base de données
import { db } from "./firebaseConfig";

// =============================================================================
// CRÉATION DU CONTEXT DE DONNÉES
// =============================================================================
// Ce contexte gère toutes les données partagées de l'application:
// - Tâches (tasks)
// - Récompenses (rewards) 
// - Employés (employees)
// - Fichiers (files)
export const DataContext = createContext({});

// =============================================================================
// DONNÉES INITIALES - Données de secours (Fallback)
// =============================================================================
// Ces données sont utilisées par défaut si Firestore est vide ou inaccessible
// Utile pour la démo ou le développement hors ligne
const initialTasks = [
  { id: "1", title: "Rapport de sécurité système", points: 50, status: "open", deadline: "2026-01-20", department: "IT", type: "rapport", fileType: "Word", fileName: "Rapport_Securite_2026.docx", assignedTo: "1" },
  { id: "2", title: "Présentation audit infrastructure", points: 60, status: "in_progress", deadline: "2026-01-12", department: "IT", type: "presentation", fileType: "PowerPoint", fileName: "Audit_Infrastructure.pptx", assignedTo: "1" },
  { id: "3", title: "Documentation technique API", points: 70, status: "open", deadline: "2026-01-22", department: "IT", type: "documentation", fileType: "Word", fileName: "Documentation_API.docx", assignedTo: "1" },
  { id: "4", title: "Formulaire audit de code", points: 45, status: "open", deadline: "2026-01-16", department: "IT", type: "formulaire", fileType: "Excel", fileName: "Audit_Code.xlsx", assignedTo: "1" },
  { id: "5", title: "Rapport recrutement trimestriel", points: 50, status: "in_progress", deadline: "2026-01-10", department: "HR", type: "rapport", fileType: "Word", fileName: "Rapport_Recrutement_Q1.docx", assignedTo: "2" },
  { id: "6", title: "Présentation plan développement RH", points: 65, status: "open", deadline: "2026-01-25", department: "HR", type: "presentation", fileType: "PowerPoint", fileName: "Plan_RH_2026.pptx", assignedTo: "2" },
  { id: "7", title: "Document politique congés", points: 40, status: "done", deadline: "2026-01-08", department: "HR", type: "documentation", fileType: "Word", fileName: "Politique_Conges.docx", assignedTo: "2" },
  { id: "8", title: "Formulaire évaluation annuelle", points: 55, status: "open", deadline: "2026-01-19", department: "HR", type: "formulaire", fileType: "Excel", fileName: "Evaluation_Annuelle.xlsx", assignedTo: "2" },
  { id: "9", title: "Rapport ventes mensuelles", points: 55, status: "open", deadline: "2026-01-15", department: "Sales", type: "rapport", fileType: "Word", fileName: "Rapport_Ventes_Janvier.docx", assignedTo: "3" },
  { id: "10", title: "Présentation produits clients", points: 50, status: "open", deadline: "2026-01-18", department: "Sales", type: "presentation", fileType: "PowerPoint", fileName: "Presentation_Produits.pptx", assignedTo: "3" },
  { id: "11", title: "Analyse compétiteurs marché", points: 60, status: "in_progress", deadline: "2026-01-13", department: "Sales", type: "rapport", fileType: "Word", fileName: "Analyse_Competiteurs.docx", assignedTo: "3" },
  { id: "12", title: "Plan prospection annuel", points: 70, status: "open", deadline: "2026-01-17", department: "Sales", type: "documentation", fileType: "Word", fileName: "Plan_Prospection.docx", assignedTo: "3" },
  { id: "13", title: "Rapport contrôle qualité", points: 50, status: "open", deadline: "2026-01-20", department: "Ops", type: "rapport", fileType: "Word", fileName: "Rapport_QA.docx", assignedTo: "" },
  { id: "14", title: "Présentation processus opérationnel", points: 55, status: "open", deadline: "2026-01-22", department: "Ops", type: "presentation", fileType: "PowerPoint", fileName: "Processus_Ops.pptx", assignedTo: "" },
  { id: "15", title: "Checklist maintenance équipements", points: 40, status: "open", deadline: "2026-01-25", department: "Ops", type: "formulaire", fileType: "Excel", fileName: "Checklist_Maintenance.xlsx", assignedTo: "" },
];

const initialRewards = [
  { id: "1", title: "Billet de cinéma", points: 100, icon: "film-outline" },
  { id: "2", title: "Pause café offerte", points: 40, icon: "cafe-outline" },
  { id: "3", title: "Bon d'achat 50 DH", points: 150, icon: "card-outline" },
  { id: "4", title: "Badge Or", points: 80, icon: "star-outline" },
];

const initialEmployees = [
  { id: "1", name: "Ahmed Ben Ali", email: "ahmed@acme.com", department: "IT", totalPoints: 250 },
  { id: "2", name: "Fatima Moroccan", email: "fatima@acme.com", department: "HR", totalPoints: 180 },
  { id: "3", name: "Mohamed Souissi", email: "mohamed@acme.com", department: "Sales", totalPoints: 320 },
];

// Simulation de contenu de fichiers
const initialFiles = {
  "Rapport_Securite_2026.docx": "# Rapport de Sécurité Système 2026\n\nProfessionnalisme et fiabilité\n\nDate: Janvier 2026\n\nAuteur: IT Department",
  "Audit_Infrastructure.pptx": "Slide 1: Audit Infrastructure\nSlide 2: Résultats\nSlide 3: Recommandations",
  "Documentation_API.docx": "# Documentation API\n\nEndpoints disponibles:\n- GET /api/tasks\n- POST /api/tasks\n- PUT /api/tasks/:id\n- DELETE /api/tasks/:id",
  "Audit_Code.xlsx": "Métrique,Valeur\nCouverture Tests,85%\nComplexité,Moyenne\nPerformance,Optimale",
  "Rapport_Recrutement_Q1.docx": "# Rapport Recrutement Q1\n\nCandidats évalués: 25\nEmbauches: 3\nProjet en cours: Recrutement IT",
  "Plan_RH_2026.pptx": "Slide 1: Plan RH 2026\nSlide 2: Objectifs\nSlide 3: Formations\nSlide 4: Avantages",
  "Politique_Conges.docx": "# Politique de Congés\n\nCongés annuels: 24 jours\nCongés maladie: 10 jours\nDemandes: formulaire HR",
  "Evaluation_Annuelle.xlsx": "Employé,Évaluation,Points\nAhmed,Excellent,95\nFatima,Très Bon,88\nMohamed,Bon,82",
  "Rapport_Ventes_Janvier.docx": "# Rapport Ventes Janvier\n\nChiffre d'affaires: 250,000 DH\nTaux croissance: +15%\nTop Produit: Service B",
  "Presentation_Produits.pptx": "Slide 1: Produits 2026\nSlide 2: Service A\nSlide 3: Service B\nSlide 4: Pricing",
  "Analyse_Competiteurs.docx": "# Analyse Compétiteurs\n\nCompétiteur A: Prix élevés\nCompétiteur B: Qualité bonne\nNotres: Meilleur rapport",
  "Plan_Prospection.docx": "# Plan Prospection 2026\n\nZones cibles: Est, Centre\nBudget: 150,000 DH\nChiffre visé: 500,000 DH",
  "Rapport_QA.docx": "# Rapport QA\n\nTests passés: 450/450\nBugs trouvés: 5 mineurs\nRecommandation: Déployer",
  "Processus_Ops.pptx": "Slide 1: Processus Opérationnel\nSlide 2: Étape 1\nSlide 3: Étape 2\nSlide 4: Qualité",
  "Checklist_Maintenance.xlsx": "Équipement,Statut,Date\nServeur 1,OK,2026-01-10\nServeur 2,OK,2026-01-10\nStock,À vérifier,2026-01-11",
};

// =============================================================================
// PROVIDER DE DONNÉES
// =============================================================================
export function DataProvider({ children }) {
  // États locaux pour stocker les données de l'application
  const [tasks, setTasks] = useState([]);
  const [rewards, setRewards] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [files, setFiles] = useState(initialFiles);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Charger les données depuis Firestore au montage du composant
  useEffect(() => {
    loadDataFromFirestore();
  }, []);

  // Fonction principale de chargement des données
  const loadDataFromFirestore = async () => {
    try {
      setLoading(true);
      setError(null);

      // Vérifier si l'utilisateur est connecté avant de charger les données
      const { auth } = require("./firebaseConfig");
      if (!auth.currentUser) {
        console.log("⚠️ Pas d'utilisateur connecté - utilisation des données initiales");
        setTasks(initialTasks);
        setRewards(initialRewards);
        setEmployees(initialEmployees);
        setLoading(false);
        return;
      }

      console.log("📥 Chargement des données Firestore pour:", auth.currentUser.email);

      // 1. Charger les TÂCHES
      const tasksSnapshot = await getDocs(collection(db, "tasks"));
      if (tasksSnapshot.empty) {
        // Initialiser avec les données par défaut si la collection est vide
        await initializeFirestoreData();
        const defaultTasksSnapshot = await getDocs(collection(db, "tasks"));
        setTasks(defaultTasksSnapshot.docs.map((docSnapshot) => ({ ...docSnapshot.data(), id: docSnapshot.id })));
      } else {
        setTasks(tasksSnapshot.docs.map((docSnapshot) => ({ ...docSnapshot.data(), id: docSnapshot.id })));
      }

      // 2. Charger les RÉCOMPENSES
      const rewardsSnapshot = await getDocs(collection(db, "rewards"));
      if (rewardsSnapshot.empty) {
        await initializeFirestoreData();
        const defaultRewardsSnapshot = await getDocs(collection(db, "rewards"));
        setRewards(defaultRewardsSnapshot.docs.map((docSnapshot) => ({ ...docSnapshot.data(), id: docSnapshot.id })));
      } else {
        setRewards(rewardsSnapshot.docs.map((docSnapshot) => ({ ...docSnapshot.data(), id: docSnapshot.id })));
      }

      // 3. Charger les EMPLOYÉS (Utilisateurs)
      // On essaie d'abord la collection 'users' (plus sûre)
      let employeesSnapshot;
      try {
        employeesSnapshot = await getDocs(collection(db, "users"));
        console.log("✅ Collection 'users' chargée avec succès");
      } catch (usersError) {
        console.log("⚠️ Erreur collection 'users', tentative 'employees':", usersError.message);
        try {
          employeesSnapshot = await getDocs(collection(db, "employees"));
          console.log("✅ Collection 'employees' chargée avec succès");
        } catch (employeesError) {
          console.log("⚠️ Erreur collection 'employees', utilisation données initiales");
          employeesSnapshot = { empty: true };
        }
      }

      if (employeesSnapshot.empty) {
        await initializeFirestoreData();
        const defaultEmployeesSnapshot = await getDocs(collection(db, "employees"));
        setEmployees(defaultEmployeesSnapshot.docs.map((docSnapshot) => ({ ...docSnapshot.data(), id: docSnapshot.id })));
      } else {
        setEmployees(employeesSnapshot.docs.map((docSnapshot) => ({ ...docSnapshot.data(), id: docSnapshot.id })));
      }

      setLoading(false);
    } catch (err) {
      console.error("Error loading data from Firestore:", err);

      // Gestion des erreurs de permission (mode hors ligne ou accès refusé)
      if (err.code === 'permission-denied' || err.message.includes('Missing or insufficient permissions')) {
        console.log("⚠️ Permissions insuffisantes - utilisation des données initiales");
        setTasks(initialTasks);
        setRewards(initialRewards);
        setEmployees(initialEmployees);
        setError(null);
      } else {
        setError(err.message);
        // En cas d'erreur critique, on utilise les données locales
        setTasks(initialTasks);
        setRewards(initialRewards);
        setEmployees(initialEmployees);
      }

      setLoading(false);
    }
  };

  // Initialisation de la base de données avec les données par défaut
  // Cette fonction n'est appelée que si la base est vide
  const initializeFirestoreData = async () => {
    try {
      const batch = writeBatch(db);

      // Ajout des tâches par défaut
      initialTasks.forEach((task) => {
        const docRef = doc(collection(db, "tasks"), task.id);
        batch.set(docRef, task);
      });

      // Ajout des récompenses par défaut
      initialRewards.forEach((reward) => {
        const docRef = doc(collection(db, "rewards"), reward.id);
        batch.set(docRef, reward);
      });

      // Ajout des employés par défaut (écriture double pour compatibilité)
      initialEmployees.forEach((employee) => {
        const employeesRef = doc(collection(db, "employees"), employee.id);
        const usersRef = doc(collection(db, "users"), employee.id);
        batch.set(employeesRef, employee);
        batch.set(usersRef, employee);
      });

      await batch.commit();
      console.log("Firestore initialized with default data");
    } catch (err) {
      console.error("Error initializing Firestore:", err);
    }
  };

  // =============================================================================
  // OPÉRATIONS CRUD SUR LES TÂCHES
  // =============================================================================

  // Ajouter une tâche
  const addTask = async (task) => {
    try {
      const docRef = await addDoc(collection(db, "tasks"), task);
      const newTask = { ...task, id: docRef.id };
      setTasks([...tasks, newTask]);
      return newTask;
    } catch (err) {
      console.error("Error adding task:", err);
      setError(err.message);
    }
  };

  // Mettre à jour une tâche
  const updateTask = async (id, updates) => {
    try {
      const taskRef = doc(db, "tasks", id);
      await updateDoc(taskRef, updates);
      setTasks(tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)));
    } catch (err) {
      console.error("Error updating task:", err);
      setError(err.message);
    }
  };

  // Supprimer une tâche
  const deleteTask = async (id) => {
    try {
      await deleteDoc(doc(db, "tasks", id));
      setTasks(tasks.filter((t) => t.id !== id));
    } catch (err) {
      console.error("Error deleting task:", err);
      setError(err.message);
    }
  };

  // Valider une tâche (termine la tâche et attribue les points)
  const completeTask = async (taskId, userId) => {
    try {
      const task = tasks.find((t) => t.id === taskId);
      if (!task) {
        throw new Error("Tâche introuvable");
      }

      if (task.completedBy) {
        return { success: false, alreadyCompleted: true };
      }

      // Mise à jour du statut de la tâche
      const completionData = {
        status: "done",
        completedBy: userId,
        completedAt: new Date().toISOString(),
      };

      const taskRef = doc(db, "tasks", taskId);
      await updateDoc(taskRef, completionData);
      setTasks(tasks.map((t) => (t.id === taskId ? { ...t, ...completionData } : t)));

      const pointsEarned = task.points || 0;

      // Attribution des points à l'employé
      const employee = employees.find((e) => e.id === userId);
      if (employee) {
        const newTotal = (employee.totalPoints || 0) + pointsEarned;
        const employeeRef = doc(db, "users", userId);
        await updateDoc(employeeRef, { totalPoints: newTotal });

        // Mise à jour de l'état local immédiatement pour feedback UI
        setEmployees(prevEmployees =>
          prevEmployees.map((e) => (e.id === userId ? { ...e, totalPoints: newTotal } : e))
        );
      }

      return { success: true, pointsEarned };
    } catch (err) {
      console.error("Error completing task:", err);
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  // =============================================================================
  // OPÉRATIONS CRUD SUR LES RÉCOMPENSES
  // =============================================================================

  const addReward = async (reward) => {
    try {
      const docRef = await addDoc(collection(db, "rewards"), reward);
      const newReward = { ...reward, id: docRef.id };
      setRewards([...rewards, newReward]);
      return newReward;
    } catch (err) {
      console.error("Error adding reward:", err);
      setError(err.message);
    }
  };

  const updateReward = async (id, updates) => {
    try {
      const rewardRef = doc(db, "rewards", id);
      await updateDoc(rewardRef, updates);
      setRewards(rewards.map((r) => (r.id === id ? { ...r, ...updates } : r)));
    } catch (err) {
      console.error("Error updating reward:", err);
      setError(err.message);
    }
  };

  const deleteReward = async (id) => {
    try {
      await deleteDoc(doc(db, "rewards", id));
      setRewards(rewards.filter((r) => r.id !== id));
    } catch (err) {
      console.error("Error deleting reward:", err);
      setError(err.message);
    }
  };

  // =============================================================================
  // OPÉRATIONS CRUD SUR LES EMPLOYÉS
  // =============================================================================

  const addEmployee = async (employee) => {
    try {
      const docRef = await addDoc(collection(db, "employees"), { ...employee, totalPoints: 0 });
      const newEmployee = { ...employee, totalPoints: 0, id: docRef.id };
      setEmployees([...employees, newEmployee]);
      return newEmployee;
    } catch (err) {
      console.error("Error adding employee:", err);
      setError(err.message);
    }
  };

  const updateEmployee = async (id, updates) => {
    try {
      const employeeRef = doc(db, "employees", id);
      await updateDoc(employeeRef, updates);
      setEmployees(employees.map((e) => (e.id === id ? { ...e, ...updates } : e)));
    } catch (err) {
      console.error("Error updating employee:", err);
      setError(err.message);
    }
  };

  const deleteEmployee = async (id) => {
    try {
      await deleteDoc(doc(db, "employees", id));
      setEmployees(employees.filter((e) => e.id !== id));
    } catch (err) {
      console.error("Error deleting employee:", err);
      setError(err.message);
    }
  };

  // =============================================================================
  // GESTION DES FICHIERS (Simulation Locale)
  // =============================================================================

  const getFileContent = (fileName) => {
    return files[fileName] || "";
  };

  const updateFileContent = (fileName, content) => {
    setFiles({ ...files, [fileName]: content });
  };

  const downloadFile = (fileName, content) => {
    console.log(`Downloading: ${fileName}`);
    return { fileName, content, size: content.length };
  };

  // =============================================================================
  // GESTION DES PROFILS UTILISATEURS
  // =============================================================================

  const getUserProfile = async (uid) => {
    try {
      const userDoc = await getDoc(doc(db, "users", uid));
      return userDoc.exists() ? userDoc.data() : null;
    } catch (err) {
      console.error("Error getting user profile:", err);
      setError(err.message);
      return null;
    }
  };

  const createUserProfile = async (uid, data) => {
    try {
      await setDoc(doc(db, "users", uid), {
        ...data,
        createdAt: new Date().toISOString(),
      });
    } catch (err) {
      console.error("Error creating user profile:", err);
      setError(err.message);
    }
  };

  const updateUserProfile = async (uid, updates) => {
    try {
      const userRef = doc(db, "users", uid);
      await updateDoc(userRef, updates);
    } catch (err) {
      console.error("Error updating user profile:", err);
      setError(err.message);
    }
  };

  return (
    <DataContext.Provider
      value={{
        tasks,
        rewards,
        employees,
        users: employees, // Alias pour compatibilité
        loading,
        error,
        loadDataFromFirestore, // Rechargement manuel
        // Actions Tâches
        addTask,
        updateTask,
        deleteTask,
        completeTask,
        // Actions Récompenses
        addReward,
        updateReward,
        deleteReward,
        // Actions Employés
        addEmployee,
        updateEmployee,
        deleteEmployee,
        // Actions Fichiers
        getFileContent,
        updateFileContent,
        downloadFile,
        refreshUsers: loadDataFromFirestore,
        getUserProfile,
        createUserProfile,
        updateUserProfile,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}
