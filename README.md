# TaskReward - Plateforme de Performance d'Entreprise

Application React Native/Expo permettant aux employés de compléter des tâches et de gagner des récompenses.

## 📱 Fonctionnalités

### 🏠 Écrans principaux
- **HomeScreen** - Tableau de bord avec statistiques et aperçu des performances
- **TasksScreen** - Liste des tâches disponibles par département
- **RewardsScreen** - Catalogue des récompenses échangeables contre des points
- **AdminScreen** - Panneau d'administration pour gérer tâches et récompenses
- **SignInScreen** - Inscription des nouveaux employés
- **LoginScreen** - Connexion des employés existants
- **ProfileScreen** - Profil utilisateur avec réalisations et statistiques

### 🔐 Authentification
- Firebase Authentication avec email/mot de passe
- Rôles : employee, admin
- Départements : IT, HR, Sales, Ops
- Persistance avec AsyncStorage

### 💾 Base de données
- Firestore Database pour stocker :
  - Profils utilisateurs
  - Tâches par département
  - Récompenses disponibles
  - Historique des accomplissements

### 🎨 Interface utilisateur
- Thème sombre moderne
- Design avec gradients et animations
- Icônes Ionicons
- Logo personnalisé TaskReward
- Navigation par onglets (Tab Navigator)

## 🛠 Architecture technique

### Structure des dossiers
```
TaskReward/
├── components/          # Composants réutilisables
│   ├── Logo.js        # Logo SVG personnalisé
│   └── LazyScreen.js  # Wrapper pour lazy loading
├── contexts/           # Contextes React
│   └── RoleContext.js  # Gestion des rôles utilisateurs
├── screens/            # Écrans de l'application
│   ├── HomeScreen.js
│   ├── TasksScreen.js
│   ├── RewardsScreen.js
│   ├── AdminScreen.js
│   ├── SignInScreen.js
│   ├── LoginScreen.js
│   └── ProfileScreen.js
├── services/           # Services centralisés
│   └── firebaseService.js
├── types/              # Types TypeScript
│   └── index.ts
├── __tests__/          # Tests unitaires
│   ├── Logo.test.js
│   └── authService.test.js
├── assets/             # Ressources statiques
│   ├── logo.svg
│   ├── logo-icon.svg
│   └── icon.png
├── App.js              # Point d'entrée principal
├── DataContext.js       # Contexte de données
├── firebaseConfig.js    # Configuration Firebase
├── theme.js            # Thème de l'application
├── jest.config.js      # Configuration Jest
├── jest.setup.js       # Setup des tests
├── tsconfig.json       # Configuration TypeScript
├── metro.config.js     # Configuration Metro
└── package.json         # Dépendances du projet
```

### Technologies utilisées
- **React Native** (v0.81.5) - Framework mobile
- **Expo** (v54.0.30) - Plateforme de développement
- **React Navigation** (v7.1.26) - Navigation entre écrans
- **Firebase** (v12.7.0) - Authentification et base de données
- **React Native SVG** (v15.15.1) - Support des SVG
- **Expo Linear Gradient** - Effets visuels
- **Jest** (v29.7.0) - Tests unitaires
- **TypeScript** - Typage statique

### État de l'application
- **useState** pour l'état local
- **Context API** pour l'état global (RoleContext, DataContext)
- **useContext** pour accéder aux contextes
- **Lazy Loading** pour optimiser les performances

## 🚀 Démarrage

### Prérequis
- Node.js (v16+)
- Expo CLI
- Compte Firebase configuré

### Installation
```bash
npm install
```

### Lancement
```bash
npm start
# ou
npx expo start
```

### Options de lancement
```bash
# Pour mobile avec Expo Go
npm start

# Pour Android (émulateur)
npm run android

# Pour iOS (nécessite Xcode)
npm run ios

# Pour web
npm run web
```

