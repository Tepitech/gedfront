# 📋 SPÉCIFICATION TECHNIQUE - GESTION ÉLECTRONIQUE DE DOCUMENTS (GED)

## Version: 1.0
## Date: 2024

---

# 1️⃣ ANALYSE FONCTIONNELLE

## 1.1 Acteurs du Système

| Acteur | Description | Permissions |
|--------|-------------|-------------|
| **Administrateur** | Gestionnaire complet du système | Toutes les permissions |
| **Gestionnaire** | Gestion des documents et utilisateurs | Création, modification, validation |
| **Utilisateur** | Employé standard | Upload, consultation, recherche |
| **Invité** | Consultation externe en lecture seule | Lecture seule |

## 1.2 Cas d'Utilisation

### Gestion des Utilisateurs
- 📝 Inscription / Authentification
- 👤 Profil utilisateur
- 🔐 Gestion des mots de passe
- 👥 Liste des utilisateurs
- ✏️ Modification utilisateur
- 🗑️ Suppression utilisateur

### Gestion des Documents
- 📤 Upload de documents (PDF, Word, Excel, Images)
- 📥 Téléchargement de documents
- 👁️ Prévisualisation
- ✏️ Modification des métadonnées
- 🗑️ Suppression (corbeille)
- ♻️ Restauration depuis la corbeille
- 🗄️ Archivage

### Catégories & Classement
- 📁 Création de catégories
- 📂 Sous-catégories (arborescence)
- 🏷️ Tags/Mots-clés
- 📋 Classement par type, date, auteur

### Recherche
- 🔍 Recherche plein texte
- 🔎 Filtres avancés (type, date, catégorie, taille)
- 📊 Recherche par métadonnées

### Versioning & Historique
- 📚 Versioning des documents
- ⏳ Journal des actions
- ↩️ Restauration de versions
- 👣 Traçabilité complète

### Workflow de Validation
- ✅ Soumission pour validation
- 👀 Revue par les pairs
- ✓ Approbation/Rejet
- 🔄 Cycles de validation

### Sécurité
- 🔐 Authentification JWT
- 🛡️ Permissions RBAC
- 📝 Journal d'audit
- 🔒 Chiffrement des données sensibles

---

# 2️⃣ ARCHITECTURE TECHNIQUE

## 2.1 Architecture MVC avec Express.js

```
backend/
├── src/
│   ├── config/           # Configuration
│   │   ├── database.ts  # Connexion MySQL
│   │   └── env.ts       # Variables d'environnement
│   │
│   ├── controllers/     # Logique métier
│   │   ├── authController.ts
│   │   ├── userController.ts
│   │   ├── documentController.ts
│   │   ├── categoryController.ts
│   │   ├── searchController.ts
│   │   └── auditController.ts
│   │
│   ├── models/          # Modèles de données
│   │   ├── User.ts
│   │   ├── Document.ts
│   │   ├── Category.ts
│   │   ├── Role.ts
│   │   ├── Permission.ts
│   │   ├── DocumentVersion.ts
│   │   ├── AuditLog.ts
│   │   └── Tag.ts
│   │
│   ├── routes/          # Routes API
│   │   ├── authRoutes.ts
│   │   ├── userRoutes.ts
│   │   ├── documentRoutes.ts
│   │   ├── categoryRoutes.ts
│   │   └── searchRoutes.ts
│   │
│   ├── middleware/      # Middleware
│   │   ├── auth.ts      # Vérification JWT
│   │   ├── rbac.ts      # Contrôle d'accès
│   │   ├── upload.ts    # Multer configuration
│   │   ├── validation.ts
│   │   └── logger.ts
│   │
│   ├── services/        # Services
│   │   ├── authService.ts
│   │   ├── documentService.ts
│   │   ├── searchService.ts
│   │   ├── ocrService.ts
│   │   └── notificationService.ts
│   │
│   ├── utils/           # Utilitaires
│   │   ├── helpers.ts
│   │   ├── password.ts
│   │   └── fileUtils.ts
│   │
│   └── app.ts           # Application Express
│
├── uploads/             # Fichiers uploadés
│   ├── documents/
│   ├── previews/
│   └── temp/
│
├── tests/               # Tests
├── package.json
└── tsconfig.json
```

## 2.2 Structure Angular Frontend

