import type { EnrollmentApplication, Member } from '../types/pulseclub';

export interface InsurancePlanOption {
  id: 'basique_rc' | 'confort_corporelle' | 'premium_competition';
  label: string;
  annualPriceDzd: number;
  coverageSummary: string;
  highlights: string[];
}

export const INSURANCE_PLANS: InsurancePlanOption[] = [
  {
    id: 'basique_rc',
    label: 'RC Essentielle',
    annualPriceDzd: 1200,
    coverageSummary: 'Responsabilité civile obligatoire en salle',
    highlights: ['Dommages matériels aux tiers', 'Accès entraînements réguliers', 'Attestation incluse'],
  },
  {
    id: 'confort_corporelle',
    label: 'Confort & Corporelle',
    annualPriceDzd: 2400,
    coverageSummary: 'RC + accidents corporels & frais médicaux sportifs',
    highlights: ['Frais médicaux d’urgence (plafond 150 000 DA)', 'Assistance rééducation', 'Valable multi-clubs'],
  },
  {
    id: 'premium_competition',
    label: 'Compétition Élite',
    annualPriceDzd: 3800,
    coverageSummary: 'Couverture intégrale entraînements, tournois & déplacements',
    highlights: ['Tournois officiels inter-clubs couverts', 'Plafond médical 300 000 DA', 'Indemnisation blessures sportives'],
  },
];

export interface PrivacyClause {
  id: 'dataProcessing' | 'biometricSelfie' | 'medicalInsurance' | 'clubRules';
  title: string;
  summary: string;
  detail: string;
  required: boolean;
}

export const PRIVACY_CLAUSES: PrivacyClause[] = [
  {
    id: 'dataProcessing',
    title: 'Traitement des données personnelles (Loi 18-07)',
    summary: 'Confidentialité stricte des données d’identité et de contact.',
    detail:
      'Vos données nominatives, coordonnées et historiques sportifs sont chiffrés et stockés uniquement pour la gestion de votre adhésion, de vos réservations et de la relation club. Aucune donnée n’est vendue ni cédée à des tiers non autorisés. Vous disposez d’un droit d’accès, de rectification et d’effacement auprès de la direction du club.',
    required: true,
  },
  {
    id: 'biometricSelfie',
    title: 'Vérification d’identité par selfie',
    summary: 'Contrôle visuel unique réservé à l’équipe de validation du club.',
    detail:
      'La photographie selfie capturée via le stepper sert exclusivement à confirmer la concordance entre le titulaire du dossier et la pièce d’identité déposée. Elle est accessible uniquement aux administrateurs habilités lors de la revue et pour l’édition de votre attestation officielle.',
    required: true,
  },
  {
    id: 'medicalInsurance',
    title: 'Certificat médical & police d’assurance sportive',
    summary: 'Transmission encadrée à l’assureur partenaire en cas de souscription.',
    detail:
      'Le certificat d’aptitude médicale est conservé confidentiellement à des fins de sécurité sportive et de conformité légale. En cas de souscription à une assurance RC/corporelle, les informations strictement nécessaires sont communiquées à la compagnie d’assurance pour l’émission de la police et la couverture sinistre.',
    required: true,
  },
  {
    id: 'clubRules',
    title: 'Charte éthique & règlement intérieur multi-clubs',
    summary: 'Respect des équipements, des horaires et des règles de courtoisie.',
    detail:
      'L’adhérent s’engage à respecter les consignes d’hygiène et de sécurité dans chaque salle, la bienveillance envers les autres membres et les coachs, ainsi que les conditions d’annulation de séance. Tout manquement grave peut entraîner la suspension du badge d’accès.',
    required: true,
  },
];

export interface AlgerianLawReference {
  id:
    | 'constitution'
    | 'dataProtection'
    | 'health'
    | 'childProtection'
    | 'electronicSignature'
    | 'sports'
    | 'insurance'
    | 'ecommerce'
    | 'consumer'
    | 'cybercrime'
    | 'associations';
  code: string;
  date: string;
  title: string;
  summary: string;
  detail: string;
  authority?: string;
}

