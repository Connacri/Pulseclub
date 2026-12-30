# PulseClub --- Guide UX/UI d'inscription des clubs et des coachs

**Dépôt cible :** https://github.com/Connacri/Pulseclub\
**Branche analysée :** `main`\
**Objectif :** réduire les abandons lors de la première visite et rendre
l'inscription des clubs et des coachs aussi simple, rassurante et
progressive que sur les réseaux sociaux.

------------------------------------------------------------------------

## 1. Vision et principes directeurs

L'inscription professionnelle ne doit pas être présentée comme une
demande administrative de changement de rôle. Elle doit être vécue comme
la création d'une présence professionnelle sur PulseClub.

-   Un responsable de club veut **inscrire son club et le rendre
    visible**.
-   Un coach veut **créer son profil et présenter ses services**.
-   Un utilisateur déjà inscrit veut pouvoir créer une activité
    professionnelle sans créer un second compte.
-   Chaque personne doit comprendre immédiatement ce qu'elle gagne, ce
    qui est demandé et ce qui se passera ensuite.

### Principe central

**Faire découvrir la valeur de PulseClub avant de demander un effort
administratif.**

L'expérience doit permettre de commencer en quelques secondes, d'obtenir
rapidement un premier résultat visible, puis de compléter les
informations progressivement.

## 2. Audit du parcours existant

L'analyse du code source disponible sur `main` a identifié notamment :

  ----------------------------------------------------------------------------------------
  Fichier / composant                                  Fonction identifiée
  ---------------------------------------------------- -----------------------------------
  `src/components/shared/AuthModal.tsx`                Inscription et connexion par
                                                       e-mail, mot de passe et compte
                                                       Visiteur

  `src/components/shared/RoleAssistantModal.tsx`       Choix du rôle et envoi des demandes
                                                       de changement de rôle

  `src/components/admin/ClubProfileWizard.tsx`         Assistant de création du profil
                                                       Club en plusieurs étapes

  `src/components/panels/CoachHubView.tsx`             Espace de gestion et de services
                                                       des coachs

  `src/components/shared/CoachPublicProfilePage.tsx`   Profil public du coach

  `src/utils/roleRequestLogic.ts`                      Règles de validation des demandes
                                                       et dossier Club

  `src/utils/clubWizard.ts`                            Logique du wizard Club

  `src/utils/coachProfile.ts`                          Fonctions liées au profil Coach
  ----------------------------------------------------------------------------------------

### Parcours actuel identifié

1.  Le visiteur découvre la plateforme.
2.  Il crée un compte générique en mode Visiteur.
3.  Il doit ensuite accéder à l'assistant de changement de rôle.
4.  Il choisit Club ou Coach et renseigne une demande.
5.  La demande est soumise à validation selon le type de profil.
6.  Il accède ensuite à l'espace professionnel et complète son profil.

### Frictions à traiter

-   Le vocabulaire « changement de rôle » est technique et ne correspond
    pas à l'intention métier.
-   Le parcours générique Visiteur puis demande de rôle ajoute une étape
    avant même la création du profil professionnel.
-   Les notions de compte, rôle, demande, validation et profil risquent
    de dérouter un nouvel utilisateur.
-   Les exigences administratives peuvent donner l'impression que tout
    doit être fourni avant de commencer.
-   Le parcours doit mieux expliquer ce qui est immédiat, ce qui reste
    en brouillon et ce qui nécessite une validation.

**Limite de l'audit :** l'analyse porte sur les fichiers source
consultés sur la branche `main`. Le rendu exact de toutes les pages
GitHub Pages et le comportement de production n'ont pas été certifiés
visuellement. Avant toute modification, vérifier l'état réel du dépôt,
les routes, les composants appelants et les règles backend.

## 3. Expérience cible

Créer une entrée professionnelle claire, accessible depuis la page
d'accueil et les points d'entrée pertinents.

### Écran d'entrée

Titre recommandé :

> Développez votre activité sportive avec PulseClub

Sous-titre :

> Créez votre espace professionnel, présentez vos activités et
> faites-vous découvrir par la communauté sportive.

Deux choix principaux :

-   **Inscrire mon club** --- créer la page de mon établissement,
    présenter ses disciplines et ses séances.
-   **Créer mon profil Coach** --- présenter mes compétences, mes
    services et mes disponibilités.

Ajouter une phrase rassurante :

> Vous pourrez compléter votre profil plus tard. Votre progression sera
> sauvegardée.

Ne pas présenter un long formulaire sur cet écran. Il doit contenir une
décision principale et des explications très courtes.

## 4. Parcours Club recommandé

Conserver le wizard existant lorsque sa logique métier est correcte,
mais simplifier son lancement, son contenu et ses règles de progression.

### Étape 1 --- Identité du club

