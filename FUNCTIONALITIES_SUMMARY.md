# Résumé des Fonctionnalités de l'Application GED

## 1. Gestion des Utilisateurs

### Inscription / Authentification
- Les utilisateurs peuvent s'inscrire avec email, mot de passe, prénom et nom.
- Connexion via email et mot de passe avec génération de tokens JWT.
- Gestion des mots de passe oubliés avec reset par email.
- Profil utilisateur modifiable (nom, avatar, etc.).
- Déconnexion et rafraîchissement des tokens.

### Gestion des Comptes
- Liste des utilisateurs (visible pour admin et manager).
- Création, modification et suppression d'utilisateurs (admin uniquement).
- Activation/désactivation des comptes.
- Attribution de rôles (admin, manager, user, guest).

## 2. Gestion des Documents

### Upload de Documents
- Upload de fichiers PDF, Word, Excel, Images (max 100MB).
- Validation des types MIME et taille.
- Stockage organisé par date (année/mois).
- Génération de checksum pour l'intégrité.
- Extraction OCR automatique pour la recherche plein texte.

### Gestion des Métadonnées
- Titre, description, catégorie, tags.
- Métadonnées personnalisées (JSON).
- Modification des informations après upload.
- Historique des modifications.

### Actions sur les Documents
- Téléchargement avec vérification des permissions.
- Prévisualisation (pour certains types).
- Suppression logique (corbeille) ou permanente.
- Restauration depuis la corbeille.
- Archivage des documents anciens.

## 3. Catégories & Classement

### Structure Hiérarchique
- Catégories arborescentes avec parent/enfant.
- Chemin complet pour navigation rapide.
- Icônes et couleurs pour différenciation visuelle.
- Tri personnalisable.

### Gestion des Catégories
- Création, modification, suppression (permissions requises).
- Classement automatique ou manuel des documents.
- Recherche par catégorie.
- Catégories système (non supprimables).

## 4. Recherche

### Recherche Plein Texte
- Indexation du contenu OCR et des métadonnées.
- Recherche globale avec scoring de pertinence.
- Recherche avancée avec filtres multiples.

### Filtres de Recherche
- Par type de fichier, catégorie, date, taille.
- Par auteur, statut, tags.
- Recherche dans le titre, contenu ou métadonnées.
- Pagination et tri des résultats.

## 5. Versioning & Historique

### Gestion des Versions
- Création automatique de versions lors de modifications.
- Numérotation séquentielle (1, 2, 3...).
- Conservation de toutes les versions.
- Description des changements par version.

### Historique Complet
- Journal d'audit de toutes les actions.
- Traçabilité des modifications (qui, quand, quoi).
- Restauration de versions précédentes.
- Historique par document ou global.

## 6. Workflow de Validation

### Processus d'Approbation
- États: draft → pending → approved/rejected.
- Soumission pour validation par les managers.
- Revue par les pairs avec commentaires.
- Approbation ou rejet avec justification.

### Gestion des Workflows
- Types: approval, review, signature.
- Historique des actions de validation.
- Notifications automatiques.
- Escalade en cas de retard.

## 7. Sécurité

### Authentification JWT
- Tokens d'accès et de rafraîchissement.
- Expiration configurable (15min-24h).
- Protection contre les attaques CSRF.

### Autorisation RBAC
- Rôles prédéfinis avec permissions granulaires.
- Vérification des permissions par endpoint.
- Matrice permissions/rôles configurable.

### Sécurité des Données
- Hachage bcrypt des mots de passe.
- Chiffrement des données sensibles.
- Rate limiting pour prévention des attaques.
- Validation stricte des entrées.

### Journal d'Audit
- Log de toutes les actions (CRUD, accès).
- Conservation des IP, user-agent, timestamps.
- Recherche et export des logs.

## 8. Fonctionnalités Avancées

### OCR (Reconnaissance Optique de Caractères)
- **Où est-il implémenté ?** L'OCR est intégré dans le backend via la bibliothèque Tesseract.js (version 5.0.4). Il est activé lors de l'upload de documents PDF et images dans le service de traitement des fichiers (`documentService.ts` ou équivalent).
- **Comment ça marche ?**
  1. Lors de l'upload d'un document, le système détecte le type MIME (PDF ou image).
  2. Si activé (variable `OCR_ENABLED=true`), Tesseract.js analyse le fichier.
  3. Le texte extrait est stocké dans le champ `ocr_text` de la table `documents`.
  4. Ce texte est indexé pour la recherche plein texte (FULLTEXT INDEX idx_ocr).
  5. Support multilingue configuré pour français et anglais (`OCR_LANGUAGE=fra+eng`).
  6. Permet la recherche dans le contenu des documents scannés ou images.
- Extraction automatique du texte des PDF/images.
- Support multilingue (français + anglais).
- Indexation pour recherche instantanée.

### Signature Électronique
- Workflow de signature numérique.
- Certification des documents signés.
- Traçabilité des signatures.

### Notifications
- **Statut actuel** : **NON IMPLÉMENTÉ** - Le service de notifications est prévu dans les spécifications mais n'est pas encore développé dans le backend.
- **Pourquoi ça ne fonctionne pas ?**
  - Le frontend Angular a un `NotificationService` qui fait des appels API vers `/notifications`, mais ces endpoints n'existent pas dans le backend.
  - Aucun service backend (`notificationService.ts`) n'est présent dans `backend/src/services/`.
  - Les déclencheurs d'événements (upload, validation, etc.) ne génèrent pas de notifications car le système n'est pas connecté.
- **Implémentation prévue** :
  - Service backend `notificationService.ts` avec Nodemailer pour les emails SMTP.
  - Endpoints API : `/notifications`, `/notifications/:id/read`, `/notifications/read-all`.
  - Déclencheurs lors d'événements clés (upload, validation, expiration).
  - Configuration SMTP via variables d'environnement (`SMTP_HOST`, `SMTP_PORT`, etc.).
- **Solution** : Développer le backend notification service et les endpoints correspondants pour activer cette fonctionnalité.
- Alertes par email ou interface.
- Notifications de validation, expiration, etc.
- Paramétrage par utilisateur.

### API REST Complète
- Endpoints pour toutes les fonctionnalités.
- Pagination, filtres, tri.
- Gestion d'erreurs standardisée.
- Documentation OpenAPI.

---

*Ce document résume le fonctionnement de chaque fonctionnalité principale de l'application GED, basé sur les spécifications techniques.*