```
src/app/
├── core/                    # Singleton services, guards
│   ├── guards/
│   │   ├── auth.guard.ts
│   │   └── role.guard.ts
│   ├── interceptors/
│   │   ├── auth.interceptor.ts
│   │   └── error.interceptor.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── user.service.ts
│   │   ├── document.service.ts
│   │   ├── category.service.ts
│   │   └── api.service.ts
│   └── models/
│       ├── user.model.ts
│       ├── document.model.ts
│       └── category.model.ts
│
├── features/                # Modules fonctionnels
│   ├── auth/
│   │   ├── login/
│   │   └── register/
│   ├── dashboard/
│   ├── documents/
│   │   ├── list/
│   │   ├── upload/
│   │   ├── detail/
│   │   └── preview/
│   ├── categories/
│   ├── users/
│   ├── search/
│   └── admin/
│
├── shared/                  # Composants partagés
│   ├── components/
│   │   ├── sidebar/
│   │   ├── header/
│   │   ├── modal/
│   │   ├── table/
│   │   └── upload-dropzone/
│   ├── pipes/
│   └── directives/
│
├── layouts/
│   ├── main-layout/
│   └── auth-layout/
│
└── app.routes.ts
```

## 2.3 Middleware de Sécurité

### Authentication JWT
```
typescript
// Payload JWT
interface JwtPayload {
  userId: number;
  email: string;
  role: string;
  permissions: string[];
  iat: number;
  exp: number;
}
```

### RBAC - Matrice des Permissions

| Permission | Admin | Gestionnaire | Utilisateur | Invité |
|------------|-------|--------------|-------------|--------|
| `users:read` | ✓ | ✓ | ✗ | ✗ |
| `users:create` | ✓ | ✗ | ✗ | ✗ |
| `users:update` | ✓ | ✗ | ✗ | ✗ |
| `users:delete` | ✓ | ✗ | ✗ | ✗ |
| `documents:read` | ✓ | ✓ | ✓ | ✓ |
| `documents:create` | ✓ | ✓ | ✓ | ✗ |
| `documents:update` | ✓ | ✓ | ✓ | ✗ |
| `documents:delete` | ✓ | ✓ | ✗ | ✗ |
| `documents:approve` | ✓ | ✓ | ✗ | ✗ |
| `categories:manage` | ✓ | ✓ | ✗ | ✗ |
| `audit:read` | ✓ | ✓ | ✗ | ✗ |
| `settings:manage` | ✓ | ✗ | ✗ | ✗ |

---

# 3️⃣ BASE DE DONNÉES

## 3.1 Diagramme MCD (Modèle Conceptuel de Données)

```
┌─────────────────┐       ┌─────────────────┐
│      ROLE      │       │   PERMISSION    │
├─────────────────┤       ├─────────────────┤
│ id (PK)         │───┐   │ id (PK)         ├──┐
│ name            │   │   │ name            │  │
│ description     │   │   │ description     │  │
│ created_at      │   └──<│ created_at      │  │
│ updated_at      │       └─────────────────┘  │
└─────────────────┘              ▲            │
        ▲                         │            │
        │                         │            │
        │                    ┌────┴────┐       │
        │                    │   ROLE  │       │
        │                    │_PERM_   │       │
        │                    │ role_id │       │
┌───────┴───────┐            │ perm_id │       │
│    USER       │            └─────────┘       │
├───────────────┤                 │            │
│ id (PK)        │<────────────────┘           │
│ email (UQ)     │                             │
│ password_hash  │                             │
│ first_name     │       ┌─────────────────┐   │
│ last_name      │       │    CATEGORY     │   │
│ avatar         │       ├─────────────────┤   │
│ role_id (FK)   │──┐    │ id (PK)         │   │
│ is_active      │  │    │ name            │   │
│ last_login     │  │    │ parent_id (FK)  │───┤
│ created_at     │  │    │ description     │   │
│ updated_at     │  │    │ path            │   │
└─────────────────┘  │    │ created_by     │   │
                     │    │ created_at     │   │
                     │    │ updated_at     │   │
                     │    └─────────────────┘   │
                     │            │            │
                     │            │            │
                     │    ┌───────┴────────┐   │
                     │    │    DOCUMENT    │   │
                     │    ├────────────────┤   │
                     │    │ id (PK)        │   │
                     │    │ title          │   │
                     │    │ filename       │   │
          ┌──────────┴───>│ original_name  │   │
          │               │ mime_type      │   │
          │               │ size           │   │
          │               │ path           │   │
          │               │ category_id    │───┘
          │               │ uploaded_by    │
          │               │ status         │
          │               │ is_archived    │
          │               │ is_deleted     │
          │               │ created_at     │
          │               │ updated_at     │
          │               └────────────────┘
          │                     │
          │                     │
┌─────────┴──────────┐   ┌──────┴──────────┐
│  AUDIT_LOG        │   │ DOCUMENT_VERSION│
├───────────────────┤   ├─────────────────┤
│ id (PK)            │   │ id (PK)         │
│ user_id (FK)       │   │ document_id (FK)│
│ action             │   │ version_number  │
│ entity_type        │   │ filename        │
│ entity_id          │   │ size            │
│ old_values         │   │ uploaded_by     │
│ new_values         │   │ created_at      │
│ ip_address         │   └─────────────────┘
│ user_agent         │
│ created_at         │
└────────────────────┘
                          ┌──────────────┐
                          │     TAG      │
                          ├──────────────┤
                          │ id (PK)      │
                          │ name         │
                          │ color        │
                          │ created_at   │
                          └──────┬───────┘
                                 │
                          ┌──────┴──────┐
                          │ DOCUMENT_TAG│
                          ├─────────────┤
                          │ document_id │
                          │ tag_id      │
                          └─────────────┘
```

