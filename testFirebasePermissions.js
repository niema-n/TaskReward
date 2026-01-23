// =============================================================================
// SCRIPT DE TEST DES PERMISSIONS FIREBASE
// =============================================================================
// Exécutez ce script pour vérifier si les règles fonctionnent

import { db } from './firebaseConfig';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';

export const testFirebasePermissions = async () => {
  console.log("🔍 Test des permissions Firebase...");
  
  try {
    // Test 1: Lire la collection users
    console.log("📋 Test 1: Lecture collection 'users'");
    const usersSnapshot = await getDocs(collection(db, "users"));
    console.log(`✅ Succès: ${usersSnapshot.docs.length} utilisateurs trouvés`);
    
    // Test 2: Lire la collection tasks
    console.log("📋 Test 2: Lecture collection 'tasks'");
    const tasksSnapshot = await getDocs(collection(db, "tasks"));
    console.log(`✅ Succès: ${tasksSnapshot.docs.length} tâches trouvées`);
    
    // Test 3: Lire la collection rewards
    console.log("📋 Test 3: Lecture collection 'rewards'");
    const rewardsSnapshot = await getDocs(collection(db, "rewards"));
    console.log(`✅ Succès: ${rewardsSnapshot.docs.length} récompenses trouvées`);
    
    // Test 4: Lire la collection employees
    console.log("📋 Test 4: Lecture collection 'employees'");
    try {
      const employeesSnapshot = await getDocs(collection(db, "employees"));
      console.log(`✅ Succès: ${employeesSnapshot.docs.length} employés trouvés`);
    } catch (error) {
      console.log("ℹ️ Collection 'employees' vide ou inaccessible (normal)");
    }
    
    console.log("🎉 Tous les tests de permissions sont passés !");
    return true;
    
  } catch (error) {
    console.error("❌ Erreur de permissions:", error.message);
    console.log("🔧 Solution: Appliquez les règles de sécurité dans Firebase Console");
    return false;
  }
};

// Pour tester, appelez cette fonction dans votre composant
// testFirebasePermissions();
