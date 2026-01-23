# Règles de sécurité Firestore

Ces règles de sécurité doivent être appliquées dans la console Firebase.

## Comment appliquer ces règles

1. Aller sur [Firebase Console](https://console.firebase.google.com/)
2. Sélectionner votre projet **taskreward-5ee12**
3. Aller dans **Firestore Database** > **Règles**
4. Copier-coller les règles ci-dessous
5. Cliquer sur **Publier**

## Règles de sécurité

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper function to check if user is admin
    function isAdmin() {
      return request.auth != null && 
             exists(/databases/$(database)/documents/users/$(request.auth.uid)) &&
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Users collection - users can read their own profile, admins can read all
    match /users/{userId} {
      allow read: if request.auth != null && (request.auth.uid == userId || isAdmin());
      allow create: if request.auth != null && request.auth.uid == userId;
      allow update: if request.auth != null && (request.auth.uid == userId || isAdmin());
      allow delete: if false; // Users cannot delete their own profile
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

## Explications

- **users** : Chaque utilisateur peut uniquement lire et modifier son propre profil
- **tasks** : 
  - Tous les utilisateurs authentifiés peuvent lire les tâches
  - Seuls les administrateurs peuvent créer des tâches
  - Les administrateurs peuvent modifier toutes les tâches
  - Les employés peuvent modifier uniquement les tâches qui leur sont assignées
  - Seuls les administrateurs peuvent supprimer des tâches
- **rewards, employees** : Tous les utilisateurs authentifiés peuvent lire, seuls les admins peuvent modifier
- **isAdmin()** : Fonction helper qui vérifie si l'utilisateur a le rôle "admin" dans Firestore

## Créer le premier admin

Après avoir appliqué ces règles, vous devrez créer manuellement le premier compte admin :

1. Créer un compte via l'application (inscription normale)
2. Dans Firebase Console > Firestore Database
3. Aller dans la collection `users`
4. Trouver le document de votre utilisateur
5. Modifier le champ `role` de `"employee"` à `"admin"`
6. Se déconnecter et se reconnecter pour que les changements prennent effet