## 3.2 Schéma SQL Complet

```
sql
-- =====================================================
-- GESTION ÉLECTRONIQUE DE DOCUMENTS (GED) - SCHÉMA SQL
-- =====================================================

-- -----------------------------------------------------
-- TABLE: ROLES
-- -----------------------------------------------------
CREATE TABLE roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- TABLE: PERMISSIONS
-- -----------------------------------------------------
CREATE TABLE permissions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- TABLE: ROLE_PERMISSIONS (Many-to-Many)
-- -----------------------------------------------------
CREATE TABLE role_permissions (
    role_id INT NOT NULL,
    permission_id INT NOT NULL,
    PRIMARY KEY (role_id, permission_id),
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- TABLE: USERS
-- -----------------------------------------------------
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    avatar VARCHAR(500),
    role_id INT NOT NULL DEFAULT 3,
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP NULL,
    email_verified BOOLEAN DEFAULT FALSE,
    verification_token VARCHAR(255),
    reset_password_token VARCHAR(255),
    reset_password_expires TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id),
    INDEX idx_email (email),
    INDEX idx_role (role_id),
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- TABLE: CATEGORIES
-- -----------------------------------------------------
CREATE TABLE categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(150) NOT NULL,
    parent_id INT NULL,
    description TEXT,
    path VARCHAR(1000) DEFAULT '/',
    icon VARCHAR(50),
    color VARCHAR(7),
    sort_order INT DEFAULT 0,
    created_by INT NOT NULL,
    is_system BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id),
    INDEX idx_parent (parent_id),
    INDEX idx_path (path),
    INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- TABLE: DOCUMENTS
-- -----------------------------------------------------
CREATE TABLE documents (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    filename VARCHAR(500) NOT NULL,
    original_name VARCHAR(500) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    extension VARCHAR(20) NOT NULL,
    size BIGINT NOT NULL,
    path VARCHAR(1000) NOT NULL,
    checksum VARCHAR(64),
    category_id INT,
    uploaded_by INT NOT NULL,
    status ENUM('draft', 'pending', 'approved', 'rejected', 'archived') DEFAULT 'draft',
    is_archived BOOLEAN DEFAULT FALSE,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at TIMESTAMP NULL,
    archived_at TIMESTAMP NULL,
    ocr_text TEXT,
    metadata JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    FOREIGN KEY (uploaded_by) REFERENCES users(id),
    INDEX idx_category (category_id),
    INDEX idx_uploaded_by (uploaded_by),
    INDEX idx_status (status),
    INDEX idx_archived (is_archived),
    INDEX idx_deleted (is_deleted),
    INDEX idx_created (created_at),
    FULLTEXT INDEX idx_ocr (ocr_text),
    FULLTEXT INDEX idx_title (title)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- TABLE: DOCUMENT_VERSIONS
-- -----------------------------------------------------
CREATE TABLE document_versions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    document_id INT NOT NULL,
    version_number INT NOT NULL,
    filename VARCHAR(500) NOT NULL,
    original_name VARCHAR(500) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    size BIGINT NOT NULL,
    path VARCHAR(1000) NOT NULL,
    change_description VARCHAR(500),
    uploaded_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE,
    FOREIGN KEY (uploaded_by) REFERENCES users(id),
    INDEX idx_document (document_id),
    INDEX idx_version (version_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- TABLE: TAGS
-- -----------------------------------------------------
CREATE TABLE tags (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL UNIQUE,
    color VARCHAR(7) DEFAULT '#6c757d',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- TABLE: DOCUMENT_TAGS (Many-to-Many)
-- -----------------------------------------------------
CREATE TABLE document_tags (
    document_id INT NOT NULL,
    tag_id INT NOT NULL,
    PRIMARY KEY (document_id, tag_id),
    FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- TABLE: DOCUMENT_METADATA
-- -----------------------------------------------------
CREATE TABLE document_metadata (
    id INT PRIMARY KEY AUTO_INCREMENT,
    document_id INT NOT NULL,
    key_name VARCHAR(100) NOT NULL,
    key_value TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE,
    UNIQUE KEY uk_document_key (document_id, key_name),
    INDEX idx_document (document_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- TABLE: AUDIT_LOGS
-- -----------------------------------------------------
CREATE TABLE audit_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    action VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id INT,
    old_values JSON,
    new_values JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    description VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user (user_id),
    INDEX idx_action (action),
    INDEX idx_entity (entity_type, entity_id),
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- TABLE: WORKFLOW_INSTANCES
-- -----------------------------------------------------
CREATE TABLE workflow_instances (
    id INT PRIMARY KEY AUTO_INCREMENT,
    document_id INT NOT NULL,
    workflow_type ENUM('approval', 'review', 'signature') DEFAULT 'approval',
    status ENUM('pending', 'in_progress', 'approved', 'rejected', 'cancelled') DEFAULT 'pending',
    initiated_by INT NOT NULL,
    current_approver_id INT,
    approved_by INT,
    approved_at TIMESTAMP NULL,
    rejection_reason VARCHAR(500),
    comments TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE,
    FOREIGN KEY (initiated_by) REFERENCES users(id),
    FOREIGN KEY (current_approver_id) REFERENCES users(id),
    FOREIGN KEY (approved_by) REFERENCES users(id),
    INDEX idx_document (document_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- TABLE: WORKFLOW_HISTORY
-- -----------------------------------------------------
CREATE TABLE workflow_history (
    id INT PRIMARY KEY AUTO_INCREMENT,
    workflow_instance_id INT NOT NULL,
    user_id INT NOT NULL,
    action VARCHAR(50) NOT NULL,
    comments TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (workflow_instance_id) REFERENCES workflow_instances(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_workflow (workflow_instance_id),
    INDEX idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- DONNÉES INITIALES (SEED)
-- =====================================================

-- Rôles
INSERT INTO roles (name, description) VALUES 
('admin', 'Administrateur système - Accès complet'),
('manager', 'Gestionnaire - Gestion des documents et utilisateurs'),
('user', 'Utilisateur standard - Upload et consultation'),
('guest', 'Invité - Lecture seule');

-- Permissions
INSERT INTO permissions (name, description) VALUES 
-- Utilisateurs
('users:read', 'Voir la liste des utilisateurs'),
('users:create', 'Créer des utilisateurs'),
('users:update', 'Modifier des utilisateurs'),
('users:delete', 'Supprimer des utilisateurs'),
-- Documents
('documents:read', 'Lire les documents'),
('documents:create', 'Créer des documents'),
('documents:update', 'Modifier les documents'),
('documents:delete', 'Supprimer les documents'),
('documents:approve', 'Approuver les documents'),
('documents:download', 'Télécharger les documents'),
('documents:preview', 'Prévisualiser les documents'),
-- Catégories
('categories:read', 'Voir les catégories'),
('categories:create', 'Créer des catégories'),
('categories:update', 'Modifier les catégories'),
('categories:delete', 'Supprimer des catégories'),
-- Audit
('audit:read', 'Voir les journaux d\'audit'),
-- Paramètres
('settings:manage', 'Gérer les paramètres système');

-- Attribution des permissions aux rôles
INSERT INTO role_permissions (role_id, permission_id)
SELECT 1, id FROM permissions WHERE name != 'documents:approve' -- Admin tout sauf approbation
UNION ALL
SELECT 2, id FROM permissions WHERE name IN (
    'users:read', 'documents:read', 'documents:create', 'documents:update', 
    'documents:delete', 'documents:approve', 'documents:download', 'documents:preview',
    'categories:read', 'categories:create', 'categories:update', 'categories:delete',
    'audit:read'
) -- Manager
UNION ALL
SELECT 3, id FROM permissions WHERE name IN (
    'documents:read', 'documents:create', 'documents:update', 'documents:download', 'documents:preview',
    'categories:read'
) -- Utilisateur
UNION ALL
SELECT 4, id FROM permissions WHERE name IN (
    'documents:read', 'documents:preview'
); -- Invité

-- Catégorie racine par défaut
INSERT INTO categories (name, parent_id, description, path, created_by) VALUES
('Documents', NULL, 'Catégorie racine', '/', 1),
('Factures', 1, 'Documents comptables', '/1/', 1),
('Contrats', 1, 'Documents juridiques', '/1/', 1),
('Rapports', 1, 'Documents de travail', '/1/', 1);

-- Tags par défaut
INSERT INTO tags (name, color) VALUES 
('Important', '#dc3545'),
('Urgente', '#fd7e14'),
('Confidentiel', '#6f42c1'),
('Archivé', '#6c757d'),
('En cours', '#0dcaf0'),
('Terminé', '#198754');
```