### Tests
```bash
# Lancer tous les tests
npm run test

# Tests en mode watch
npm run test:watch

# Tests avec couverture
npm run test:coverage
```

### Plates-formes supportées
- iOS (via Expo Go ou Xcode)
- Android (via Expo Go ou émulateur)
- Web (navigateur)

## 🔧 Configuration Firebase

1. Créer un projet Firebase
2. Activer Authentication (Email/Password)
3. Configurer Firestore Database
4. Copier les clés dans `firebaseConfig.js`
5. Définir les règles de sécurité dans `FIREBASE_RULES.md`

## 📊 Fonctionnalités métier

### Système de tâches
- Création de tâches par département
- Attribution de points par tâche
- Suivi de progression
- Validation des accomplissements
- Calcul automatique des points utilisateurs

### Système de récompenses
- Catalogue de récompenses
- Coût en points
- Échange automatique
- Historique des transactions
- Affichage des points manquants

### Rôles et permissions
- **Employee** : Voir et compléter les tâches de son département
- **Admin** : Gérer toutes les tâches et récompenses
- **Guest** : Accès limité aux écrans d'authentification

## 🎯 Roadmap

### Version actuelle (v1.0.0)
- ✅ Authentification complète
- ✅ Gestion des tâches
- ✅ Système de récompenses
- ✅ Interface responsive
- ✅ Navigation fluide
- ✅ Lazy loading implémenté
- ✅ Tests unitaires configurés
- ✅ Types TypeScript définis
- ✅ Points et récompenses synchronisés
- ✅ Interface admin complète

### Prochaines versions
- 🔄 Migration complète vers TypeScript
- 🔄 Notifications push
- 🔄 Système de badges
- 🔄 Tableaux de bord avancés
- 🔄 Export des données
- 🔄 Mode hors ligne

## 🧪 Tests

### Couverture de code
- **Objectif** : 70% minimum
- **Composants** : Logo, LazyScreen
- **Services** : authService
- **Ajouts** : Tests d'intégration et E2E

### Commandes de test
```bash
npm run test              # Lancer tous les tests
npm run test:watch        # Mode surveillance
npm run test:coverage    # Avec rapport de couverture
```

## 📝 Notes de développement

### Bonnes pratiques appliquées
- Composants modulaires et réutilisables
- Séparation des concerns (UI, logique, données)
- Gestion d'erreurs robuste
- Animations fluides
- Accessibilité (accessibility labels)
- Lazy loading pour les performances
- Tests unitaires pour la fiabilité
- Types TypeScript pour la robustesse

### Performance
- Optimisation des re-rendus
- Lazy loading des écrans
- Cache des données utilisateur
- Gestion mémoire efficace
- Code splitting automatique
- Configuration Metro optimisée

### Sécurité
- Validation des entrées utilisateur
- Règles Firestore sécurisées
- Tokens Firebase correctement configurés
- Pas de données sensibles en clair

## 🔍 Migration TypeScript

Le projet est préparé pour TypeScript avec :
- **Types définis** dans `types/index.ts`
- **Configuration** dans `tsconfig.json`
- **Chemins d'import** configurés
- **Compatibilité** avec le code JavaScript existant

Pour migrer progressivement :
1. Renommer les fichiers `.js` en `.ts`
2. Ajouter les types aux fonctions
3. Utiliser les interfaces pour les objets
4. Activer le mode strict dans TypeScript

## 🐛 Dépannage

### Problèmes courants
- **Missing permissions** : Utiliser les règles dans `FIREBASE_RULES.md`
- **Application lente** : Vérifier la configuration `metro.config.js`
- **Bouton non visible** : Augmenter la hauteur du modal (`minHeight: 400`)
- **Points non synchronisés** : Vérifier la fonction `completeTask`

### Solutions rapides
```bash
# Nettoyer le cache
npx expo start -c

# Réinstaller les dépendances
npm install

# Vérifier les versions
npx expo doctor
```

---

**Développé avec ❤️ pour ACME CORP**
