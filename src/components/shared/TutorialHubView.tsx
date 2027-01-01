import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { fuzzyFilterByFields } from '../../utils/fuzzySearch';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  AudioWaveform,
  Award,
  Banknote,
  Bell,
  BookOpen,
  Building2,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  Compass,
  CreditCard,
  Dumbbell,
  ExternalLink,
  Flag,
  Flame,
  GitBranch,
  GraduationCap,
  Heart,
  HeartHandshake,
  LayoutDashboard,
  Lightbulb,
  MapPin,
  Megaphone,
  MessageSquarePlus,
  MoonStar,
  Play,
  Printer,
  QrCode,
  Radio,
  Recycle,
  Rocket,
  RotateCcw,
  Scale,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sun,
  Ticket,
  Trophy,
  UserCog,
  Users,
  UsersRound,
  Wind,
} from 'lucide-react';
import type { AdminView, AppRole, ClientView } from '../../types/pulseclub';
import {
  ROLE_LABELS as CANONICAL_ROLE_LABELS,
  isWorkspaceViewAllowed,
  normalizeActiveRole,
} from '../../utils/roleAccess';
import { useI18n } from '../../i18n/I18nContext';
import { Modal } from './UiPrimitives';
import tutoHeroFigurines from '../../assets/images/tuto_hero_figurines_1798807378850.jpg';
import tutoCatOperations from '../../assets/images/tuto_cat_operations_1798807380479.jpg';
import tutoCatPlanning from '../../assets/images/tuto_cat_planning_1798807379194.jpg';
import tutoCatCommunity from '../../assets/images/tuto_cat_community_1798807381721.jpg';
import tutoCatFinance from '../../assets/images/tuto_cat_finance_1798807381604.jpg';
import tutoCatInnovation from '../../assets/images/tuto_cat_innovation_1798807380855.jpg';

type TutorialCategory =
  | 'all'
  | 'operations'
  | 'planning'
  | 'community'
  | 'finance'
  | 'innovation';

interface TutorialEntry {
  id: string;
  title: string;
  shortDesc: string;
  category: Exclude<TutorialCategory, 'all'>;
  roles: AppRole[];
  durationMin: number;
  icon: React.ComponentType<{ className?: string }>;
  adminTarget?: AdminView | 'organizer';
  clientTarget?: ClientView;
  steps: string[];
  proTip: string;
  pitfall: string;
}

const PROGRESS_KEY = 'pulseclub_tutorial_progress_v1';

const CATEGORY_LABELS: Record<TutorialCategory, string> = {
  all: 'Toutes catégories',
  operations: 'Opérations & Accès',
  planning: 'Terrain & Planning',
  community: 'Communauté & Perf.',
  finance: 'Finance & Boutique',
  innovation: 'Labo Innovation & Futur',
};

const CATEGORY_ILLUSTRATIONS: Record<Exclude<TutorialCategory, 'all'>, string> = {
  operations: tutoCatOperations,
  planning: tutoCatPlanning,
  community: tutoCatCommunity,
  finance: tutoCatFinance,
  innovation: tutoCatInnovation,
};

const CATEGORY_ACCENT: Record<
  Exclude<TutorialCategory, 'all'>,
  { ring: string; surface: string; bar: string }
> = {
  operations: { ring: 'ring-[#073E46]/25', surface: 'bg-[#FAF5EB]', bar: 'bg-[#073E46]' },
  planning: { ring: 'ring-[#1398A3]/30', surface: 'bg-[#FAF5EB]', bar: 'bg-[#1398A3]' },
  community: { ring: 'ring-[#F88324]/35', surface: 'bg-[#FAF5EB]', bar: 'bg-[#F88324]' },
  finance: { ring: 'ring-amber-500/30', surface: 'bg-[#FAF5EB]', bar: 'bg-amber-600' },
  innovation: { ring: 'ring-teal-500/30', surface: 'bg-[#FAF5EB]', bar: 'bg-teal-600' },
};

function getTourStepIllustration(step: GuidedTourStep): string {
  if (step.illustration === 'hero') return tutoHeroFigurines;
  return CATEGORY_ILLUSTRATIONS[step.illustration];
}

const ROLE_LABELS: Record<'all' | AppRole, string> = {
  all: 'Tous les rôles',
  ...CANONICAL_ROLE_LABELS,
};