Champs initiaux :

-   Nom du club.
-   Ville.
-   Type de structure.
-   Une ou plusieurs disciplines.

Objectif : créer immédiatement un brouillon de profil.

### Étape 2 --- Coordonnées

-   Téléphone de contact.
-   Adresse.
-   Position sur la carte, si disponible.
-   Nom et fonction du responsable.

Prévoir l'autocomplétion lorsque cela est possible. Ne pas rendre la
géolocalisation obligatoire si l'adresse peut être saisie manuellement.

### Étape 3 --- Identité visuelle

-   Logo.
-   Photo de couverture.
-   Galerie facultative.

Autoriser le passage de cette étape sans image. Afficher une image
temporaire ou un avatar généré à partir du nom du club.

### Étape 4 --- Disciplines et activités

-   Disciplines proposées.
-   Types de séances.
-   Horaires indicatifs.
-   Coachs associés, si connus.

Éviter de demander le planning complet dès l'inscription initiale. Les
horaires détaillés peuvent être ajoutés depuis l'espace Club.

### Étape 5 --- Aperçu et activation

-   Prévisualiser la future page publique.
-   Vérifier les informations principales.
-   Enregistrer le brouillon.
-   Envoyer la demande de validation lorsque les informations minimales
    sont présentes.

### Vérification du club

Le dossier administratif doit être séparé de la création initiale du
profil.

Afficher clairement trois états distincts :

-   **Brouillon** : profil non soumis.
-   **En attente de validation** : demande transmise.
-   **Vérifié** : contrôle effectué et accepté.

Le profil créé ne doit jamais être présenté comme une preuve de
vérification juridique.

Le dossier de vérification facultatif déjà présent dans le parcours doit
rester facultatif pour commencer. Les documents requis pour une
validation doivent être demandés au moment pertinent, avec une
explication de leur finalité, de leur visibilité et de leur traitement.

## 5. Parcours Coach recommandé

Le coach doit pouvoir créer son profil sans être obligé de rejoindre un
club.

### Étape 1 --- Identité professionnelle

-   Nom et prénom.
-   Photo de profil facultative au départ.
-   Ville.
-   Présentation courte.

### Étape 2 --- Spécialités

-   Une ou plusieurs disciplines.
-   Années d'expérience.
-   Publics ou niveaux encadrés.
-   Diplômes et certifications, facultatifs au démarrage sauf exigence
    métier ou réglementaire applicable.

### Étape 3 --- Services

Permettre de sélectionner les services proposés :

-   Coaching individuel.
-   Coaching collectif.
-   En club.
-   À domicile.
-   À distance.

Ne proposer que les options réellement prises en charge par le produit.

### Étape 4 --- Disponibilités et tarifs

-   Jours et créneaux indicatifs.
-   Tarif indicatif, si le coach souhaite l'afficher.
-   Modalités de contact.

Ne pas imposer un planning complet pour créer le profil.

### Étape 5 --- Aperçu et activation

-   Prévisualisation publique.
-   Enregistrement du profil.
-   Envoi pour validation si la politique de PulseClub l'exige.
-   Accès à une checklist pour compléter les informations restantes.

### Affiliation

Proposer deux options compréhensibles :

-   **Coach indépendant**.
-   **Je travaille avec un ou plusieurs clubs**.

Le coach doit pouvoir modifier son affiliation ultérieurement. Ne pas
imposer un club au moment de la création du profil.

## 6. Règles UX et psychologie de conversion

  -----------------------------------------------------------------------
  Principe                            Application concrète
  ----------------------------------- -----------------------------------
  Réduction de l'effort               Une décision principale par écran
                                      et peu de champs initiaux

  Progressivité                       Demander uniquement les
                                      informations nécessaires à l'étape
                                      courante

  Récompense immédiate                Afficher un aperçu du profil dès
                                      que les premières informations sont
                                      saisies

  Autonomie                           Permettre au coach d'être
                                      indépendant ou affilié

  Réassurance                         Expliquer les informations
                                      publiques, privées et
                                      administratives

  Engagement progressif               Utiliser une checklist de
                                      complétion non bloquante

  Contrôle                            Sauvegarder automatiquement et
                                      permettre de reprendre plus tard

  Transparence                        Afficher les statuts et les étapes
                                      de validation

  Cohérence                           Utiliser les mêmes composants,
                                      libellés et comportements sur
                                      mobile et desktop
  -----------------------------------------------------------------------

Éviter les techniques manipulatrices, les fausses urgences, les
compteurs artificiels et les cases précochées. La confiance doit être
construite par la clarté.

## 7. Règles UI mobile-first

La majorité des premières visites peut provenir d'un lien partagé sur
les réseaux sociaux ou dans une messagerie. L'inscription doit donc être
pensée d'abord pour le téléphone.