export const ALGERIAN_LAWS: AlgerianLawReference[] = [
  {
    id: 'constitution',
    code: 'Constitution 2020 (Art. 46 & 47)',
    date: 'Décret présidentiel du 30 décembre 2020 (JO n° 82)',
    title: 'Inviolabilité de la vie privée et protection constitutionnelle des données personnelles',
    summary: 'Garantie suprême du respect de la vie privée, du secret des correspondances et des données à caractère personnel.',
    detail:
      'Adoptée par référendum le 1er novembre 2020 et publiée au Journal officiel n° 82 du 30 décembre 2020, la Constitution algérienne consacre aux articles 46 et 47 le droit fondamental de toute personne au respect de sa vie privée, au secret de sa correspondance et à la protection de ses données à caractère personnel lors de tout traitement.',
  },
  {
    id: 'dataProtection',
    code: 'Loi n° 18-07 & n° 25-11',
    date: '10 juin 2018 · modifiée le 24 juillet 2025',
    title: 'Protection des personnes physiques dans le traitement des données à caractère personnel',
    summary: 'Consentement exprès, sécurité, DPD/DPO, registre des traitements et droits d’accès, de rectification et d’effacement.',
    detail:
      'La loi n° 18-07 du 10 juin 2018, modifiée et complétée par la loi n° 25-11 du 24 juillet 2025, encadre la collecte, le stockage et le transfert des données personnelles en Algérie. Elle impose le consentement exprès de l’utilisateur, la désignation d’un délégué à la protection des données (DPD), la tenue d’un registre et d’un journal automatisé des opérations, ainsi que l’autorisation préalable de l’ANPDP pour tout transfert transfrontalier ou traitement sensible.',
    authority: 'ANPDP',
  },
  {
    id: 'health',
    code: 'Loi n° 18-11',
    date: '2 juillet 2018 (JO n° 46)',
    title: 'Loi relative à la santé et au secret médical',
    summary: 'Confidentialité stricte des certificats médicaux d’aptitude sportive et protection des données de santé.',
    detail:
      'La loi n° 18-11 du 2 juillet 2018 garantit le droit au respect du secret médical et la confidentialité des dossiers de santé. Les certificats médicaux d’aptitude sportive déposés sur PulseClub sont strictement réservés au contrôle réglementaire par le personnel habilité du club.',
  },
  {
    id: 'childProtection',
    code: 'Loi n° 15-12',
    date: '15 juillet 2015 (JO n° 39)',
    title: 'Protection de l’enfant',
    summary: 'Autorisation parentale obligatoire, protection renforcée des données et de l’image des adhérents mineurs.',
    detail:
      'Promulguée le 15 juillet 2015 (JO n° 39), la loi n° 15-12 assure la protection juridique et sociale de l’enfant contre toute atteinte à sa vie privée ou à son image. Toute inscription d’un adhérent mineur requiert le consentement exprès de son représentant légal et limite l’accès à ses données.',
  },
  {
    id: 'electronicSignature',
    code: 'Loi n° 15-04 & n° 26-02',
    date: '1er février 2015 · remplacée le 17 février 2026',
    title: 'Signature, certification et services de confiance pour les transactions électroniques',
    summary: 'Encadrement des consentements horodatés, justificatifs numériques et authenticité des échanges.',
    detail:
      'Initialement régis par la loi n° 15-04 du 1er février 2015 (JO n° 06) puis par la loi n° 26-02 du 17 février 2026 relative aux services de confiance pour les transactions électroniques, ces textes encadrent la valeur probante des signatures, consentements et documents numériques horodatés sur la plateforme.',
  },
  {
    id: 'sports',
    code: 'Loi n° 13-05 & Ord. n° 23-01',
    date: '23 juillet 2013 · modifiée en 2023',
    title: 'Organisation et développement des activités physiques et sportives',
    summary: 'Cadre légal des clubs sportifs, aptitude médicale, sécurité des infrastructures et lutte contre le dopage.',
    detail:
      'Régissant les clubs et structures sportives en Algérie, ce texte fixe les obligations d’encadrement qualifié, de prévention et de lutte contre la violence dans les enceintes sportives, d’exigence du certificat médical d’aptitude sportive ainsi que de respect des règles antidopage.',
  },
  {
    id: 'insurance',
    code: 'Ordonnance n° 95-07',
    date: '25 janvier 1995 · modifiée et complétée',
    title: 'Législation relative aux assurances',
    summary: 'Couverture responsabilité civile obligatoire et assurances accidents corporels pour la pratique sportive.',
    detail:
      'Texte fondamental des assurances en Algérie, encadrant les contrats de responsabilité civile et d’assurances de personnes souscrits pour les adhérents. Seules les informations strictement nécessaires à l’émission de la police et à la gestion d’un sinistre sont transmises à la compagnie d’assurance agréée.',
  },
  {
    id: 'ecommerce',
    code: 'Loi n° 18-05',
    date: '10 mai 2018',
    title: 'Commerce électronique',
    summary: 'Transparence des offres, facturation électronique, réservations en ligne sécurisées et protection de l’e-consommateur.',
    detail:
      'Encadre les transactions et réservations de services en ligne en Algérie. PulseClub respecte les obligations d’information claire sur les prix en DZD, les conditions générales, la preuve de paiement/facturation et la sécurisation des échanges électroniques.',
  },
  {
    id: 'consumer',
    code: 'Loi n° 09-03',
    date: '25 février 2009',
    title: 'Protection du consommateur et répression des fraudes',
    summary: 'Qualité, hygiène, sécurité des équipements et information loyale sur les tarifs et conditions d’annulation.',
    detail:
      'Garantit la conformité des prestations sportives, le respect des normes d’hygiène et de sécurité dans les salles, ainsi qu’une communication transparente et loyale envers les adhérents et visiteurs.',
  },
  {
    id: 'cybercrime',
    code: 'Loi n° 09-04',
    date: '5 août 2009',
    title: 'Prévention et lutte contre les infractions liées aux TIC',
    summary: 'Protection contre les accès non autorisés, intégrité des données et journalisation de sécurité.',
    detail:
      'Fixe les règles particulières de prévention et de répression des atteintes aux systèmes automatisés de traitement de données. Les accès aux dossiers sensibles et aux justificatifs sur PulseClub sont contrôlés par rôle et journalisés.',
  },
  {
    id: 'associations',
    code: 'Loi n° 12-06',
    date: '12 janvier 2012',
    title: 'Loi relative aux associations',
    summary: 'Gouvernance transparente des associations et clubs sportifs amateurs et protection du registre des membres.',
    detail:
      'Définit les conditions de création, d’organisation et de fonctionnement des associations en Algérie, y compris les clubs sportifs amateurs, en garantissant la transparence administrative et la confidentialité des registres d’adhérents.',
  },
];