const TUTORIALS: TutorialEntry[] = [
  {
    id: 'dashboard',
    title: 'Tableau de bord KPI & Alertes',
    shortDesc: 'Pilotez les revenus, présences, expirations et santé de chaque club en un regard.',
    category: 'operations',
    roles: ['admin'],
    durationMin: 2,
    icon: LayoutDashboard,
    adminTarget: 'dashboard',
    steps: [
      'Choisissez « Tous les clubs » ou un club précis dans le sélecteur en haut.',
      'Consultez les cartes KPI : membres actifs, extras encaissés, expirations imminentes.',
      'Repérez la barre d’assistant intuitif en haut qui propose des actions rapides.',
      'Cliquez sur une alerte pour ouvrir directement le module concerné.',
    ],
    proTip: 'Utilisez Ctrl+K (ou Cmd+K) n’importe où pour sauter vers un écran en 1 seconde.',
    pitfall: 'Oublier de réinitialiser le filtre de club peut masquer des chiffres d’autres salles.',
  },
  {
    id: 'organizer',
    title: 'Horaires & Coachs (Organisateur)',
    shortDesc: 'Créez des créneaux hebdomadaires, assignez un coach et évitez les conflits.',
    category: 'planning',
    roles: ['admin', 'club', 'coach'],
    durationMin: 3,
    icon: CalendarClock,
    adminTarget: 'organizer',
    steps: [
      'Sélectionnez le jour ou le club dans le panneau Horaires & Coachs.',
      'Ajoutez un créneau avec discipline, heure de début/fin, capacité et coach.',
      'Le détecteur automatique signale tout chevauchement d’horaire ou de salle.',
      'Modifiez ou dupliquez les créneaux récurrents pour gagner du temps.',
    ],
    proTip: 'Définissez toujours la capacité maximale pour que les inscriptions se bloquent automatiquement.',
    pitfall: 'Les plages dont l’heure de fin précède l’heure de début sont refusées par validation.',
  },
  {
    id: 'schedule',
    title: 'Planning Mensuel & Réservations',
    shortDesc: 'Visualisez les séances du mois, filtrez par discipline et réservez une place.',
    category: 'planning',
    roles: ['admin', 'client', 'visiteur'],
    durationMin: 2,
    icon: CalendarDays,
    adminTarget: 'schedule',
    clientTarget: 'schedule',
    steps: [
      'Naviguez par date avec le calendrier pilules horizontal ou la vue mensuelle.',
      'Filtrez les séances par discipline (Padel, Natation, Boxe, CrossFit…).',
      'Vérifiez le nombre de places restantes avant de valider une réservation.',
      'Consultez la chronologie animée des créneaux de la journée.',
    ],
    proTip: 'Les adhérents voient immédiatement leurs créneaux réservés dans leur portail.',
    pitfall: 'Vérifiez l’impact des jours fériés DZ avant d’ouvrir une série de séances.',
  },
  {
    id: 'members',
    title: 'Adhérents & Pass QR Dynamique',
    shortDesc: 'Créez des fiches membres, gérez les statuts d’abonnement et le QR anti-fraude.',
    category: 'operations',
    roles: ['admin', 'club'],
    durationMin: 3,
    icon: Users,
    adminTarget: 'members',
    steps: [
      'Cliquez sur « Nouvel adhérent » et renseignez identité, club et formule.',
      'Sur chaque fiche, vérifiez le statut automatique (Actif, Bientôt expiré, Expiré).',
      'Ouvrez votre Pass QR plein écran depuis « Actions rapides » (espace adhérent) ou le bouton « Pass » sur ordinateur.',
      'Renouvelez ou ajoutez des points fidélité directement depuis la fiche.',
    ],
    proTip: 'Le code QR se rafraîchit dynamiquement pour empêcher les captures d’écran partagées.',
    pitfall: 'Contrôlez le nombre d’absences consécutives pour repérer tôt les risques de désinscription.',
  },
  {
    id: 'enrollments',
    title: 'Inscriptions, Dossiers & Assurances',
    shortDesc: 'Suivez les clauses de confidentialité, certificats médicaux et validations.',
    category: 'operations',
    roles: ['admin', 'club', 'client'],
    durationMin: 3,
    icon: ShieldCheck,
    adminTarget: 'enrollments',
    clientTarget: 'enrollment',
    steps: [
      'Ouvrez le dossier d’un adhérent pour vérifier les pièces justificatives.',
      'Faites valider les clauses de confidentialité et l’assurance sportive.',
      'Changez le statut (En attente → Validé) après contrôle.',
      'Suivez la complétude globale des dossiers du club.',
    ],
    proTip: 'Un dossier complet en amont fluidifie le passage en tournoi et en kiosque.',
    pitfall: 'Ne validez pas une inscription compétition sans date d’assurance à jour.',
  },
  {
    id: 'kiosk',
    title: 'Mode Kiosque (Entrée rapide)',
    shortDesc: 'Transformez une tablette en borne d’accueil pour valider les entrées en 1 scan.',
    category: 'operations',
    roles: ['admin', 'club'],
    durationMin: 2,
    icon: QrCode,
    adminTarget: 'kiosk',
    steps: [
      'Lancez « Mode Kiosque » depuis le menu latéral sur la tablette d’accueil.',
      'Recherchez ou scannez le code QR d’un adhérent.',
      'L’écran confirme instantanément si le statut est valide ou expiré.',
      'La présence est journalisée automatiquement dans Présences & Perf.',
    ],
    proTip: 'Le mode kiosque masque la barre d’assistant pour une interface d’accueil épurée.',
    pitfall: 'En cas de coupure réseau, les scans passent en file d’attente hors-ligne.',
  },
  {
    id: 'tracking',
    title: 'Présences, Absences & Performances',
    shortDesc: 'Pointez les séances, suivez les séries et enregistrez les scores de progression.',
    category: 'community',
    roles: ['admin', 'club', 'coach', 'client'],
    durationMin: 3,
    icon: Activity,
    adminTarget: 'tracking',
    clientTarget: 'progress',
    steps: [
      'Sélectionnez une séance ou un adhérent dans la vue Présences & Perf.',
      'Marquez chaque membre Présent, Absent ou Retard en un clic.',
      'Ajoutez une mesure de performance (ex: vitesse, charge, score cardio).',
      'Repérez automatiquement les séries de 3+ absences consécutives.',
    ],
    proTip: 'Croisez les absences avec le Radar de rétention dans le Labo Innovation.',
    pitfall: 'Pensez à sauvegarder les notes coach pour préparer la séance suivante.',
  },
  {
    id: 'training',
    title: 'Carnet d’Entraînement & Records (PR)',
    shortDesc: 'Planifiez vos séances, enregistrez vos records personnels et notes de coach.',
    category: 'community',
    roles: ['admin', 'club', 'coach', 'client'],
    durationMin: 2,
    icon: Dumbbell,
    adminTarget: 'training',
    clientTarget: 'training',
    steps: [
      'Ajoutez un objectif dans le plan d’entraînement avec la discipline.',
      'Enregistrez un nouveau Record Personnel (PR) avec valeur et unité.',
      'Ajoutez des notes techniques (coach ou auto-évaluation).',
      'Visualisez votre historique dans le PR Wrapped du Labo Innovation.',
    ],
    proTip: 'Un seul PR bien documenté par semaine suffit à alimenter vos graphiques de tendance.',
    pitfall: 'Gardez toujours la même unité (kg, min, reps) pour comparer fidèlement vos progrès.',
  },
  {
    id: 'tournaments',
    title: 'Tournois & Brackets Automatiques',
    shortDesc: 'Organisez des tableaux éliminatoires, saisissez les scores et suivez les vainqueurs.',
    category: 'planning',
    roles: ['admin', 'club', 'coach', 'client', 'visiteur'],
    durationMin: 3,
    icon: Trophy,
    adminTarget: 'tournaments',
    clientTarget: 'tournaments',
    steps: [
      'Créez un tournoi en choisissant le format, la discipline et le club.',
      'Inscrivez les joueurs ou équipes (les conditions d’éligibilité sont vérifiées).',
      'Saisissez les scores de chaque match : le vainqueur monte automatiquement.',
      'Activez une « Règle Mutante » depuis le Labo Innovation pour des éditions fun !',
    ],
    proTip: 'Prévoyez une fenêtre de repos suffisante entre deux tours en Padel ou Boxe.',
    pitfall: 'Vérifiez que les participants ont bien un statut compatible avant de lancer le bracket.',
  },
  {
    id: 'groups',
    title: 'Groupes & Cercles d’Intérêt',
    shortDesc: 'Créez des communautés internes par sport, horaire ou niveau pour animer le club.',
    category: 'community',
    roles: ['admin', 'club', 'coach', 'client'],
    durationMin: 2,
    icon: UsersRound,
    adminTarget: 'groups',
    clientTarget: 'groups',
    steps: [
      'Parcourez les cercles existants (Padel matin, Running, Natation masters…).',
      'Rejoignez un groupe ou créez-en un nouveau avec description et discipline.',
      'Partagez vos rendez-vous collectifs et suivez la dynamique du groupe.',
    ],
    proTip: 'Les petits cercles de 8 à 16 membres génèrent le meilleur taux de présence.',
    pitfall: 'Précisez toujours le niveau requis dans le titre pour éviter les écarts trop grands.',
  },
  {
    id: 'badges',
    title: 'Badges, XP & Niveaux',
    shortDesc: 'Gamifiez l’assiduité grâce aux trophées débloquables et à la progression XP.',
    category: 'community',
    roles: ['admin', 'club', 'coach', 'client'],
    durationMin: 2,
    icon: Award,
    adminTarget: 'badges',
    clientTarget: 'badges',
    steps: [
      'Consultez la grille complète des badges acquis et à débloquer.',
      'Chaque présence, défi validé ou PR enregistré fait monter la barre XP.',
      'Combinez vos badges avec le Passeport Multi-Clubs dans le Labo.',
    ],
    proTip: 'Valorisez les paliers de constance plutôt que la performance brute.',
    pitfall: 'Rappelez aux nouveaux membres leurs 3 premiers badges faciles pour booster leur motivation.',
  },
  {
    id: 'challenges',
    title: 'Défis Inter-Clubs',
    shortDesc: 'Mettez en compétition les différentes salles du réseau sur des objectifs collectifs.',
    category: 'community',
    roles: ['admin', 'club', 'coach', 'client', 'visiteur'],
    durationMin: 2,
    icon: Flame,
    adminTarget: 'challenges',
    clientTarget: 'challenges',
    steps: [
      'Consultez les défis en cours et le classement entre clubs.',
      'Réclamez votre récompense en points dès qu’un palier est atteint.',
      'Complétez avec les défis solidaires Éco-Watts dans le Labo Innovation.',
    ],
    proTip: 'Les défis courts (7 à 14 jours) maintiennent un pic d’engagement constant.',
    pitfall: 'Vérifiez que chaque adhérent est bien rattaché au bon club pour comptabiliser ses points.',
  },
  {
    id: 'extras',
    title: 'Extras & Séances à la Carte',
    shortDesc: 'Vendez des entrées ponctuelles, coachings privés et options sans abonnement.',
    category: 'finance',
    roles: ['admin', 'club'],
    durationMin: 2,
    icon: Ticket,
    adminTarget: 'extras',
    steps: [
      'Sélectionnez le type d’extra, le club et le montant unitaire.',
      'Ajoutez éventuellement une remise ou quantité : le total se calcule seul.',
      'Encaissez en cash (avec rendu monnaie automatique) ou par carte prépayée.',
    ],
    proTip: 'Les extras sont idéaux pour convertir des visiteurs ponctuels en futurs abonnés.',
    pitfall: 'Vérifiez le solde disponible avant un débit sur carte prépayée.',
  },
  {
    id: 'payments',
    title: 'Paiements Cash & Cartes Prépayées',
    shortDesc: 'Gérez les encaissements espèces, le calcul de monnaie et les recharges prépayées.',
    category: 'finance',
    roles: ['admin'],
    durationMin: 3,
    icon: CreditCard,
    adminTarget: 'payments',
    clientTarget: 'card',
    steps: [
      'Ouvrez Paiements & Cartes pour voir tout l’historique des transactions.',
      'Pour un paiement espèces, saisissez la somme reçue : la monnaie s’affiche en direct.',
      'Rechargez ou contrôlez les cartes prépayées des adhérents.',
      'Les adhérents consultent leur solde et historique dans « Ma Carte ».',
    ],
    proTip: 'Chaque opération alimente automatiquement la Caisse & Rapport Z du jour.',
    pitfall: 'Ne validez pas une transaction cash sans confirmer le montant rendu au client.',
  },
  {
    id: 'cash_register',
    title: 'Caisse & Rapport Z du Jour',
    shortDesc: 'Clôturez la journée proprement, contrôlez les écarts et archivez le Z de caisse.',
    category: 'finance',
    roles: ['admin', 'club'],
    durationMin: 2,
    icon: Banknote,
    adminTarget: 'cash_register',
    steps: [
      'Vérifiez le fond de caisse initial et les encaissements du jour par méthode.',
      'Saisissez le montant réellement compté dans le tiroir.',
      'L’écart éventuel (surplus / manquant) est calculé automatiquement.',
      'Validez la clôture Z pour conserver un historique daté et fiable.',
    ],
    proTip: 'Clôturez toujours la caisse à heure fixe chaque soir pour éviter les oublis.',
    pitfall: 'N’incluez pas les paiements par carte prépayée dans le comptage physique des billets.',
  },
  {
    id: 'catalog',
    title: 'Catalogue & Commandes Boutique',
    shortDesc: 'Proposez équipements, textiles et compléments avec suivi des commandes.',
    category: 'finance',
    roles: ['admin', 'club', 'coach', 'client', 'visiteur'],
    durationMin: 2,
    icon: ShoppingBag,
    adminTarget: 'catalog',
    clientTarget: 'catalog',
    steps: [
      'Parcourez les articles par catégorie (équipements, textile, boissons…).',
      'Passez commande avec choix de quantité et mode de retrait au club.',
      'Les admins/clubs font avancer le statut : Reçue → Prête → Livrée.',
    ],
    proTip: 'Mettez en avant les packs débutants (raquette + balles) près de la saison Rentrée.',
    pitfall: 'Pensez à prévenir le membre dès qu’une commande passe en statut « Prête ».',
  },
  {
    id: 'ads',
    title: 'Publicités, Sponsors & Guide Formats',
    shortDesc: 'Consultez les campagnes actives et publiez votre annonce ou offre partenaire après validation.',
    category: 'finance',
    roles: ['admin', 'club', 'coach', 'client', 'visiteur'],
    durationMin: 2,
    icon: Megaphone,
    adminTarget: 'ads',
    clientTarget: 'ads',
    steps: [
      'Ouvrez la galerie pour visualiser les bannières actives et leurs clics.',
      'Cliquez sur « Guide dimensions & résolutions » pour préparer des visuels nets.',
      'Tout utilisateur connecté peut créer une campagne (publiée après paiement et validation admin).',
      'Cliquez sur une publicité pour ouvrir sa fiche détaillée complète.',
    ],
    proTip: 'Respectez les ratios recommandés dans le guide pour éviter tout recadrage.',
    pitfall: 'Les campagnes soumises restent en attente jusqu’à validation par l’administrateur.',
  },
  {
    id: 'prints',
    title: 'Listes Imprimables',
    shortDesc: 'Générez des feuilles d’émargement, plannings et listes papier prêts à imprimer.',
    category: 'operations',
    roles: ['admin', 'club', 'coach'],
    durationMin: 1,
    icon: Printer,
    adminTarget: 'prints',
    steps: [
      'Sélectionnez le type de document (émargement, adhérents, tournoi, extras).',
      'Filtrez par club ou discipline si besoin.',
      'Cliquez sur Imprimer / PDF pour un rendu propre format A4.',
    ],
    proTip: 'Conservez une copie papier des feuilles d’émargement pour les événements majeurs.',
    pitfall: 'Vérifiez l’orientation paysage/portrait selon la largeur du tableau.',
  },
  {
    id: 'clubs',
    title: 'Clubs, Salles & Carte Interactive',
    shortDesc: 'Administrez vos différentes adresses, logos, coordonnées GPS et horaires.',
    category: 'planning',
    roles: ['admin', 'club', 'client'],
    durationMin: 2,
    icon: Building2,
    adminTarget: 'clubs',
    clientTarget: 'clubs_map',
    steps: [
      'Consultez la fiche de chaque club (adresse, capacité, disciplines, logo).',
      'Ajustez la position GPS avec le sélecteur de lieu interactif.',
      'Les adhérents explorent tous vos clubs sur la « Carte Clubs ».',
    ],
    proTip: 'Renseignez les coordonnées exactes pour calculer les distances réelles.',
    pitfall: 'Ne supprimez jamais un club actif sans réaffecter ses membres.',
  },
  {
    id: 'map_discovery',
    title: 'Découverte Carte & Lieux',
    shortDesc: 'Recherchez des installations sportives voisines et pré-remplissez une fiche club.',
    category: 'planning',
    roles: ['admin'],
    durationMin: 2,
    icon: Compass,
    adminTarget: 'map_discovery',
    steps: [
      'Saisissez une ville, un quartier ou un nom de complexe sportif.',
      'Comparez les résultats affichés sur la carte.',
      'Importez les coordonnées en 1 clic vers le formulaire de création de club.',
    ],
    proTip: 'Idéal pour repérer de nouveaux partenaires Padel ou piscines lors d’une expansion.',
    pitfall: 'La recherche dépend de la disponibilité de Nominatim/Overpass ; les résultats déjà consultés restent disponibles dans le cache local.',
  },
  {
    id: 'holidays',
    title: 'Jours Fériés DZ & Calendrier',
    shortDesc: 'Anticipez les fermetures nationales et religieuses avec impact automatique sur le planning.',
    category: 'planning',
    roles: ['admin', 'club', 'coach'],
    durationMin: 1,
    icon: Flag,
    adminTarget: 'holidays',
    steps: [
      'Parcourez la liste des jours fériés officiels et événements saisonniers.',
      'Ajoutez un jour de fermeture exceptionnel propre à un club.',
      'Communiquez les horaires aménagés aux adhérents via Notifications.',
    ],
    proTip: 'Les bannières saisonnières (Ramadan, Été, Rentrée…) adaptent l’ambiance visuelle.',
    pitfall: 'Informez au moins 7 jours avant une fermeture ou un tournoi spécial.',
  },
  {
    id: 'feedback',
    title: 'Feedbacks & Avis Membres',
    shortDesc: 'Recueillez les retours terrain, notes et suggestions d’amélioration continue.',
    category: 'community',
    roles: ['admin', 'club', 'coach', 'client', 'visiteur'],
    durationMin: 1,
    icon: MessageSquarePlus,
    adminTarget: 'feedback',
    clientTarget: 'feedback',
    steps: [
      'Un membre soumet une note, un thème et un commentaire libre.',
      'Les responsables suivent les tendances et répondent rapidement.',
      'Utilisez les retours récurrents pour alimenter les votes du Labo Innovation.',
    ],
    proTip: 'Traitez en priorité les feedbacks liés au confort, à la propreté et aux horaires.',
    pitfall: 'Ne laissez pas un avis négatif sans suivi : un simple message fidélise durablement.',
  },
  {
    id: 'notifications',
    title: 'Notifications & Rappels Intelligents',
    shortDesc: 'Centralisez les alertes d’expiration, confirmations de matchs et rappels navigateur.',
    category: 'operations',
    roles: ['admin', 'club', 'coach', 'client', 'visiteur'],
    durationMin: 1,
    icon: Bell,
    adminTarget: 'notifications',
    clientTarget: 'notifications',
    steps: [
      'Ouvrez la cloche ou l’onglet Notifications pour lire les alertes récentes.',
      'Activez les rappels intelligents pour ne manquer aucune échéance.',
      'Marquez les éléments lus pour garder le compteur clair.',
    ],
    proTip: 'Le badge rouge sur le menu mobile vous indique immédiatement le nombre d’alertes non lues.',
    pitfall: 'Sur certains navigateurs mobiles, il faut autoriser explicitement les notifications.',
  },
  {
    id: 'profile',
    title: 'Profil, Statut & Connexion Cloud',
    shortDesc: 'Gérez votre profil privé, vos disciplines multiples et votre statut (Visiteur, Adhérent, Coach, Club).',
    category: 'operations',
    roles: ['admin', 'club', 'coach', 'client', 'visiteur'],
    durationMin: 2,
    icon: UserCog,
    adminTarget: 'profile',
    clientTarget: 'profile',
    steps: [
      'Ouvrez Profil & Statut pour modifier votre photo, vos coordonnées privées et vos disciplines.',
      'Utilisez l’assistant de statut pour demander un accès Adhérent, Coach ou Club.',
      'Connectez votre compte Google/Cloud pour synchroniser vos données en sécurité.',
    ],
    proTip: 'Tout utilisateur connecté peut publier des annonces et offres partenaires sans statut spécial.',
    pitfall: 'Les modifications de coordonnées privées restent isolées et invisibles du public.',
  },
  {
    id: 'coach_hub',
    title: 'Recrutement, Stages & Masterclasses',
    shortDesc: 'Publiez ou rejoignez des offres de coaching, stages et collaborations clubs–coachs.',
    category: 'planning',
    roles: ['admin', 'club', 'coach'],
    durationMin: 2,
    icon: UsersRound,
    adminTarget: 'coach_hub',
    steps: [
      'Les clubs publient leurs besoins en coachs ou leurs stages à venir.',
      'Les coachs consultent les offres et postulent en précisant leurs disciplines.',
      'Suivez l’avancement des candidatures et validations directement depuis le hub.',
    ],
    proTip: 'Un profil coach avec photo réelle et disciplines claires accélère l’acceptation.',
    pitfall: 'Évitez de postuler sans renseigner vos disponibilités ou votre zone géographique.',
  },
  {
    id: 'governance',
    title: 'Gouvernance, Rôles & Validations',
    shortDesc: 'Validez les demandes de rôles (Adhérent, Coach, Club), auditez les accès et pilotez les permissions.',
    category: 'operations',
    roles: ['admin'],
    durationMin: 2,
    icon: ShieldCheck,
    adminTarget: 'governance',
    steps: [
      'Consultez les demandes en attente dans l’onglet Gouvernance ou via la cloche d’en-tête.',
      'Vérifiez l’identité, le club rattaché et les pièces justificatives avant d’approuver.',
      'Attribuez ou révoquez un rôle ; le changement est reflété immédiatement pour l’utilisateur.',
    ],
    proTip: 'Utilisez le journal d’audit fondateur pour tracer chaque décision sensible.',
    pitfall: 'Ne validez jamais une demande Club sans vérifier que l’e-mail correspond bien au gérant.',
  },
  {
    id: 'settings',
    title: 'Paramètres, Sync Auto & Sauvegardes',
    shortDesc: 'Configurez l’organisation, la synchronisation silencieuse en arrière-plan et l’import/export JSON.',
    category: 'operations',
    roles: ['admin'],
    durationMin: 2,
    icon: Settings,
    adminTarget: 'settings',
    steps: [
      'Personnalisez le nom de l’organisation, la devise et les options visuelles.',
      'Exportez régulièrement une sauvegarde JSON complète de la base locale.',
      'Restaurez une sauvegarde ou réinitialisez les données démo si besoin.',
      'Les actions réalisées sans réseau sont sauvegardées et synchronisées automatiquement au retour de la connexion.',
    ],
    proTip: 'PulseClub est une PWA installable qui continue de tourner même sans Internet.',
    pitfall: 'Une réinitialisation efface vos saisies locales : exportez d’abord une sauvegarde.',
  },
  {
    id: 'innovation_v1',
    title: 'Labo Innovation (16 expériences v1)',
    shortDesc: 'Éco-Watts, Pactes binômes, Chimie duo, Carte corporelle, Capsules, Terrains Flash…',
    category: 'innovation',
    roles: ['admin', 'client'],
    durationMin: 4,
    icon: Sparkles,
    adminTarget: 'innovation',
    clientTarget: 'innovation',
    steps: [
      'Éco-Watts & Pactes : loguez vos watts verts et engagez-vous avec un binôme.',
      'Chimie Duo & Récup. : trouvez votre partenaire idéal et cochez vos courbatures par zone.',
      'Capsule Temporelle & Règle Mutante : scellez un objectif 90/180j et tirez une règle fun.',
      'Terrains Flash & Audio 3D : réservez un créneau minute et écoutez le coach stéréo.',
      'Matchmaking, Chrono Live, Plan des terrains, PR Wrapped, Passeport et Heatmap Happy Hour.',
    ],
    proTip: 'Utilisez le Radar de rétention (côté staff) pour relancer les membres en baisse de rythme.',
    pitfall: 'Pour le coach sonore 3D, portez impérativement des écouteurs stéréo gauche/droite.',
  },
  {
    id: 'innovation_v2',
    title: 'Labo Futur v2 (4 premières mondiales)',
    shortDesc: 'Bourse du Temps, Météo Biométrique, Troc A→B→C et Relais Fantôme Asynchrone.',
    category: 'innovation',
    roles: ['admin', 'client'],
    durationMin: 4,
    icon: Rocket,
    adminTarget: 'innovation',
    clientTarget: 'innovation',
    steps: [
      'Bourse du Temps : cédez des minutes non utilisées et simulez l’enchère hollandaise inversée.',
      'Météo Biométrique : partagez votre humeur pour adapter BPM musique, éclairage Kelvin et bulle zen.',
      'Troc de Talents : publiez une compétence offerte/cherchée et verrouillez une boucle triangulaire A→B→C.',
      'Relais Fantôme : défiez l’ombre d’un coéquipier en direct avec Sprint Boost et enregistrez votre courbe.',
      'Concepts Moonshot : votez pour les 6 prochaines innovations ou proposez la vôtre !',
    ],
    proTip: 'Testez une boucle triangulaire Padel → Yoga → Natation déjà prête dans Troc de Talents.',
    pitfall: 'Toutes les créations du Labo Futur v2 sont sauvegardées localement sur votre navigateur.',
  },
  {
    id: 'breath_bank_tuto',
    title: 'Banque de Souffle Collective',
    shortDesc: 'Cohérence cardiaque guidée qui alimente le réservoir calme de votre club.',
    category: 'innovation',
    roles: ['admin', 'client'],
    durationMin: 2,
    icon: Wind,
    adminTarget: 'innovation',
    clientTarget: 'innovation',
    steps: [
      'Ouvrez le Labo Innovation puis sélectionnez l’onglet « Souffle Collectif ».',
      'Choisissez votre protocole : 5-5 Cohérence, 4-7-8 Anti-stress ou 4-4-4-4 Box.',
      'Lancez la respiration et suivez l’anneau animé Inspire / Retiens / Expire.',
      'Appuyez sur « Verser à la banque » après au moins 5 secondes pour faire avancer l’objectif collectif.',
    ],
    proTip: 'Le protocole 4-7-8 est idéal juste après une séance intense de CrossFit ou de Boxe.',
    pitfall: 'Sur téléphone, la vibration haptique de fin fonctionne uniquement si le mode silencieux vibreur est actif.',
  },
  {
    id: 'fair_price_tuto',
    title: 'Tarif Équitable Dynamique (Anti-surge)',
    shortDesc: 'Plus vous accompagnez débutants ou seniors, plus le tarif de votre séance baisse.',
    category: 'innovation',
    roles: ['admin', 'client'],
    durationMin: 2,
    icon: Scale,
    adminTarget: 'innovation',
    clientTarget: 'innovation',
    steps: [
      'Ouvrez « Tarif Équitable » dans le Labo Innovation.',
      'Indiquez le prix normal du créneau et le type de partenaire accompagné (Débutant, Senior, Étudiant, Duo mixte).',
      'Activez si applicable les heures creuses solidaires ou le statut préférentiel.',
      'Vérifiez le détail transparent des remises puis validez votre créneau solidaire.',
    ],
    proTip: 'La remise cumulée est automatiquement plafonnée à -45% pour protéger l’équilibre du club.',
    pitfall: 'N’oubliez pas de renseigner le prix réel de base avant de simuler la réduction.',
  },
  {
    id: 'symphony_tuto',
    title: 'Symphonie Sonore du Club (Audio Live)',
    shortDesc: 'Générez et écoutez une ambiance audio unique accordée au rythme de votre salle.',
    category: 'innovation',
    roles: ['admin', 'client'],
    durationMin: 2,
    icon: AudioWaveform,
    adminTarget: 'innovation',
    clientTarget: 'innovation',
    steps: [
      'Rendez-vous sur « Symphonie Club » dans le Labo Innovation.',
      'Sélectionnez le club et une ambiance : Flow Zen, Focus Padel ou Cardio Pulse.',
      'Ajustez le curseur de volume ambiant et cliquez sur « Écouter la symphonie ».',
      'Enregistrez vos combinaisons préférées dans vos Signatures sonores archivées.',
    ],
    proTip: '100% généré localement dans votre navigateur : aucun streaming ni connexion requise.',
    pitfall: 'Pensez à arrêter la lecture audio avant de lancer une autre app musicale sur mobile.',
  },
  {
    id: 'karma_tuto',
    title: 'Registre Karma & Fair-Play',
    shortDesc: 'Récompensez les beaux gestes entre membres avec vos jetons Karma hebdomadaires.',
    category: 'innovation',
    roles: ['admin', 'client'],
    durationMin: 2,
    icon: Heart,
    adminTarget: 'innovation',
    clientTarget: 'innovation',
    steps: [
      'Ouvrez « Karma Fair-Play » dans le Labo Innovation.',
      'Choisissez le membre à remercier et le motif (Prêt matériel, Encouragement, Fair-Play, Rangement).',
      'Ajoutez un court message personnel et envoyez votre jeton Karma.',
      'Suivez le classement positif des Ambassadeurs Fair-Play et le Mur des beaux gestes.',
    ],
    proTip: 'Un club qui valorise le Fair-Play réduit naturellement les conflits sur les terrains.',
    pitfall: 'Vous disposez d’un budget limité de jetons : utilisez-les pour les gestes vraiment marquants.',
  },
  {
    id: 'silent_beacon_tuto',
    title: 'Balise Silence Social (Nouveau v4)',
    shortDesc: 'Indiquez en un tap si vous voulez rester dans votre bulle ou être rejoint, sans chat intrusif.',
    category: 'innovation',
    roles: ['admin', 'client'],
    durationMin: 2,
    icon: Radio,
    adminTarget: 'innovation',
    clientTarget: 'innovation',
    steps: [
      'Ouvrez « Silence Social » dans le Labo Innovation.',
      'Choisissez votre mode : Bulle Zen, Cherche spotter, Ouvert au duo ou Prêt à guider.',
      'Sélectionnez votre club, votre salle et la durée (30, 60 ou 90 min).',
      'Activez votre balise ou envoyez un « Signe muet » à un membre disponible.',
    ],
    proTip: 'Le mode « Bulle Zen » masque le bouton de contact pour préserver votre concentration.',
    pitfall: 'Pensez à choisir la bonne zone (plateau, court ou studio) pour être facilement repéré.',
  },
  {
    id: 'trust_vault_tuto',
    title: 'Coffre de Prêt Mutuel (Nouveau v4)',
    shortDesc: 'Prêtez et empruntez du petit matériel sportif entre membres sans caution via code casier.',
    category: 'innovation',
    roles: ['admin', 'client'],
    durationMin: 2,
    icon: ShieldCheck,
    adminTarget: 'innovation',
    clientTarget: 'innovation',
    steps: [
      'Accédez à « Coffre Confiance » dans le Labo Innovation.',
      'Déposez un objet oubliable (magnésie, balles, corde, rouleau) avec sa catégorie.',
      'Utilisez le code casier à 4 chiffres généré pour emprunter un équipement disponible.',
      'Cliquez sur « Marquer rendu » après usage pour renouveler le code et monter l’indice.',
    ],
    proTip: 'Chaque retour validé renforce l’indice de confiance collectif et régénère le code.',
    pitfall: 'Évitez de laisser un objet en statut « Emprunté » après l’avoir remis en casier.',
  },
  {
    id: 'golden_window_tuto',
    title: 'Fenêtre d’Or Circadienne (Nouveau v4)',
    shortDesc: 'Croisez votre chronotype et l’affluence réelle du club pour trouver votre créneau parfait.',
    category: 'innovation',
    roles: ['admin', 'client'],
    durationMin: 2,
    icon: Sun,
    adminTarget: 'innovation',
    clientTarget: 'innovation',
    steps: [
      'Ouvrez « Fenêtre d’Or » dans le Labo Innovation.',
      'Choisissez votre chronotype (Alouette, Équilibré ou Hibou).',
      'Ajustez vos heures de réveil et de coucher ainsi que votre club habituel.',
      'Consultez le créneau optimal sur la courbe 06h–23h puis verrouillez-le.',
    ],
    proTip: 'La courbe identifie aussi votre heure idéale de mobilité / récupération douce.',
    pitfall: 'Recalibrez vos horaires en période estivale ou lors de changements de rythme.',
  },
  {
    id: 'legacy_chain_tuto',
    title: 'Chaîne de Transmission Parrain–Recrue (Nouveau v4)',
    shortDesc: 'Suivez l’arbre de parrainage bienveillant pour intégrer durablement chaque nouveau membre.',
    category: 'innovation',
    roles: ['admin', 'client'],
    durationMin: 2,
    icon: GitBranch,
    adminTarget: 'innovation',
    clientTarget: 'innovation',
    steps: [
      'Rendez-vous sur « Transmission » dans le Labo Innovation.',
      'Saisissez le prénom du nouveau membre que vous accompagnez.',
      'Validez l’étape franchie : 1re visite guidée, Séance duo validée ou Badge transmis.',
      'Ajoutez un conseil partagé pour inspirer la suite de l’arbre communautaire.',
    ],
    proTip: 'Les nouveaux membres parrainés dès la 1re semaine restent beaucoup plus assidus.',
    pitfall: 'Complétez un court conseil concret plutôt qu’une note vide pour valoriser la transmission.',
  },
  {
    id: 'gear_life_tuto',
    title: 'Vie du Matériel & Re-Sport (Nouveau v5)',
    shortDesc: 'Suivez l’usure de vos chaussures, raquettes ou gants et offrez-leur une seconde vie.',
    category: 'innovation',
    roles: ['admin', 'client'],
    durationMin: 2,
    icon: Recycle,
    adminTarget: 'innovation',
    clientTarget: 'innovation',
    steps: [
      'Ouvrez « Vie du Matériel » dans le Labo Innovation.',
      'Ajoutez un équipement (chaussures, cordage, gants, balles) avec sa durée cible.',
      'Cliquez sur « +1 séance » après chaque entraînement pour faire évoluer la jauge.',
      'Dès 70 % d’usure, cliquez sur « Offrir seconde vie » pour le transmettre via Re-Sport.',
    ],
    proTip: 'Chaque don enregistre automatiquement 0,8 kg de déchets sportifs évités.',
    pitfall: 'N’attendez pas la blessure liée à l’usure des semelles pour surveiller votre jauge.',
  },
  {
    id: 'sensory_reset_tuto',
    title: 'Sas Sensoriel Post-Séance (Nouveau v5)',
    shortDesc: 'Rituel guidé de 3 minutes après l’effort : lumière, douche contrastée et hydratation.',
    category: 'innovation',
    roles: ['admin', 'client'],
    durationMin: 2,
    icon: MoonStar,
    adminTarget: 'innovation',
    clientTarget: 'innovation',
    steps: [
      'Rendez-vous sur « Sas Sensoriel » dans le Labo Innovation.',
      'Sélectionnez l’intensité : Douce, Intense, Compétition ou Tardive.',
      'Réglez la durée de l’effort pour calculer votre hydratation cible en ml.',
      'Lancez le minuteur de 3 minutes et cochez les 3 étapes pour valider le retour au calme.',
    ],
    proTip: 'Le mode « Tardive » évite l’eau glacée pour protéger votre endormissement.',
    pitfall: 'Buvez par petites gorgées régulières plutôt que tout le volume d’un seul coup.',
  },
  {
    id: 'friction_radar_tuto',
    title: 'Radar des Frictions Terrain (Nouveau v5)',
    shortDesc: 'Épinglez un détail gênant dans le club pour une amélioration continue visible par tous.',
    category: 'innovation',
    roles: ['admin', 'client'],
    durationMin: 2,
    icon: MapPin,
    adminTarget: 'innovation',
    clientTarget: 'innovation',
    steps: [
      'Ouvrez « Radar Frictions » dans le Labo Innovation.',
      'Sélectionnez la zone concernée (Fontaine eau, Rack Haltères, Douches, Ventilation…).',
      'Décrivez la micro-amélioration et posez votre épingle.',
      'Votez pour les épingles utiles ; le staff fait avancer le statut jusqu’à « Corrigé ».',
    ],
    proTip: 'Un vote rapide évite de créer des doublons et aide le club à prioriser.',
    pitfall: 'Restez précis (ex. numéro de douche ou court) pour accélérer l’intervention.',
  },
  {
    id: 'grace_streak_tuto',
    title: 'Série avec Jours de Grâce (Nouveau v5)',
    shortDesc: 'Gardez une constance sans culpabilité grâce à 2 jokers mensuels anti-rupture de série.',
    category: 'innovation',
    roles: ['admin', 'client'],
    durationMin: 2,
    icon: HeartHandshake,
    adminTarget: 'innovation',
    clientTarget: 'innovation',
    steps: [
      'Accédez à « Série avec Grâce » dans le Labo Innovation.',
      'Consultez votre rythme visuel sur 14 jours et vos jokers restants.',
      'Cliquez sur « Séance faite » les jours d’entraînement.',
      'En cas d’imprévu (Repos actif, Famille, Voyage, Récupération), activez un jour de grâce.',
    ],
    proTip: 'Protéger sa série réduit fortement les abandons après une semaine chargée.',
    pitfall: 'Gardez vos 2 jokers pour les vrais imprévus afin de conserver le rythme.',
  },
  {
    id: 'shortcuts_kibo',
    title: 'Raccourcis, Recherche & Actions rapides',
    shortDesc: 'Utilisez la recherche rapide (Ctrl+K), le menu Actions rapides adapté à votre rôle et le changement de rôle depuis le tiroir.',
    category: 'operations',
    roles: ['admin', 'club', 'coach', 'client', 'visiteur'],
    durationMin: 1,
    icon: Lightbulb,
    adminTarget: 'profile',
    clientTarget: 'home',
    steps: [
      'Appuyez sur Ctrl+K (ou Cmd+K sur Mac) pour ouvrir la palette de commandes.',
      'Sur mobile, ouvrez le menu « ⋮ » (Actions rapides) : il regroupe Recherche rapide et les 4 raccourcis essentiels de votre rôle.',
      'Pour changer de rôle ou demander un accès, utilisez uniquement « Statut : … · Changer » dans le menu latéral ou votre profil.',
      'Sur mobile, utilisez la barre flottante en bas pour naviguer rapidement entre vos vues clés.',
    ],
    proTip: 'La barre d’en-tête reste épurée : tout ce qui concerne le rôle et l’aide se trouve dans le menu latéral.',
    pitfall: 'Certains raccourcis clavier nécessitent de ne pas avoir le curseur actif dans un champ texte.',
  },
];