-   Boutons suffisamment grands pour une interaction au pouce.
-   Une colonne sur mobile.
-   Pas de tableaux dans le parcours d'inscription.
-   Cartes visuelles pour les choix de disciplines et de services.
-   Barre de progression visible.
-   Bouton principal accessible en bas de l'écran lorsque cela améliore
    l'usage.
-   Libellés courts et exemples dans les champs.
-   Erreurs affichées près du champ concerné.
-   Conservation des données lors d'un changement de langue.
-   Prise en charge réelle du RTL pour l'arabe.
-   Contrastes accessibles et navigation clavier sur desktop.
-   Respect des zones de sécurité sur mobile.

### Sauvegarde et reprise

-   Enregistrer le brouillon après chaque étape validée.
-   Afficher un retour discret : « Progression enregistrée ».
-   Permettre de quitter le parcours sans perdre les données.
-   À la prochaine connexion, proposer « Reprendre mon inscription ».
-   Éviter les sauvegardes qui écrasent une version plus récente ou
    créent des doublons.

## 8. Authentification : réduire les frictions

Le choix du parcours professionnel doit être explicite avant ou au début
de l'authentification.

-   Si l'utilisateur est déjà connecté, réutiliser son compte.
-   Sinon, proposer les fournisseurs d'authentification réellement
    configurés et opérationnels.
-   Conserver le type de parcours choisi pendant l'authentification.
-   Après connexion ou inscription, reprendre automatiquement le
    parcours Club ou Coach.
-   Ne pas demander de créer un compte Visiteur puis de rechercher
    l'assistant de rôle.
-   Prévoir les cas où l'adresse e-mail existe déjà.
-   Gérer proprement la vérification e-mail et la reprise après retour
    depuis le lien de confirmation.

Ne pas afficher Google ou un autre fournisseur tant que son flux n'a pas
été vérifié de bout en bout dans les environnements concernés.

## 9. Architecture fonctionnelle à préserver et à clarifier

Il faut séparer trois notions :

1.  **Identité du compte** : l'utilisateur authentifié.
2.  **Profils professionnels** : les entités Club et Coach créées ou
    gérées par cet utilisateur.
3.  **Autorisations et affiliations** : les droits de gestion et les
    relations entre l'utilisateur, les clubs et les profils coachs.

Un même compte doit pouvoir, selon les règles d'autorisation :

-   Administrer un club.
-   Posséder ou gérer un profil Coach.
-   Être affilié à plusieurs clubs.
-   Passer d'un espace professionnel à un autre sans créer plusieurs
    comptes.

### Point d'attention sur le code existant

L'assistant de rôles contient une logique de demande de rôle et de
cible. Avant d'autoriser plusieurs profils professionnels ou plusieurs
demandes simultanées, vérifier les contraintes de `findUserRoleRequest`,
`findUserClubRoleRequest`, les types de données, les règles de
persistance et les règles d'accès backend.

Ne pas remplacer aveuglément le système de rôles existant. Faire évoluer
le modèle de données et les contrôles d'autorisation de manière
compatible avec les comptes existants.

### Sécurité

-   Vérifier les droits côté backend, pas uniquement dans l'interface.
-   Un utilisateur ne doit pas pouvoir s'attribuer un statut vérifié.
-   Les documents administratifs doivent être stockés dans un espace
    privé.
-   Les URL de documents ne doivent pas être publiques.
-   Limiter l'accès aux documents aux personnes autorisées.
-   Tracer les décisions de validation et les changements sensibles.
-   Valider les entrées côté client et côté serveur.

## 10. Mesure de conversion et analytics

Instrumenter le parcours pour savoir où les visiteurs abandonnent.

Événements recommandés :

  Événement                          Signification
  ---------------------------------- ---------------------------------
  `professional_signup_started`      Début du parcours professionnel
  `professional_type_selected`       Choix Club ou Coach
  `account_created`                  Compte créé
  `professional_profile_started`     Début de création du profil
  `professional_profile_saved`       Premier brouillon enregistré
  `professional_profile_completed`   Profil complété
  `verification_submitted`           Dossier transmis
  `professional_published`           Profil publié

Indicateurs à suivre :

-   Taux de conversion de la page d'entrée vers le début d'inscription.
-   Taux de création de compte.
-   Taux d'abandon par étape.
-   Temps médian jusqu'au premier brouillon.
-   Taux de profils complétés.
-   Taux de demandes soumises.
-   Taux de validation.
-   Taux de publication.
-   Comparaison mobile / desktop.
-   Erreurs de formulaire et échecs d'authentification.

Les événements doivent éviter de transmettre des documents, mots de
passe, coordonnées privées ou données personnelles non nécessaires à
l'analytics.

## 11. Plan de réalisation recommandé