export const DOC_SLOTS = [
  {
    kind: 'identite' as const,
    label: 'Pièce d’identité (CNI / Passeport)',
    description: 'Recto-verso lisible (PDF, JPG ou PNG)',
    required: true,
  },
  {
    kind: 'medical' as const,
    label: 'Certificat médical d’aptitude',
    description: 'Daté de moins de 3 mois',
    required: true,
  },
  {
    kind: 'photo' as const,
    label: 'Photo d’identité récente',
    description: 'Fond clair pour badge et attestation',
    required: true,
  },
  {
    kind: 'residence_assurance' as const,
    label: 'Justificatif résidence / ancienne assurance',
    description: 'Optionnel — accélère la validation',
    required: false,
  },
];

/**
 * Provides initial realistic enrollment dossiers derived from seeded members
 * when an existing local DB has not yet stored `enrollments`.
 */
export function buildDefaultEnrollments(members: Member[]): EnrollmentApplication[] {
  const first = members[0];
  const second = members[1];
  const third = members[2];
  const results: EnrollmentApplication[] = [];

  if (first) {
    results.push({
      id: 'enr-seed-1',
      referenceCode: 'INS-2026-0101',
      memberId: first.id,
      fullName: first.fullName,
      email: first.email,
      phone: first.phone,
      birthDate: '1997-04-12',
      age: first.age || 28,
      gender: first.gender || 'homme',
      emergencyContact: first.emergencyContact,
      clubId: first.clubId,
      disciplines: first.disciplines,
      planType: first.planType,
      insuranceIncluded: true,
      insurancePlan: 'premium_competition',
      insurancePolicyNumber: 'ASS-DZ-2026-88412',
      documents: [
        {
          kind: 'identite',
          label: 'Pièce d’identité (CNI / Passeport)',
          fileName: 'cni_recto_verso.pdf',
          fileSizeKb: 420,
          mimeType: 'application/pdf',
          uploadedAt: '2026-02-02T09:15:00.000Z',
        },
        {
          kind: 'medical',
          label: 'Certificat médical d’aptitude',
          fileName: 'certificat_medical_sport.pdf',
          fileSizeKb: 280,
          mimeType: 'application/pdf',
          uploadedAt: '2026-02-02T09:16:00.000Z',
        },
        {
          kind: 'photo',
          label: 'Photo d’identité récente',
          fileName: 'portrait_badge.jpg',
          fileSizeKb: 165,
          mimeType: 'image/jpeg',
          uploadedAt: '2026-02-02T09:17:00.000Z',
        },
      ],
      selfieVerifiedAt: '2026-02-02T09:20:00.000Z',
      selfieMethod: 'camera',
      privacyConsents: {
        dataProcessing: true,
        biometricSelfie: true,
        medicalInsurance: true,
        clubRules: true,
        acceptedAt: '2026-02-02T09:21:00.000Z',
      },
      status: 'valide',
      submittedAt: '2026-02-02T09:22:00.000Z',
      reviewedAt: '2026-02-02T14:05:00.000Z',
      reviewedBy: 'Amira Benali',
      attestationNumber: 'ATT-DZ-2026-00418',
    });
  }

  if (second) {
    results.push({
      id: 'enr-seed-2',
      referenceCode: 'INS-2026-0102',
      memberId: second.id,
      fullName: second.fullName,
      email: second.email,
      phone: second.phone,
      birthDate: '1999-09-24',
      age: second.age || 26,
      gender: second.gender || 'femme',
      emergencyContact: second.emergencyContact,
      clubId: second.clubId,
      disciplines: second.disciplines,
      planType: second.planType,
      insuranceIncluded: true,
      insurancePlan: 'confort_corporelle',
      insurancePolicyNumber: 'ASS-DZ-2026-88495',
      documents: [
        {
          kind: 'identite',
          label: 'Pièce d’identité (CNI / Passeport)',
          fileName: 'passeport_scan.jpg',
          fileSizeKb: 512,
          mimeType: 'image/jpeg',
          uploadedAt: '2026-02-14T11:10:00.000Z',
        },
        {
          kind: 'medical',
          label: 'Certificat médical d’aptitude',
          fileName: 'certif_med_fev.pdf',
          fileSizeKb: 310,
          mimeType: 'application/pdf',
          uploadedAt: '2026-02-14T11:11:00.000Z',
        },
      ],
      selfieVerifiedAt: '2026-02-14T11:14:00.000Z',
      selfieMethod: 'upload',
      privacyConsents: {
        dataProcessing: true,
        biometricSelfie: true,
        medicalInsurance: true,
        clubRules: true,
        acceptedAt: '2026-02-14T11:15:00.000Z',
      },
      status: 'en_attente',
      submittedAt: '2026-02-14T11:16:00.000Z',
    });
  }

  if (third) {
    results.push({
      id: 'enr-seed-3',
      referenceCode: 'INS-2026-0103',
      memberId: third.id,
      fullName: third.fullName,
      email: third.email,
      phone: third.phone,
      birthDate: '1993-01-19',
      age: third.age || 33,
      gender: third.gender || 'homme',
      emergencyContact: third.emergencyContact,
      clubId: third.clubId,
      disciplines: third.disciplines,
      planType: third.planType,
      insuranceIncluded: true,
      insurancePlan: 'basique_rc',
      insurancePolicyNumber: 'ASS-DZ-2026-88510',
      documents: [
        {
          kind: 'identite',
          label: 'Pièce d’identité (CNI / Passeport)',
          fileName: 'cni_biometrique.jpg',
          fileSizeKb: 380,
          mimeType: 'image/jpeg',
          uploadedAt: '2026-02-10T16:30:00.000Z',
        },
        {
          kind: 'medical',
          label: 'Certificat médical d’aptitude',
          fileName: 'aptitude_sportive.pdf',
          fileSizeKb: 245,
          mimeType: 'application/pdf',
          uploadedAt: '2026-02-10T16:31:00.000Z',
        },
        {
          kind: 'photo',
          label: 'Photo d’identité récente',
          fileName: 'photo_identite.png',
          fileSizeKb: 195,
          mimeType: 'image/png',
          uploadedAt: '2026-02-10T16:32:00.000Z',
        },
      ],
      selfieVerifiedAt: '2026-02-10T16:35:00.000Z',
      selfieMethod: 'camera',
      privacyConsents: {
        dataProcessing: true,
        biometricSelfie: true,
        medicalInsurance: true,
        clubRules: true,
        acceptedAt: '2026-02-10T16:36:00.000Z',
      },
      status: 'en_revue',
      submittedAt: '2026-02-10T16:36:30.000Z',
    });
  }

  return results;
}