---

# 4️⃣ API REST COMPLÈTE

## 4.1 Conventions d'API

| Élément | Convention |
|---------|------------|
| Base URL | `/api/v1` |
| Authentification | Bearer Token (JWT) |
| Format | JSON |
| Date Format | ISO 8601 |
| Pagination | `?page=1&limit=20` |

## 4.2 Codes HTTP

| Code | Signification |
|------|---------------|
| `200` | OK - Succès |
| `201` | Created - Ressource créée |
| `204` | No Content - Succès sans contenu |
| `400` | Bad Request - Erreur de validation |
| `401` | Unauthorized - Non authentifié |
| `403` | Forbidden - Accès interdit |
| `404` | Not Found - Ressource non trouvée |
| `409` | Conflict - Conflit de données |
| `422` | Unprocessable Entity - Erreur métier |
| `500` | Internal Server Error - Erreur serveur |

## 4.3 Routes API

### 🔐 AUTHENTIFICATION

| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/auth/register` | Inscription utilisateur |
| POST | `/auth/login` | Connexion |
| POST | `/auth/logout` | Déconnexion |
| POST | `/auth/refresh` | Rafraîchir token |
| POST | `/auth/forgot-password` | Mot de passe oublié |
| POST | `/auth/reset-password` | Réinitialiser mot de passe |
| GET | `/auth/me` | Profil actuel |

### 👥 UTILISATEURS

| Méthode | Route | Description | Permissions |
|---------|-------|-------------|-------------|
| GET | `/users` | Liste utilisateurs | `users:read` |
| GET | `/users/:id` | Détail utilisateur | `users:read` |
| POST | `/users` | Créer utilisateur | `users:create` |
| PUT | `/users/:id` | Modifier utilisateur | `users:update` |
| DELETE | `/users/:id` | Supprimer utilisateur | `users:delete` |

### 📁 CATÉGORIES

| Méthode | Route | Description | Permissions |
|---------|-------|-------------|-------------|
| GET | `/categories` | Liste catégories | `categories:read` |
| GET | `/categories/:id` | Détail catégorie | `categories:read` |
| GET | `/categories/:id/documents` | Documents par catégorie | `categories:read` |
| POST | `/categories` | Créer catégorie | `categories:create` |
| PUT | `/categories/:id` | Modifier catégorie | `categories:update` |
| DELETE | `/categories/:id` | Supprimer catégorie | `categories:delete` |

### 📄 DOCUMENTS

| Méthode | Route | Description | Permissions |
|---------|-------|-------------|-------------|
| GET | `/documents` | Liste documents | `documents:read` |
| GET | `/documents/:id` | Détail document | `documents:read` |
| POST | `/documents` | Upload document | `documents:create` |
| PUT | `/documents/:id` | Modifier metadata | `documents:update` |
| DELETE | `/documents/:id` | Supprimer (corbeille) | `documents:delete` |
| DELETE | `/documents/:id/permanent` | Suppression permanente | `documents:delete` |
| POST | `/documents/:id/restore` | Restaurer | `documents:update` |
| POST | `/documents/:id/archive` | Archiver | `documents:update` |
| POST | `/documents/:id/approve` | Approuver | `documents:approve` |
| POST | `/documents/:id/reject` | Rejeter | `documents:approve` |
| GET | `/documents/:id/versions` | Versions | `documents:read` |
| POST | `/documents/:id/versions` | Nouvelle version | `documents:update` |

### 🔍 RECHERCHE

| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/search` | Recherche globale |
| GET | `/search/advanced` | Recherche avancée |