interface GuidedTourStep {
  title: string;
  desc: string;
  badge: string;
  illustration: 'hero' | Exclude<TutorialCategory, 'all'>;
  adminTarget?: AdminView | 'organizer';
  clientTarget?: ClientView;
}

const GUIDED_TOUR_BY_ROLE: Record<Exclude<AppRole, 'extra'>, GuidedTourStep[]> = {
  visiteur: [
    {
      title: 'Bienvenue sur PulseClub',
      desc: 'Explorez les clubs actifs, les coachs, les annonces partenaires, les séances ouvertes, les tournois et les défis publics.',
      badge: 'Étape 1 / 4',
      illustration: 'hero',
      adminTarget: 'schedule',
    },
    {
      title: 'Recherche & Actions rapides visiteur',
      desc: 'Utilisez « Actions rapides » pour ouvrir instantanément la recherche, les tournois, le catalogue, les défis ou les votes.',
      badge: 'Étape 2 / 4',
      illustration: 'operations',
      adminTarget: 'tournaments',
    },
    {
      title: 'Votes, feedbacks & catalogue',
      desc: 'Parcourez les offres du catalogue, votez pour les prochaines améliorations et envoyez votre avis en quelques secondes.',
      badge: 'Étape 3 / 4',
      illustration: 'finance',
      adminTarget: 'catalog',
    },
    {
      title: 'Demander un statut (Adhérent, Coach, Club)',
      desc: 'Ouvrez le menu latéral et cliquez sur « Statut : Mode Visiteur · Changer » pour créer un profil Adhérent, Coach ou Club.',
      badge: 'Étape 4 / 4',
      illustration: 'community',
      adminTarget: 'profile',
    },
  ],
  client: [
    {
      title: 'Votre espace Adhérent & Pass QR',
      desc: 'Accédez à votre Pass QR tourniquet dynamique en un clic depuis « Actions rapides » ou le bouton « Pass » sur ordinateur.',
      badge: 'Étape 1 / 4',
      illustration: 'operations',
      clientTarget: 'home',
    },
    {
      title: 'Réservez vos séances',
      desc: 'Consultez les créneaux disponibles, inscrivez-vous en liste d’attente et suivez vos présences en direct.',
      badge: 'Étape 2 / 4',
      illustration: 'planning',
      clientTarget: 'schedule',
    },
    {
      title: 'Progressez avec Carnet, Badges & Défis',
      desc: 'Enregistrez vos records personnels (PR), débloquez vos badges XP et participez aux défis inter-clubs.',
      badge: 'Étape 3 / 4',
      illustration: 'community',
      clientTarget: 'training',
    },
    {
      title: 'Profil, dossier & changement de statut',
      desc: 'Retrouvez votre dossier médical/assurance, vos préférences et la bascule de rôle depuis votre profil ou votre compte Cloud.',
      badge: 'Étape 4 / 4',
      illustration: 'hero',
      clientTarget: 'profile',
    },
  ],
  coach: [
    {
      title: 'Vos horaires & séances à animer',
      desc: 'Consultez vos créneaux, évitez les chevauchements et ajustez la capacité de chaque séance.',
      badge: 'Étape 1 / 4',
      illustration: 'planning',
      adminTarget: 'organizer',
    },
    {
      title: 'Suivi des présences & carnet',
      desc: 'Pointez les présents/absents en un clic, notez les progrès et suivez les records (PR) de vos sportifs.',
      badge: 'Étape 2 / 4',
      illustration: 'community',
      adminTarget: 'tracking',
    },
    {
      title: 'Groupes, tournois & stages',
      desc: 'Animez vos groupes par niveau, saisissez les scores de tournois et postulez aux offres clubs depuis le Hub.',
      badge: 'Étape 3 / 4',
      illustration: 'hero',
      adminTarget: 'groups',
    },
    {
      title: 'Actions rapides & changement de rôle',
      desc: 'Utilisez « Actions rapides » pour accéder à Horaires, Suivi, Carnet et Groupes, et changez de rôle dans le menu latéral.',
      badge: 'Étape 4 / 4',
      illustration: 'operations',
      adminTarget: 'profile',
    },
  ],
  club: [
    {
      title: 'Pilotez votre salle & vos coachs',
      desc: 'Organisez les horaires hebdomadaires, affectez vos coachs et évitez les conflits de salle automatiquement.',
      badge: 'Étape 1 / 4',
      illustration: 'planning',
      adminTarget: 'organizer',
    },
    {
      title: 'Accueil Kiosque QR & adhérents',
      desc: 'Lancez le Mode Kiosque pour scanner les entrées en 1 seconde et suivez les abonnements depuis Adhérents.',
      badge: 'Étape 2 / 4',
      illustration: 'operations',
      adminTarget: 'kiosk',
    },
    {
      title: 'Caisse & Rapport Z du jour',
      desc: 'Encaissez les extras, vérifiez le tiroir et archivez votre clôture Z datée chaque soir.',
      badge: 'Étape 3 / 4',
      illustration: 'finance',
      adminTarget: 'cash_register',
    },
    {
      title: 'Actions rapides & changement de rôle',
      desc: 'Utilisez « Actions rapides » pour Kiosque QR, Adhérents, Horaires et Caisse & Z, et changez de rôle depuis le menu latéral.',
      badge: 'Étape 4 / 4',
      illustration: 'hero',
      adminTarget: 'profile',
    },
  ],
  admin: [
    {
      title: 'Pilotage multi-clubs & KPI',
      desc: 'Visualisez la santé globale du réseau, les alertes prioritaires et les performances de chaque club.',
      badge: 'Étape 1 / 5',
      illustration: 'hero',
      adminTarget: 'dashboard',
    },
    {
      title: 'Gouvernance, Rôles & Validations',
      desc: 'Approuvez les demandes Adhérent, Coach et Club, gérez les permissions et tracez chaque action sensible.',
      badge: 'Étape 2 / 5',
      illustration: 'operations',
      adminTarget: 'governance',
    },
    {
      title: 'Horaires, Kiosque & Adhérents',
      desc: 'Supervisez la planification des clubs, le scan d’entrée Kiosque QR et les dossiers d’inscription.',
      badge: 'Étape 3 / 5',
      illustration: 'planning',
      adminTarget: 'organizer',
    },
    {
      title: 'Paiements, Caisse & Rapport Z',
      desc: 'Contrôlez les encaissements espèces et cartes prépayées, puis validez les clôtures journalières.',
      badge: 'Étape 4 / 5',
      illustration: 'finance',
      adminTarget: 'cash_register',
    },
    {
      title: 'Labo Innovation & Tutoriels par rôle',
      desc: 'Explorez les modules expérimentaux et utilisez le filtre de rôle pour vérifier le guide vu par chaque profil.',
      badge: 'Étape 5 / 5',
      illustration: 'innovation',
      adminTarget: 'innovation',
    },
  ],
};