### P0 --- Réduire immédiatement les abandons

1.  Ajouter une entrée « Espace professionnel » clairement visible.
2.  Remplacer les libellés techniques par « Inscrire mon club » et «
    Créer mon profil Coach ».
3.  Permettre de commencer directement le parcours choisi.
4.  Réutiliser le compte existant si l'utilisateur est connecté.
5.  Conserver le choix Club ou Coach pendant l'authentification.
6.  Sauvegarder les brouillons et permettre la reprise.
7.  Rendre les champs non essentiels facultatifs au démarrage.

### P1 --- Améliorer l'activation

1.  Ajouter une prévisualisation du profil dès les premières
    informations.
2.  Ajouter une checklist de complétion.
3.  Clarifier les statuts Brouillon, En attente et Vérifié.
4.  Améliorer les sélecteurs de disciplines et de services.
5.  Optimiser les formulaires pour mobile.
6.  Améliorer les messages d'erreur et les confirmations.

### P2 --- Consolider le produit

1.  Permettre plusieurs profils professionnels selon les droits définis.
2.  Permettre plusieurs affiliations Coach-Club.
3.  Ajouter une gestion robuste des invitations et affiliations.
4.  Instrumenter les événements analytics.
5.  Tester le parcours en français, arabe RTL et anglais.
6.  Mettre en place des tests automatisés des scénarios de création,
    reprise, validation et publication.

## 12. Critères d'acceptation

La livraison ne doit être considérée comme terminée que si les points
suivants sont vérifiés :

-   [ ] Un nouveau visiteur peut choisir Club ou Coach sans passer par
    un parcours générique incompréhensible.
-   [ ] Un utilisateur déjà connecté peut commencer directement son
    parcours professionnel.
-   [ ] Le choix du parcours est conservé pendant l'authentification.
-   [ ] Un coach peut créer un profil indépendant sans sélectionner de
    club.
-   [ ] Un coach peut rejoindre ou demander à rejoindre un club selon
    les règles existantes.
-   [ ] Un club peut créer un brouillon sans fournir immédiatement tout
    son dossier administratif.
-   [ ] Les champs facultatifs sont clairement identifiés.
-   [ ] Le brouillon est sauvegardé et récupérable après déconnexion.
-   [ ] L'utilisateur peut quitter puis reprendre le parcours.
-   [ ] L'aperçu public ne révèle aucune donnée privée.
-   [ ] Les documents administratifs restent privés.
-   [ ] Les statuts de validation sont explicites.
-   [ ] Les contrôles d'autorisation sont appliqués côté backend.
-   [ ] Le parcours est utilisable sur mobile, desktop et en RTL arabe.
-   [ ] Les scénarios d'erreur et de doublon sont traités.
-   [ ] Les événements analytics ne collectent pas de données sensibles.
-   [ ] Les fonctionnalités existantes du Club et du Coach ne sont pas
    régressées.

## 13. Consignes d'implémentation pour le dépôt

Dépôt concerné exclusivement : `Connacri/Pulseclub`.

Avant toute modification :

1.  Vérifier la branche active et l'état du working tree.
2.  Comparer la branche de travail à `main`.
3.  Lire les composants et fonctions appelés par les fichiers identifiés
    dans cet audit.
4.  Examiner les types, la persistance, les règles Firebase/Supabase
    réellement utilisées et les migrations éventuelles.
5.  Identifier les parcours existants et les comptes historiques à
    préserver.

Pendant l'implémentation :

-   Préférer des modifications ciblées et réutiliser les composants
    existants.
-   Ne pas supprimer de fonctionnalités métier.
-   Ne pas modifier les données de production sans autorisation
    explicite.
-   Ne pas affaiblir les règles de sécurité pour simplifier l'interface.
-   Prévoir la compatibilité avec les comptes et profils existants.
-   Ajouter des tests pour chaque nouveau scénario.

Avant commit :

-   Exécuter les vérifications, tests et builds disponibles.
-   Vérifier les parcours Club et Coach sur mobile et desktop.
-   Vérifier la reprise après interruption.
-   Contrôler les permissions et l'accès aux documents.
-   Présenter le diff et le résultat des tests.
-   Ne fusionner dans `main` qu'après validation explicite.

------------------------------------------------------------------------

## Décision UX finale

PulseClub doit adopter un modèle d'inscription progressive inspiré des
réseaux sociaux :

**Choisir son activité → créer ou réutiliser son compte → créer son
profil → voir immédiatement le résultat → compléter progressivement →
faire vérifier et publier.**

La priorité n'est pas de supprimer les contrôles nécessaires, mais de
les placer au bon moment. Le nouvel utilisateur doit pouvoir commencer
facilement, comprendre la valeur de la plateforme et reprendre son
inscription sans perdre son travail.
