// =============================================================================
// IMPORTS
// =============================================================================
import { auth, db } from '../firebaseConfig';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  addDoc,
  serverTimestamp
} from 'firebase/firestore';

// =============================================================================
// SERVICE D'AUTHENTIFICATION (AuthService)
// =============================================================================
// Gère toutes les interactions liées à l'authentification Firebase Auth
export const authService = {
  // Connexion avec email et mot de passe
  login: async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return { success: true, user: userCredential.user };
    } catch (error) {
      return { success: false, error: error.code }; // Retourne le code d'erreur pour gestion UI
    }
  },

  // Inscription d'un nouvel utilisateur
  register: async (email, password, userData) => {
    try {
      // 1. Création du compte dans Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);

      // 2. Création du profil utilisateur dans Firestore (base de données)
      // On utilise l'UID généré par Auth comme ID du document Firestore
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        ...userData,
        email: email,
        createdAt: serverTimestamp() // Horodatage serveur
      });

      return { success: true, user: userCredential.user };
    } catch (error) {
      return { success: false, error: error.code };
    }
  },

  // Déconnexion de la session courante
  logout: async () => {
    try {
      await signOut(auth);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.code };
    }
  },

  // Envoi d'un email de réinitialisation de mot de passe
  resetPassword: async (email) => {
    try {
      await sendPasswordResetEmail(auth, email);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.code };
    }
  },

  // Écouteur de changement d'état d'authentification (connecté/déconnecté)
  // Utile pour maintenir la session active ou rediriger l'utilisateur
  onAuthStateChange: (callback) => {
    return onAuthStateChanged(auth, callback);
  },

  // Récupère l'objet utilisateur actuellement connecté (synchrone)
  getCurrentUser: () => {
    return auth.currentUser;
  }
};

// =============================================================================
// SERVICE DES TÂCHES (TasksService)
// =============================================================================
// Gère les opérations CRUD sur la collection 'tasks' de Firestore
export const tasksService = {
  // Récupère toutes les tâches sans filtre
  getAllTasks: async () => {
    try {
      const tasksSnapshot = await getDocs(collection(db, 'tasks'));
      // Conversion des docs Firestore en tableau d'objets JS avec ID
      return { success: true, data: tasksSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Récupère les tâches filtrées par département
  getTasksByDepartment: async (department) => {
    try {
      // Création d'une requête composée: filtre par département + tri par date
      const q = query(
        collection(db, 'tasks'),
        where('department', '==', department),
        orderBy('createdAt', 'desc')
      );
      const tasksSnapshot = await getDocs(q);
      return { success: true, data: tasksSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Création d'une nouvelle tâche
  createTask: async (taskData) => {
    try {
      // Ajout automatique d'un document avec ID généré
      const docRef = await addDoc(collection(db, 'tasks'), {
        ...taskData,
        createdAt: serverTimestamp(),
        status: 'open' // Statut par défaut
      });
      return { success: true, id: docRef.id };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Mise à jour partielle d'une tâche (ex: changement de statut)
  updateTask: async (taskId, updates) => {
    try {
      await updateDoc(doc(db, 'tasks', taskId), {
        ...updates,
        updatedAt: serverTimestamp() // Toujours mettre à jour la date de modif
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Suppression définitive d'une tâche
  deleteTask: async (taskId) => {
    try {
      await deleteDoc(doc(db, 'tasks', taskId));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
};

// =============================================================================
// SERVICE DES RÉCOMPENSES (RewardsService)
// =============================================================================
// Gère la collection 'rewards' et les échanges de points
export const rewardsService = {
  // Récupère toutes les récompenses disponibles
  getAllRewards: async () => {
    try {
      const rewardsSnapshot = await getDocs(collection(db, 'rewards'));
      return { success: true, data: rewardsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Récupère les récompenses spécifiques à un département (si applicable)
  getRewardsByDepartment: async (department) => {
    try {
      const q = query(
        collection(db, 'rewards'),
        where('department', '==', department),
        orderBy('points', 'asc') // Tri par coût en points croissant
      );
      const rewardsSnapshot = await getDocs(q);
      return { success: true, data: rewardsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Création d'une nouvelle récompense (Admin)
  createReward: async (rewardData) => {
    try {
      const docRef = await addDoc(collection(db, 'rewards'), {
        ...rewardData,
        createdAt: serverTimestamp()
      });
      return { success: true, id: docRef.id };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Échange de points contre une récompense (Transaction)
  // Note: Idéalement devrait être une transaction atomique Firestore pour garantir la cohérence
  exchangeReward: async (userId, rewardId) => {
    try {
      // 1. Enregistrer l'échange dans l'historique
      await addDoc(collection(db, 'exchanges'), {
        userId,
        rewardId,
        exchangedAt: serverTimestamp(),
        status: 'completed'
      });

      // 2. Mettre à jour les points de l'utilisateur
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);
      if (userDoc.exists()) {
        const userData = userDoc.data();
        // Exemple simple: on incrémente 'pointsUsed'. Le solde réel serait (pointsGagnés - pointsUtilisés)
        await updateDoc(userRef, {
          pointsUsed: (userData.pointsUsed || 0) + rewardId.points
        });
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
};

// =============================================================================
// SERVICE DES UTILISATEURS (UsersService)
// =============================================================================
// Gestion des profils employés et admin
export const usersService = {
  // Récupère les données complètes d'un profil utilisateur via son UID
  getUserProfile: async (userId) => {
    try {
      const userDoc = await getDoc(doc(db, 'users', userId));
      if (userDoc.exists()) {
        return { success: true, data: userDoc.data() };
      } else {
        return { success: false, error: 'User not found' };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Met à jour les informations du profil
  updateProfile: async (userId, updates) => {
    try {
      await updateDoc(doc(db, 'users', userId), {
        ...updates,
        updatedAt: serverTimestamp()
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Récupère la liste de tous les utilisateurs (Pour le panneau d'administration)
  getAllUsers: async () => {
    try {
      const usersSnapshot = await getDocs(collection(db, 'users'));
      return { success: true, data: usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
};