### 📊 AUDIT

| Méthode | Route | Description | Permissions |
|---------|-------|-------------|-------------|
| GET | `/audit` | Journaux d'audit | `audit:read` |
| GET | `/audit/document/:id` | Historique document | `audit:read` |

---

## 4.4 Exemples de Requêtes/Réponses

### POST /api/v1/auth/login
**Request:**
```
json
{
  "email": "admin@example.com",
  "password": "Password123!"
}
```

**Response (200):**
```
json
{
  "success": true,
  "message": "Connexion réussie",
  "data": {
    "user": {
      "id": 1,
      "email": "admin@example.com",
      "firstName": "Admin",
      "lastName": "User",
      "role": "admin",
      "avatar": null
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 3600
  }
}
```

### POST /api/v1/documents (Upload)
**Request (multipart/form-data):**
```
file: [FILE]
title: "Contrat de travail 2024"
categoryId: 2
tags: [1, 3]
metadata: {"author": "John Doe", "department": "RH"}
```

**Response (201):**
```
json
{
  "success": true,
  "message": "Document uploadé avec succès",
  "data": {
    "id": 15,
    "title": "Contrat de travail 2024",
    "filename": "2024/01/15_67890abc.pdf",
    "originalName": "contrat_2024.pdf",
    "mimeType": "application/pdf",
    "size": 1048576,
    "categoryId": 2,
    "status": "draft",
    "createdAt": "2024-01-15T10:30:00Z",
    "versions": [
      {
        "versionNumber": 1,
        "createdAt": "2024-01-15T10:30:00Z"
      }
    ]
  }
}
```

