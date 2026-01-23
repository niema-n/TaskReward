# 🔐 SÉCURITÉ FIREBASE - GUIDE SIMPLE

Ce guide présente les mesures de sécurité essentielles pour votre projet Firebase TaskReward.

## 📋 MESURES DE SÉCURITÉ DE BASE

### ✅ À FAIRE IMMÉDIATEMENT
- [ ] Appliquer les règles de sécurité Firestore
- [ ] Ne jamais exposer les clés API dans le code
- [ ] Utiliser l'authentification par email/mot de passe
- [ ] Activer la validation des données

### 🔒 RÈGLES FIREBASE ACTUELLES

Les règles suivantes sont déjà configurées dans votre projet :

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    function isAdmin() {
      return request.auth != null && 
             exists(/databases/$(database)/documents/users/$(request.auth.uid)) &&
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Users collection
    match /users/{userId} {
      allow read: if request.auth != null && request.auth.uid == userId;
      allow create, update: if request.auth != null && request.auth.uid == userId;
      allow delete: if false;
    }
    
    // Tasks collection
    match /tasks/{taskId} {
      allow read: if request.auth != null;
      allow create: if isAdmin();
      allow update: if isAdmin() || (request.auth != null && 
        resource.data.assignedTo == request.auth.uid);
      allow delete: if isAdmin();
    }
    
    // Rewards collection
    match /rewards/{rewardId} {
      allow read: if request.auth != null;
      allow create, update, delete: if isAdmin();
    }
    
    // Employees collection
    match /employees/{employeeId} {
      allow read: if request.auth != null;
      allow create, update, delete: if isAdmin();
    }
  }
}
```

## 🚀 ÉTAPES POUR APPLIQUER LA SÉCURITÉ

### 1. Appliquer les règles dans Firebase Console
1. Allez sur [Firebase Console](https://console.firebase.google.com/)
2. Sélectionnez votre projet **taskreward-5ee12**
3. Allez dans **Firestore Database** → **Règles**
4. Copiez-collez les règles ci-dessus
5. Cliquez sur **Publier**

### 2. Sécuriser les clés API
Créez un fichier `.env.local` (à ne jamais partager) :
```bash
FIREBASE_API_KEY=votre_clé_api_secrète
FIREBASE_PROJECT_ID=taskreward-5ee12
# ... autres clés
```

### 3. Ajouter .env.local à .gitignore
```gitignore
# Variables d'environnement
.env.local
.env
```

## 📱 SÉCURITÉ MOBILE DE BASE

### Validation des données
```javascript
// Exemple de validation dans vos formulaires
const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

const validatePassword = (password) => {
  return password.length >= 8; // Minimum 8 caractères
};
```

### Protection des données sensibles
```javascript
// Ne jamais stocker de mots de passe en clair
// Utiliser AsyncStorage pour les données non sensibles
import AsyncStorage from '@react-native-async-storage/async-storage';

// Stockage sécurisé du token
const storeToken = async (token) => {
  await AsyncStorage.setItem('auth_token', token);
};
```

## ⚠️ BONNES PRATIQUES

### ✅ À FAIRE
- Valider toutes les entrées utilisateur
- Utiliser HTTPS pour toutes les communications
- Limiter les tentatives de connexion
- Logger les activités importantes
- Garder les dépendances à jour

### ❌ À ÉVITER
- Exposer les clés API dans le code
- Stocker des mots de passe en clair
- Ignorer les erreurs de sécurité
- Utiliser des données directement dans les requêtes
- Désactiver la validation côté client

## 🆘 EN CAS DE PROBLÈME

Si vous rencontrez des erreurs de permissions :
1. Vérifiez que les règles sont bien publiées
2. Assurez-vous que l'utilisateur est connecté
3. Vérifiez le rôle de l'utilisateur dans Firestore

---

**Note** : Ce guide est volontairement simple. Pour des besoins de sécurité avancés, contactez un expert en sécurité.