interface TutorialProgress {
  completedSteps: Record<string, number[]>;
}

function loadProgress(): TutorialProgress {
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as TutorialProgress;
      if (parsed && parsed.completedSteps) return parsed;
    }
  } catch {
    // ignore
  }
  return { completedSteps: {} };
}

function saveProgress(p: TutorialProgress): void {
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
  } catch {
    // ignore
  }
}

interface TutorialHubViewProps {
  role: AppRole;
  onNavigateAdmin?: (view: AdminView | 'organizer') => void;
  onNavigateClient?: (view: ClientView) => void;
}

export function TutorialHubView({
  role,
  onNavigateAdmin,
  onNavigateClient,
}: TutorialHubViewProps) {
  const { t } = useI18n();
  const activeRole = normalizeActiveRole(role);
  const roleTourSteps = GUIDED_TOUR_BY_ROLE[activeRole];

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<TutorialCategory>('all');
  const [roleFilter, setRoleFilter] = useState<'all' | AppRole>(activeRole);
  const [expandedId, setExpandedId] = useState<string>(
    () => TUTORIALS.find((entry) => entry.roles.includes(activeRole))?.id || TUTORIALS[0].id
  );
  const [progress, setProgress] = useState<TutorialProgress>(() => loadProgress());
  const [tourOpen, setTourOpen] = useState(false);
  const [tourIndex, setTourIndex] = useState(0);

  // Re-align default role filter, expanded card, and tour index when the active role changes.
  useEffect(() => {
    setRoleFilter(activeRole);
    setCategory('all');
    setTourIndex(0);
    setExpandedId(
      TUTORIALS.find((entry) => entry.roles.includes(activeRole))?.id || TUTORIALS[0].id
    );
  }, [activeRole]);

  const roleTutorials = useMemo(
    () => TUTORIALS.filter((entry) => entry.roles.includes(activeRole)),
    [activeRole]
  );

  const visibleCategories = useMemo(() => {
    const scope =
      roleFilter === 'all'
        ? activeRole === 'admin'
          ? TUTORIALS
          : TUTORIALS.filter((entry) => entry.roles.includes(activeRole) || !entry.roles.every((r) => r === 'admin'))
        : TUTORIALS.filter((entry) => entry.roles.includes(roleFilter));
    const cats = new Set<TutorialCategory>(['all']);
    scope.forEach((entry) => cats.add(entry.category));
    return (Object.keys(CATEGORY_LABELS) as TutorialCategory[]).filter((cat) => cats.has(cat));
  }, [roleFilter, activeRole]);

  const filtered = useMemo(() => {
    const base = TUTORIALS.filter((entry) => {
      if (category !== 'all' && entry.category !== category) return false;
      if (roleFilter === 'all') {
        if (activeRole !== 'admin' && entry.roles.every((r) => r === 'admin')) return false;
      } else if (!entry.roles.includes(roleFilter)) {
        return false;
      }
      return true;
    });

    if (!query.trim()) return base;

    return fuzzyFilterByFields(
      base,
      query,
      (entry) => ({
        title: `${entry.title} ${t(entry.title)}`,
        shortDesc: `${entry.shortDesc} ${t(entry.shortDesc)}`,
        steps: entry.steps.map((s) => `${s} ${t(s)}`).join(' '),
        proTip: `${entry.proTip} ${t(entry.proTip)}`,
      }),
      { boost: { title: 4, shortDesc: 2, proTip: 1.5, steps: 1 } }
    );
  }, [query, category, roleFilter, activeRole, t]);

  const masteredCount = useMemo(() => {
    return roleTutorials.filter((entry) => {
      const done = progress.completedSteps[entry.id] || [];
      return done.length >= entry.steps.length;
    }).length;
  }, [progress, roleTutorials]);

  const totalPct = roleTutorials.length
    ? Math.round((masteredCount / roleTutorials.length) * 100)
    : 0;

  const toggleStep = (tutorialId: string, stepIdx: number) => {
    setProgress((prev) => {
      const cur = prev.completedSteps[tutorialId] || [];
      const exists = cur.includes(stepIdx);
      const nextList = exists ? cur.filter((x) => x !== stepIdx) : [...cur, stepIdx];
      const next: TutorialProgress = {
        completedSteps: { ...prev.completedSteps, [tutorialId]: nextList },
      };
      saveProgress(next);
      return next;
    });
  };

  const markAllDone = (entry: TutorialEntry) => {
    setProgress((prev) => {
      const next: TutorialProgress = {
        completedSteps: {
          ...prev.completedSteps,
          [entry.id]: entry.steps.map((_, i) => i),
        },
      };
      saveProgress(next);
      return next;
    });
  };

  const resetProgress = () => {
    const empty: TutorialProgress = { completedSteps: {} };
    setProgress(empty);
    saveProgress(empty);
  };

  const canOpenDirectly = (entry: TutorialEntry) => {
    if (activeRole === 'client') return Boolean(entry.clientTarget && onNavigateClient);
    return Boolean(
      entry.adminTarget &&
        onNavigateAdmin &&
        isWorkspaceViewAllowed(activeRole, entry.adminTarget)
    );
  };

  const openFeature = (entry: TutorialEntry) => {
    if (activeRole === 'client') {
      if (entry.clientTarget && onNavigateClient) {
        onNavigateClient(entry.clientTarget);
      }
      return;
    }
    if (
      entry.adminTarget &&
      onNavigateAdmin &&
      isWorkspaceViewAllowed(activeRole, entry.adminTarget)
    ) {
      onNavigateAdmin(entry.adminTarget);
    }
  };

  const activeTourStep = roleTourSteps[Math.min(tourIndex, roleTourSteps.length - 1)];
  const canOpenTourStep =
    activeRole === 'client'
      ? Boolean(activeTourStep.clientTarget && onNavigateClient)
      : Boolean(
          activeTourStep.adminTarget &&
            onNavigateAdmin &&
            isWorkspaceViewAllowed(activeRole, activeTourStep.adminTarget)
        );

  const openTourStep = () => {
    if (activeRole === 'client') {
      if (activeTourStep.clientTarget && onNavigateClient) {
        onNavigateClient(activeTourStep.clientTarget);
        setTourOpen(false);
      }
      return;
    }
    if (
      activeTourStep.adminTarget &&
      onNavigateAdmin &&
      isWorkspaceViewAllowed(activeRole, activeTourStep.adminTarget)
    ) {
      onNavigateAdmin(activeTourStep.adminTarget);
      setTourOpen(false);
    }
  };

  const selectableRoleFilterOptions: ('all' | AppRole)[] =
    activeRole === 'admin'
      ? ['admin', 'club', 'coach', 'client', 'visiteur', 'all']
      : [activeRole, 'all', ...(['visiteur', 'client', 'coach', 'club'] as AppRole[]).filter((r) => r !== activeRole)];

  const categoryCounts = useMemo(() => {
    const scope =
      roleFilter === 'all'
        ? activeRole === 'admin'
          ? TUTORIALS
          : TUTORIALS.filter(
              (entry) => entry.roles.includes(activeRole) || !entry.roles.every((r) => r === 'admin')
            )
        : TUTORIALS.filter((entry) => entry.roles.includes(roleFilter));
    const counts: Record<TutorialCategory, number> = {
      all: scope.length,
      operations: 0,
      planning: 0,
      community: 0,
      finance: 0,
      innovation: 0,
    };
    scope.forEach((entry) => {
      counts[entry.category] += 1;
    });
    return counts;
  }, [roleFilter, activeRole]);

  const ringRadius = 32;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - totalPct / 100);

  return (
    <div className="space-y-6">
      {/* Illustrated Hero Academy Banner with Animated Figurines & Progress Ring */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-3xl border border-[#073E46]/10 bg-gradient-to-br from-[#073E46] via-[#0B5A65] to-[#1398A3] p-5 sm:p-7 text-white shadow-lg"
      >
        <div className="relative grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="space-y-3 lg:col-span-7 min-w-0">
            <p className="inline-flex items-center gap-2 text-xs font-bold text-[#FFD5B0]">
              <GraduationCap className="h-4 w-4 text-[#F88324] shrink-0" />
              <span>{t('Académie PulseClub · Guide par rôle')}</span>
              <span aria-hidden="true">·</span>
              <span className="text-white">{t(ROLE_LABELS[activeRole])}</span>
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight text-balance">
              {t('Tutoriel interactif adapté à votre rôle')}
            </h2>
            <p className="text-sm leading-relaxed text-white/85 max-w-xl">
              {t(
                'Fiches pratiques alignées sur l’interface actuelle : raccourcis Actions rapides, changement de rôle dans le menu latéral et synchronisation silencieuse en arrière-plan.'
              )}
            </p>

            {/* Progress Ring + Action Row */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => {
                  setTourIndex(0);
                  setTourOpen(true);
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#F88324] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#073E46] shadow-md hover:bg-[#FA9D52] transition-colors cursor-pointer"
              >
                <Play className="h-4 w-4 shrink-0" />
                <span>{t('Lancer le tour guidé de mon rôle')}</span>
              </motion.button>

              <button
                type="button"
                onClick={resetProgress}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                <span>{t('Réinitialiser ma progression')}</span>
              </button>
            </div>
          </div>

          {/* Right side: Animated Figurine Centerpiece + Live SVG Progress Ring */}
          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-center gap-4 min-w-0">
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              className="relative w-full max-w-[340px] aspect-[16/10] overflow-hidden rounded-2xl bg-[#FAF5EB] border border-white/25 shadow-xl"
            >
              <img
                src={tutoHeroFigurines}
                alt={t('Académie PulseClub · Guide par rôle')}
                className="h-full w-full object-cover object-center scale-[1.09]"
              />
            </motion.div>

            <div className="flex w-full max-w-[340px] items-center gap-3.5 rounded-2xl bg-white/12 border border-white/15 px-4 py-3 backdrop-blur-sm">
              <div className="relative h-16 w-16 shrink-0">
                <svg className="h-16 w-16 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
                  <circle
                    cx="40"
                    cy="40"
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth="7"
                  />
                  <motion.circle
                    cx="40"
                    cy="40"
                    r={ringRadius}
                    fill="none"
                    stroke="#F88324"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    initial={{ strokeDashoffset: ringCircumference }}
                    animate={{ strokeDashoffset: ringOffset }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-sm font-extrabold text-white tabular-nums">
                  {totalPct}%
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white/80 truncate">
                  {t('Progression de votre rôle')}
                </p>
                <p className="text-lg font-extrabold text-white tabular-nums leading-snug">
                  {masteredCount} / {roleTutorials.length}
                </p>
                <p className="text-[11px] text-[#FFD5B0] font-semibold truncate">
                  {t(ROLE_LABELS[activeRole])}
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Search + Role Selector + Illustrated Figurine Category Widgets */}
      <div className="space-y-4">
        <div className="rounded-2xl border border-[#073E46]/10 bg-white p-3.5 shadow-sm">
          <div className="grid gap-2.5 md:grid-cols-3">
            <div className="relative md:col-span-2">
              <Search className="h-4 w-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label={t('Rechercher dans le centre d’aide')}
                placeholder={t('Rechercher un tutoriel (ex: planning, QR, tournoi, caisse…)')}
                className="field-input ps-10 min-h-[44px] text-sm"
              />
            </div>
            <select
              value={roleFilter}
              aria-label={t('Filtrer les tutoriels par rôle')}
              onChange={(e) => {
                const next = e.target.value as 'all' | AppRole;
                setRoleFilter(next);
                setCategory('all');
              }}
              className="field-select min-h-[44px] text-sm"
            >
              {selectableRoleFilterOptions.map((r) => (
                <option key={r} value={r}>
                  {t(ROLE_LABELS[r])}
                  {r === activeRole ? ` (${t('Mon rôle')})` : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Illustrated Category Figurine Tiles */}
        <div className="flex items-center justify-between gap-2 px-1">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold transition-colors cursor-pointer ${
              category === 'all'
                ? 'bg-[#073E46] text-white'
                : 'text-[#073E46] hover:bg-[#F4EAD7]/70'
            }`}
          >
            <span>{t('Toutes catégories')}</span>
            <span className="opacity-75 tabular-nums">· {categoryCounts.all}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {visibleCategories
            .filter((cat): cat is Exclude<TutorialCategory, 'all'> => cat !== 'all')
            .map((cat, idx) => {
              const active = category === cat;
              const accent = CATEGORY_ACCENT[cat];
              return (
                <motion.button
                  key={cat}
                  type="button"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: idx * 0.04 }}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setCategory(active ? 'all' : cat)}
                  className={`group overflow-hidden rounded-2xl border text-start transition-all cursor-pointer bg-white ${
                    active
                      ? `border-[#F88324] ring-2 ${accent.ring} shadow-md`
                      : 'border-[#073E46]/10 hover:border-[#073E46]/30 shadow-sm'
                  }`}
                >
                  <div className={`relative aspect-[4/3] w-full overflow-hidden ${accent.surface}`}>
                    <img
                      src={CATEGORY_ILLUSTRATIONS[cat]}
                      alt={t(CATEGORY_LABELS[cat])}
                      className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-2.5 space-y-0.5">
                    <p className="text-xs font-extrabold text-[#073E46] leading-snug line-clamp-1">
                      {t(CATEGORY_LABELS[cat])}
                    </p>
                    <p className="text-[11px] font-semibold text-slate-500 tabular-nums">
                      {categoryCounts[cat]}
                    </p>
                  </div>
                </motion.button>
              );
            })}
        </div>
      </div>

      {/* Animated Illustrated Tutorial Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((entry, idx) => {
          const Icon = entry.icon;
          const expanded = expandedId === entry.id;
          const doneList = progress.completedSteps[entry.id] || [];
          const stepPct = entry.steps.length
            ? Math.round((doneList.length / entry.steps.length) * 100)
            : 0;
          const isMastered = doneList.length >= entry.steps.length;
          const catAccent = CATEGORY_ACCENT[entry.category];

          return (
            <motion.div
              key={entry.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.24) }}
              className={`overflow-hidden rounded-3xl border bg-white shadow-sm transition-colors ${
                isMastered
                  ? 'border-emerald-300'
                  : expanded
                  ? 'border-[#073E46]/45'
                  : 'border-[#073E46]/10'
              }`}
            >
              <button
                type="button"
                onClick={() => setExpandedId(expanded ? '' : entry.id)}
                className="w-full p-4 sm:p-5 text-start flex items-start gap-3.5 cursor-pointer group"
              >
                {/* Illustrated Figurine Mini-Widget + Icon Overlay */}
                <div
                  className={`relative h-16 w-16 sm:h-[72px] sm:w-[72px] shrink-0 overflow-hidden rounded-2xl border border-[#073E46]/10 ${catAccent.surface}`}
                >
                  <img
                    src={CATEGORY_ILLUSTRATIONS[entry.category]}
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-110"
                  />
                  <span
                    className={`absolute bottom-1 end-1 flex h-6 w-6 items-center justify-center rounded-lg shadow-sm ${
                      isMastered
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#073E46] text-[#F88324]'
                    }`}
                  >
                    {isMastered ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <Icon className="h-3.5 w-3.5" />
                    )}
                  </span>
                </div>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-semibold text-slate-500">
                    <span className="text-[#073E46]/80">{t(CATEGORY_LABELS[entry.category])}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{entry.durationMin} min</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {doneList.length}/{entry.steps.length}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-extrabold text-[#073E46] leading-snug">
                    {t(entry.title)}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                    {t(entry.shortDesc)}
                  </p>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 pt-0">
                    <motion.div
                      initial={false}
                      animate={{ width: `${stepPct}%` }}
                      transition={{ duration: 0.3 }}
                      className={`h-full rounded-full ${isMastered ? 'bg-emerald-500' : catAccent.bar}`}
                    />
                  </div>
                </div>

                <span className="text-slate-400 mt-1 shrink-0">
                  {expanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                </span>
              </button>

              <AnimatePresence initial={false}>
                {expanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="border-t border-slate-100 px-4 sm:px-5 pb-5 pt-4 space-y-4">
                      {/* Interactive Steps checklist */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#073E46]">
                            <BookOpen className="h-3.5 w-3.5 text-[#F88324]" />
                            {t('Étapes pas-à-pas')}
                          </p>
                          {!isMastered && (
                            <button
                              type="button"
                              onClick={() => markAllDone(entry)}
                              className="text-xs font-bold text-[#B04F07] hover:underline cursor-pointer"
                            >
                              {t('Tout cocher')}
                            </button>
                          )}
                        </div>
                        {entry.steps.map((step, stepIdx) => {
                          const checked = doneList.includes(stepIdx);
                          return (
                            <motion.button
                              key={stepIdx}
                              type="button"
                              whileTap={{ scale: 0.99 }}
                              onClick={() => toggleStep(entry.id, stepIdx)}
                              className={`w-full text-start flex items-start gap-2.5 rounded-2xl border p-3 text-xs transition cursor-pointer ${
                                checked
                                  ? 'border-emerald-200 bg-emerald-50/75 text-emerald-900'
                                  : 'border-slate-200/80 bg-[#FAF5EB]/55 text-slate-700 hover:bg-[#FAF5EB]'
                              }`}
                            >
                              {checked ? (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                              ) : (
                                <Circle className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                              )}
                              <span className={checked ? 'line-through opacity-85' : ''}>
                                <strong className="tabular-nums">{stepIdx + 1}.</strong> {t(step)}
                              </span>
                            </motion.button>
                          );
                        })}
                      </div>

                      {/* Tip & Pitfall */}
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        <div className="rounded-2xl bg-[#FAF5EB] border border-[#F88324]/30 p-3 text-xs text-[#073E46]">
                          <p className="inline-flex items-center gap-1.5 font-extrabold mb-1">
                            <Lightbulb className="h-3.5 w-3.5 text-[#F88324]" />
                            {t('Astuce pro')}
                          </p>
                          <p className="leading-relaxed">{t(entry.proTip)}</p>
                        </div>
                        <div className="rounded-2xl bg-rose-50/70 border border-rose-200/70 p-3 text-xs text-rose-900">
                          <p className="inline-flex items-center gap-1.5 font-extrabold mb-1">
                            <AlertTriangle className="h-3.5 w-3.5 text-rose-500" />
                            {t('À éviter')}
                          </p>
                          <p className="leading-relaxed">{t(entry.pitfall)}</p>
                        </div>
                      </div>

                      {/* Footer: Clean unboxed role text + Open CTA */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <p className="text-[11px] font-semibold text-slate-500">
                          {entry.roles.map((r) => t(ROLE_LABELS[r])).join(' · ')}
                        </p>
                        {canOpenDirectly(entry) && (
                          <button
                            type="button"
                            onClick={() => openFeature(entry)}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#073E46] px-4 py-2 text-xs font-bold text-white hover:bg-[#0B7F8C] transition-colors cursor-pointer"
                          >
                            <ExternalLink className="h-3.5 w-3.5 text-[#F88324]" />
                            {t('Ouvrir ce module')}
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white/80 p-10 text-center space-y-3">
          <img
            src={tutoHeroFigurines}
            alt=""
            aria-hidden="true"
            className="mx-auto h-24 w-36 rounded-2xl object-cover object-center opacity-80"
          />
          <p className="text-sm text-slate-600">
            {t('Aucun tutoriel ne correspond à cette recherche. Essayez un autre mot-clé.')}
          </p>
        </div>
      )}

      {/* Role-Specific Illustrated Express Guided Tour Modal */}
      <Modal
        open={tourOpen}
        onClose={() => setTourOpen(false)}
        title={t(activeTourStep.title)}
        subtitle={t(activeTourStep.badge)}
        maxWidth="max-w-lg"
      >
        <div className="space-y-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeRole}-${tourIndex}`}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-4"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#073E46]/10 bg-[#FAF5EB]">
                <motion.img
                  src={getTourStepIllustration(activeTourStep)}
                  alt={t(activeTourStep.title)}
                  animate={{ scale: [1.04, 1.08, 1.04] }}
                  transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <p className="text-sm leading-relaxed text-slate-700">
                {t(activeTourStep.desc)}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Animated Progress Dots */}
          <div className="flex items-center gap-1.5">
            {roleTourSteps.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setTourIndex(idx)}
                aria-label={`${idx + 1} / ${roleTourSteps.length}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === tourIndex ? 'w-8 bg-[#F88324]' : 'w-2 bg-slate-200 hover:bg-slate-300'
                }`}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              disabled={tourIndex === 0}
              onClick={() => setTourIndex((i) => Math.max(0, i - 1))}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-slate-200 px-3.5 text-xs font-bold text-slate-700 disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
              {t('Précédent')}
            </button>

            <div className="flex items-center gap-2">
              {canOpenTourStep && (
                <button
                  type="button"
                  onClick={openTourStep}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-[#F4EAD7] px-3.5 text-xs font-bold text-[#073E46] hover:bg-[#E6D5B7] cursor-pointer"
                >
                  {t('Voir l’écran')}
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                </button>
              )}

              {tourIndex < roleTourSteps.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setTourIndex((i) => i + 1)}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-[#073E46] px-4 text-xs font-bold text-white hover:bg-[#0B7F8C] cursor-pointer"
                >
                  {t('Suivant')}
                  <ChevronRight className="h-4 w-4 text-[#F88324] rtl:rotate-180" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setTourOpen(false)}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  {t('Terminer')}
                  <CheckCircle2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