### GET /api/v1/documents
**Request:**
```
GET /api/v1/documents?page=1&limit=10&status=approved&categoryId=2
```

**Response (200):**
```
json
{
  "success": true,
  "data": {
    "documents": [
      {
        "id": 15,
        "title": "Contrat de travail 2024",
        "originalName": "contrat_2024.pdf",
        "mimeType": "application/pdf",
        "size": 1048576,
        "category": {
          "id": 2,
          "name": "Contrats"
        },
        "uploadedBy": {
          "id": 1,
          "firstName": "Admin",
          "lastName": "User"
        },
        "status": "approved",
        "createdAt": "2024-01-15T10:30:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 150,
      "totalPages": 15
    }
  }
}
```

### GET /api/v1/search
**Request:**
```
GET /api/v1/search?q=contrat&type=pdf&categoryId=2&dateFrom=2024-01-01&dateTo=2024-12-31
```

**Response (200):**
```
json
{
  "success": true,
  "data": {
    "results": [
      {
        "id": 15,
        "title": "Contrat de travail 2024",
        "originalName": "contrat_2024.pdf",
        "excerpt": "...recherche trouvé dans le texte...",
        "score": 95.5,
        "category": "Contrats",
        "createdAt": "2024-01-15T10:30:00Z"
      }
    ],
    "total": 5,
    "queryTime": 0.125
  }
}
```

---

# 5️⃣ FONCTIONNALITÉS AVANCÉES

## 5.1 Versioning des Documents

```typescript
interface DocumentVersion {
  id: number;
  documentId: number;
  versionNumber: number;
  filename: string;
  originalName: string;
  size: number;
  changeDescription?: string;
  uploadedBy: User;
  createdAt: Date;
}
```

**Logique de versioning:**
1. Chaque upload avec `documentId` existant crée une nouvelle version
2. Numéro de version = MAX(version) + 1
3. Toutes les versions sont conservées
4. Possibilité de restaurer une version précédente

## 5.2 Workflow de Validation

```
[DRAFT] → [PENDING_REVIEW] → [APPROVED]
                ↓
           [REJECTED]
```

**États du document:**
- `draft`: Brouillon
- `pending`: En attente de validation
- `approved`: Approuvé
- `rejected`: Rejeté
- `archived`: Archivé

