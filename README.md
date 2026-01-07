#  Bibliothèque Numérique - Projet MERN

Application web complète de gestion de bibliothèque construite avec la stack MERN (MongoDB, Express, React, Node.js) avec intégration IA.

**Auteur :** Malak Amara  
**Établissement :** École Polytechnique de Sousse  
**Filière :** Data Science - Groupe 1  
**Année :** 2025-2026

---

##  Fonctionnalités

### Backend
-  Authentification JWT sécurisée (Register, Login, Logout)
- CRUD complet pour les livres
- Gestion des catégories
- Système d'emprunts et retours
- Système d'avis et notes (1-5 étoiles)
- Intégration IA (Hugging Face) :
  - Prédiction de catégorie
  - Génération de résumés
  - Suggestions de livres similaires

### Frontend
- Interface moderne avec Tailwind CSS
- Single Page Application (SPA)
- Routes protégées
- Responsive design
- Notifications avec SweetAlert2

---

## Modèles de Données (6 entités)

| Entité | Description |
|--------|-------------|
| **User** | Utilisateurs (email, password hashé) |
| **Profile** | Informations personnelles |
| **Book** | Livres du catalogue |
| **Category** | Catégories de livres |
| **Loan** | Emprunts |
| **Review** | Avis et notes |

### Relations
- **User ↔ Profile** : 1-to-1
- **User → Loans** : 1-to-Many
- **User → Reviews** : 1-to-Many
- **Book ↔ Category** : Many-to-Many

---

## Installation

### Prérequis
- Node.js (v18+)
- MongoDB (local ou Atlas)
- NPM

### Backend

```bash
cd backend
npm install
```

Créer un fichier `.env` :

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/library_db
JWT_SECRET=votre_cle_secrete
HUGGINGFACE_API_KEY=votre_cle_huggingface
```

Lancer le serveur :

```bash
npm run dev
```

Le serveur sera sur `http://localhost:5000`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

L'application sera sur `http://localhost:5173`

---

##  API Endpoints

### Authentification (`/api/auth`)
| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/api/auth/register` | Inscription |
| POST | `/api/auth/login` | Connexion |
| POST | `/api/auth/logout` | Déconnexion |
| GET | `/api/auth/me` | Profil connecté |

### Livres (`/api/book`)
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/book` | Liste des livres |
| GET | `/api/book/:id` | Détails d'un livre |
| POST | `/api/book` | Créer un livre |
| PATCH | `/api/book/:id` | Modifier un livre |
| DELETE | `/api/book/:id` | Supprimer un livre |

### Catégories (`/api/categories`)
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/categories` | Liste des catégories |
| POST | `/api/categories` | Créer une catégorie |

### Emprunts (`/api/loans`)
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/loans` | Mes emprunts |
| POST | `/api/loans` | Emprunter un livre |
| PUT | `/api/loans/:id/return` | Retourner un livre |

### Avis (`/api/book/:id/reviews`)
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/book/:id/reviews` | Avis d'un livre |
| POST | `/api/book/:id/reviews` | Ajouter un avis |

### IA (`/api/ai`)
| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/api/ai/predict-category` | Prédire la catégorie |
| POST | `/api/ai/generate-summary` | Générer un résumé |
| POST | `/api/ai/similar-books` | Livres similaires |

---

## URLs Frontend

| Page | URL |
|------|-----|
| Accueil | http://localhost:5173/ |
| Liste des livres | http://localhost:5173/accueil |
| Connexion | http://localhost:5173/login |
| Inscription | http://localhost:5173/register |
| Profil | http://localhost:5173/profile |
| Ajouter livre | http://localhost:5173/addbook |
| Détails livre | http://localhost:5173/book/:id |

---

##  Sécurité

- **JWT** : Authentification par token
- **bcrypt** : Hashage des mots de passe (10 rounds)
- **express-validator** : Validation des entrées
- **CORS** : Protection des origines
- **.env** : Variables d'environnement sécurisées

---

##  Fonctionnalités IA

**Modèles utilisés :** GPT-2, DistilGPT-2, FLAN-T5-Base (Hugging Face)

| Fonctionnalité | Description |
|----------------|-------------|
| **Prédiction de catégorie** | Analyse la description et suggère une catégorie |
| **Génération de résumé** | Crée un résumé intelligent du livre |
| **Livres similaires** | Recommande 5 livres du même genre |

---

##  Technologies

### Backend
- Node.js / Express.js
- MongoDB / Mongoose
- JWT / bcryptjs
- express-validator

### Frontend
- React / Vite
- React Router DOM
- Axios
- Tailwind CSS
- SweetAlert2