## 5.3 Journal d'Audit

Toutes les actions sont journalisées:
- Créer, Modifier, Supprimer, Télécharger
- Connexion/Déconnexion
- Changements de permissions
- Accès aux documents

```
typescript
interface AuditLog {
  id: number;
  userId: number;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'DOWNLOAD' | 'VIEW';
  entityType: 'document' | 'user' | 'category' | 'role';
  entityId: number;
  oldValues?: any;
  newValues?: any;
  ipAddress: string;
  userAgent: string;
  description?: string;
  createdAt: Date;
}
```

## 5.4 OCR (Optical Character Recognition)

Intégration avec Tesseract.js pour:
- Extraction de texte des PDF et images
- Indexation pour la recherche plein texte
- Automatisation de la saisie de métadonnées

## 5.5 Signature Électronique

Workflow de signature:
1. Upload du document
2. Demande de signature
3. Notification aux signataires
4. Signature numérique (crypto)
5. Certificat de signature
6. Archivage du document signé

---

# 6️⃣ SÉCURITÉ

## 6.1 Authentification JWT

```
typescript
// Configuration
interface JwtConfig {
  secret: string;
  accessTokenExpiry: '15m' | '1h' | '24h';
  refreshTokenExpiry: '7d' | '30d';
  issuer: string;
  audience: string;
}
```

## 6.2 Hachage des mots de passe

- Algorithme: bcrypt avec cost factor 12
- Politique de mot de passe:
  - Minimum 8 caractères
  - Au moins 1 majuscule
  - Au moins 1 chiffre
  - Au moins 1 caractère spécial

## 6.3 Protection CSRF

- Tokens CSRF pour les formulaires
- SameSite cookies

## 6.4 Rate Limiting

```
typescript
// Limites par endpoint
const rateLimits = {
  '/auth/login': { windowMs: 15*60*1000, max: 5 },   // 5 tentatives en 15 min
  '/auth/register': { windowMs: 60*60*1000, max: 3 }, // 3 inscriptions/heure
  '/documents/upload': { windowMs: 60*1000, max: 10 }, // 10 uploads/min
  '/api/': { windowMs: 60*1000, max: 100 }           // 100 requêtes/min
};
```

## 6.5 Validation des fichiers

```
typescript
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp'
];

const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100 MB
```

---

# 7️⃣ CONFIGURATION

## 7.1 Variables d'Environnement

```
env
# Server
NODE_ENV=development
PORT=3000

# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=ged_db
DB_USER=ged_user
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your-super-secret-key
JWT_EXPIRES_IN=24h
REFRESH_TOKEN_EXPIRES_IN=7d

# Upload
UPLOAD_PATH=./uploads/documents
MAX_FILE_SIZE=104857600

# OCR
OCR_ENABLED=true
OCR_LANGUAGE=fra+eng

# Email (optionnel)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=noreply@example.com
SMTP_PASSWORD=your_password
```

---

# 8️⃣ DÉPENDANCES BACKEND

```
json
{
  "dependencies": {
    "express": "^4.18.2",
    "mysql2": "^3.6.5",
    "sequelize": "^6.35.2",
    "jsonwebtoken": "^9.0.2",
    "bcryptjs": "^2.4.3",
    "multer": "^1.4.5-lts.1",
    "cors": "^2.8.5",
    "helmet": "^7.1.0",
    "express-rate-limit": "^7.1.5",
    "express-validator": "^7.0.1",
    "uuid": "^9.0.1",
    "dotenv": "^16.3.1",
    "winston": "^3.11.0",
    "tesseract.js": "^5.0.4",
    "node-forge": "^1.3.1",
    "pdf-lib": "^1.17.1",
    "nodemailer": "^6.9.8",
    "sharp": "^0.33.2"
  }
}
```

---

# 9️⃣ PROCHAINES ÉTAPES

1. ✅ Spécification complète rédigée
2. ⬜ Initialiser le projet backend Express.js
3. ⬜ Configurer la base de données MySQL
4. ⬜ Implémenter l'authentification JWT
5. ⬜ Créer les routes API
6. ⬜ Implémenter l'upload de fichiers
7. ⬜ Développer le frontend Angular
8. ⬜ Intégrer les fonctionnalités avancées

---

*Document généré pour le projet GED - Gestion Électronique de Documents*
