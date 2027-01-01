import type { TranslationTriplet } from './types';

/**
 * Role-aligned tutorial, guided tour, and help center translations
 * covering Arabic (ar), English (en), Spanish (es), and Simplified Chinese (zh).
 * Every phrase in this dictionary matches the latest UI (role-based Actions rapides,
 * drawer role switcher, silent background sync, governance & coach_hub modules).
 */
export const TUTORIAL_ROLE_ALIGNED_DICT: Record<string, TranslationTriplet> = {
  // --- Hero & Role-aligned headers ---
  'Académie PulseClub · Guide par rôle': {
    ar: 'أكاديمية PulseClub · دليل حسب الدور',
    en: 'PulseClub Academy · Role-based Guide',
    es: 'Academia PulseClub · Guía por rol',
    zh: 'PulseClub 学院 · 按角色指南',
  },
  'Tutoriel interactif adapté à votre rôle': {
    ar: 'دليل تفاعلي مخصص لدورك',
    en: 'Interactive tutorial tailored to your role',
    es: 'Tutorial interactivo adaptado a tu rol',
    zh: '专为您的角色定制的互动教程',
  },
  'Fiches pratiques alignées sur l’interface actuelle : raccourcis Actions rapides, changement de rôle dans le menu latéral et synchronisation silencieuse en arrière-plan.': {
    ar: 'بطاقات عملية متوافقة مع الواجهة الحالية: اختصارات الإجراءات السريعة، وتغيير الدور من القائمة الجانبية، والمزامنة التلقائية في الخلفية.',
    en: 'Practical guides aligned with the current interface: Quick Actions shortcuts, role switching in the side menu, and silent background sync.',
    es: 'Guías prácticas alineadas con la interfaz actual: accesos de Acciones rápidas, cambio de rol en el menú lateral y sincronización silenciosa en segundo plano.',
    zh: '与当前界面完全对齐的实用指南：快捷操作入口、侧边栏切换角色及静默后台同步。',
  },
  'Lancer le tour guidé de mon rôle': {
    ar: 'بدء الجولة الإرشادية لدوري',
    en: 'Start my role’s guided tour',
    es: 'Iniciar el recorrido guiado de mi rol',
    zh: '启动我的角色引导导览',
  },
  'Réinitialiser ma progression': {
    ar: 'إعادة تعيين تقدمي',
    en: 'Reset my progress',
    es: 'Reiniciar mi progreso',
    zh: '重置我的进度',
  },
  'Progression de votre rôle': {
    ar: 'تقدمك في هذا الدور',
    en: 'Your role progress',
    es: 'Progreso de tu rol',
    zh: '当前角色进度',
  },
  'Rechercher un tutoriel (ex: planning, QR, tournoi, caisse…)': {
    ar: 'ابحث عن دليل (مثل: الجدول، QR، بطولة، صندوق…)',
    en: 'Search a tutorial (e.g. schedule, QR, tournament, cash register…)',
    es: 'Buscar un tutorial (ej.: agenda, QR, torneo, caja…)',
    zh: '搜索教程（如：排课、二维码、赛事、收银…）',
  },
  'Filtrer les tutoriels par rôle': {
    ar: 'تصفية الأدلة حسب الدور',
    en: 'Filter tutorials by role',
    es: 'Filtrar tutoriales por rol',
    zh: '按角色筛选教程',
  },
  'Rechercher dans le centre d’aide': {
    ar: 'البحث في مركز المساعدة',
    en: 'Search the help center',
    es: 'Buscar en el centro de ayuda',
    zh: '在帮助中心搜索',
  },
  'Mon rôle': {
    ar: 'دوري الحالي',
    en: 'My role',
    es: 'Mi rol',
    zh: '我的角色',
  },
  'Aucun tutoriel ne correspond à cette recherche. Essayez un autre mot-clé.': {
    ar: 'لا يوجد دليل يطابق هذا البحث. جرب كلمة مفتاحية أخرى.',
    en: 'No tutorial matches this search. Try another keyword.',
    es: 'Ningún tutorial coincide con esta búsqueda. Prueba con otra palabra clave.',
    zh: '没有匹配的教程，请尝试其他关键词。',
  },
  'Étapes pas-à-pas': {
    ar: 'خطوات متسلسلة',
    en: 'Step-by-step guide',
    es: 'Pasos detallados',
    zh: '分步操作',
  },
  'Tout cocher': {
    ar: 'تحديد الكل',
    en: 'Check all',
    es: 'Marcar todo',
    zh: '全部勾选',
  },
  'Astuce pro': {
    ar: 'نصيحة احترافية',
    en: 'Pro tip',
    es: 'Consejo pro',
    zh: '专业提示',
  },
  'À éviter': {
    ar: 'تجنب',
    en: 'Avoid',
    es: 'Evita',
    zh: '注意事项',
  },
  'Ouvrir ce module': {
    ar: 'فتح هذه الوحدة',
    en: 'Open this module',
    es: 'Abrir este módulo',
    zh: '打开此模块',
  },
  'Voir l’écran': {
    ar: 'عرض الشاشة',
    en: 'View screen',
    es: 'Ver pantalla',
    zh: '查看页面',
  },
  'Précédent': {
    ar: 'السابق',
    en: 'Previous',
    es: 'Anterior',
    zh: '上一步',
  },
  'Suivant': {
    ar: 'التالي',
    en: 'Next',
    es: 'Siguiente',
    zh: '下一步',
  },
  'Terminer': {
    ar: 'إنهاء',
    en: 'Finish',
    es: 'Finalizar',
    zh: '完成',
  },
  'Toutes catégories': {
    ar: 'جميع الفئات',
    en: 'All categories',
    es: 'Todas las categorías',
    zh: '全部分类',
  },
  'Opérations & Accès': {
    ar: 'العمليات والدخول',
    en: 'Operations & Access',
    es: 'Operaciones y Acceso',
    zh: '运营与门禁',
  },
  'Terrain & Planning': {
    ar: 'الملاعب والجدول',
    en: 'Courts & Schedule',
    es: 'Pistas y Agenda',
    zh: '场地与排课',
  },
  'Communauté & Perf.': {
    ar: 'المجتمع والأداء',
    en: 'Community & Perf.',
    es: 'Comunidad y Rend.',
    zh: '社区与表现',
  },
  'Finance & Boutique': {
    ar: 'المالية والمتجر',
    en: 'Finance & Shop',
    es: 'Finanzas y Tienda',
    zh: '财务与商城',
  },
  'Labo Innovation & Futur': {
    ar: 'مختبر الابتكار والمستقبل',
    en: 'Innovation & Future Lab',
    es: 'Lab de Innovación y Futuro',
    zh: '创新与未来实验室',
  },
  'Tous les rôles': {
    ar: 'جميع الأدوار',
    en: 'All roles',
    es: 'Todos los roles',
    zh: '全部角色',
  },

  // --- Updated tutorial entries aligned with latest UI ---
  'Ouvrez votre Pass QR plein écran depuis « Actions rapides » (espace adhérent) ou le bouton « Pass » sur ordinateur.': {
    ar: 'افتح بطاقة QR بملء الشاشة من «الإجراءات السريعة» (مساحة العضو) أو زر «بطاقة» على الحاسوب.',
    en: 'Open your full-screen QR Pass from “Quick Actions” (member space) or the “Pass” button on desktop.',
    es: 'Abre tu Pase QR a pantalla completa desde «Acciones rápidas» (espacio socio) o el botón «Pase» en escritorio.',
    zh: '从“快捷操作”（会员空间）或桌面端“通行证”按钮打开全屏二维码。',
  },
  'Paramètres, Sync Auto & Sauvegardes': {
    ar: 'الإعدادات والمزامنة التلقائية والنسخ الاحتياطي',
    en: 'Settings, Auto-Sync & Backups',
    es: 'Ajustes, Sincronización Auto y Copias',
    zh: '设置、自动同步与备份',
  },
  'Configurez l’organisation, la synchronisation silencieuse en arrière-plan et l’import/export JSON.': {
    ar: 'اضبط إعدادات المؤسسة والمزامنة التلقائية في الخلفية واستيراد/تصدير JSON.',
    en: 'Configure the organization, silent background synchronization, and JSON import/export.',
    es: 'Configura la organización, la sincronización silenciosa en segundo plano y la importación/exportación JSON.',
    zh: '配置机构信息、后台静默自动同步以及 JSON 导入导出。',
  },
  'Les actions réalisées sans réseau sont sauvegardées et synchronisées automatiquement au retour de la connexion.': {
    ar: 'يتم حفظ العمليات التي تتم دون اتصال ومزامنتها تلقائياً عند عودة الإنترنت.',
    en: 'Actions performed offline are saved and synchronized automatically when the connection returns.',
    es: 'Las acciones realizadas sin conexión se guardan y sincronizan automáticamente al volver Internet.',
    zh: '离线期间的操作会自动保存，并在恢复网络后静默同步。',
  },
  'Raccourcis, Recherche & Actions rapides': {
    ar: 'الاختصارات والبحث والإجراءات السريعة',
    en: 'Shortcuts, Search & Quick Actions',
    es: 'Atajos, Búsqueda y Acciones rápidas',
    zh: '快捷键、搜索与快捷操作',
  },
  'Utilisez la recherche rapide (Ctrl+K), le menu Actions rapides adapté à votre rôle et le changement de rôle depuis le tiroir.': {
    ar: 'استخدم البحث السريع (Ctrl+K) وقائمة الإجراءات السريعة المخصصة لدورك وتغيير الدور من القائمة الجانبية.',
    en: 'Use Quick Search (Ctrl+K), your role-tailored Quick Actions menu, and role switching in the side drawer.',
    es: 'Usa la Búsqueda rápida (Ctrl+K), el menú Acciones rápidas adaptado a tu rol y el cambio de rol desde el menú lateral.',
    zh: '使用快捷搜索（Ctrl+K）、按角色定制的快捷操作菜单以及侧边栏角色切换。',
  },
  'Sur mobile, ouvrez le menu « ⋮ » (Actions rapides) : il regroupe Recherche rapide et les 4 raccourcis essentiels de votre rôle.': {
    ar: 'على الهاتف افتح قائمة «⋮» (الإجراءات السريعة): تجمع البحث السريع وأهم 4 اختصارات لدورك.',
    en: 'On mobile, open the “⋮” menu (Quick Actions): it holds Quick Search and the 4 essential shortcuts for your role.',
    es: 'En móvil, abre el menú «⋮» (Acciones rápidas): reúne Búsqueda rápida y los 4 atajos esenciales de tu rol.',
    zh: '在手机上打开“⋮”菜单（快捷操作）：包含快捷搜索和您角色的 4 个核心入口。',
  },
  'Pour changer de rôle ou demander un accès, utilisez uniquement « Statut : … · Changer » dans le menu latéral ou votre profil.': {
    ar: 'لتغيير الدور أو طلب صلاحية، استخدم فقط «الحالة: … · تغيير» في القائمة الجانبية أو في ملفك الشخصي.',
    en: 'To switch roles or request access, use “Status: … · Change” in the side menu or your profile.',
    es: 'Para cambiar de rol o solicitar acceso, usa «Estado: … · Cambiar» en el menú lateral o en tu perfil.',
    zh: '如需切换角色或申请权限，请使用侧边栏的“状态：… · 切换”或个人资料页。',
  },
  'Sur mobile, utilisez la barre flottante en bas pour naviguer rapidement entre vos vues clés.': {
    ar: 'على الهاتف، استخدم الشريط السفلي العائم للتنقل السريع بين أهم الصفحات.',
    en: 'On mobile, use the floating bottom bar to jump quickly between your key views.',
    es: 'En móvil, usa la barra inferior flotante para cambiar rápido entre tus vistas clave.',
    zh: '在手机上，使用底部悬浮导航栏快速切换核心页面。',
  },
  'La barre d’en-tête reste épurée : tout ce qui concerne le rôle et l’aide se trouve dans le menu latéral.': {
    ar: 'يبقى الشريط العلوي مبسطاً: كل ما يتعلق بالدور والمساعدة موجود في القائمة الجانبية.',
    en: 'The header stays uncluttered: role switching and help live neatly in the side menu.',
    es: 'La cabecera se mantiene limpia: el cambio de rol y la ayuda están en el menú lateral.',
    zh: '顶部栏保持简洁：角色切换与帮助入口统一放在侧边栏中。',
  },

  // --- New missing module tutorials: Coach Hub & Governance ---
  'Recrutement, Stages & Masterclasses': {
    ar: 'التوظيف والتربصات والدورات المتقدمة',
    en: 'Recruitment, Workshops & Masterclasses',
    es: 'Contratación, Talleres y Masterclasses',
    zh: '招募、集训与大师课',
  },
  'Publiez ou rejoignez des offres de coaching, stages et collaborations clubs–coachs.': {
    ar: 'انشر أو انضم إلى عروض التدريب والتربصات والتعاون بين النوادي والمدربين.',
    en: 'Post or join coaching offers, workshops, and club–coach collaborations.',
    es: 'Publica o únete a ofertas de coaching, talleres y colaboraciones club–entrenador.',
    zh: '发布或加入教练招募、集训营以及俱乐部与教练合作。',
  },
  'Les clubs publient leurs besoins en coachs ou leurs stages à venir.': {
    ar: 'تنشر النوادي احتياجاتها من المدربين أو تربصاتها القادمة.',
    en: 'Clubs post their coaching openings or upcoming workshops.',
    es: 'Los clubes publican sus vacantes de entrenadores o próximos talleres.',
    zh: '俱乐部发布教练需求或即将开展的集训活动。',
  },
  'Les coachs consultent les offres et postulent en précisant leurs disciplines.': {
    ar: 'يتصفح المدربون العروض ويتقدمون بطلباتهم مع تحديد اختصاصاتهم.',
    en: 'Coaches browse listings and apply with their disciplines.',
    es: 'Los entrenadores exploran ofertas y se postulan indicando sus disciplinas.',
    zh: '教练浏览机会并注明擅长项目提交申请。',
  },
  'Suivez l’avancement des candidatures et validations directement depuis le hub.': {
    ar: 'تابع حالة الطلبات والموافقات مباشرة من المركز.',
    en: 'Track applications and approvals directly inside the hub.',
    es: 'Sigue el estado de las candidaturas y validaciones desde el hub.',
    zh: '在中心内直接跟进申请与审核进度。',
  },
  'Un profil coach avec photo réelle et disciplines claires accélère l’acceptation.': {
    ar: 'ملف مدرب بصورة حقيقية واختصاصات واضحة يسرّع القبول.',
    en: 'A coach profile with a real photo and clear disciplines speeds up acceptance.',
    es: 'Un perfil de entrenador con foto real y disciplinas claras agiliza la aceptación.',
    zh: '上传真实头像并明确项目信息的教练资料更容易通过审核。',
  },
  'Évitez de postuler sans renseigner vos disponibilités ou votre zone géographique.': {
    ar: 'تجنب التقديم دون تحديد أوقات فراغك أو منطقتك.',
    en: 'Avoid applying without listing your availability or location.',
    es: 'Evita postularte sin indicar tu disponibilidad o zona.',
    zh: '申请前请务必填写可授课时间与所在区域。',
  },
  'Gouvernance, Rôles & Validations': {
    ar: 'الحوكمة والأدوار والموافقات',
    en: 'Governance, Roles & Approvals',
    es: 'Gobernanza, Roles y Validaciones',
    zh: '治理、角色与审批',
  },
  'Validez les demandes de rôles (Adhérent, Coach, Club), auditez les accès et pilotez les permissions.': {
    ar: 'اعتمد طلبات الأدوار (عضو، مدرب، نادي)، وراجع الصلاحيات وسجل التدقيق.',
    en: 'Approve role requests (Member, Coach, Club), audit access, and manage permissions.',
    es: 'Aprueba solicitudes de rol (Socio, Entrenador, Club), audita accesos y gestiona permisos.',
    zh: '审批角色申请（会员、教练、俱乐部），审计访问并管理权限。',
  },
  'Consultez les demandes en attente dans l’onglet Gouvernance ou via la cloche d’en-tête.': {
    ar: 'راجع الطلبات المعلقة في تبويب الحوكمة أو من جرس الإشعارات.',
    en: 'Review pending requests in the Governance tab or via the header bell.',
    es: 'Revisa las solicitudes pendientes en Gobernanza o desde la campana superior.',
    zh: '在治理标签页或顶部通知铃铛中查看待处理申请。',
  },
  'Vérifiez l’identité, le club rattaché et les pièces justificatives avant d’approuver.': {
    ar: 'تحقق من الهوية والنادي المرتبط والمستندات قبل الموافقة.',
    en: 'Verify identity, linked club, and supporting documents before approving.',
    es: 'Verifica identidad, club vinculado y documentos antes de aprobar.',
    zh: '批准前请核实身份、所属俱乐部及相关材料。',
  },
  'Attribuez ou révoquez un rôle ; le changement est reflété immédiatement pour l’utilisateur.': {
    ar: 'امنح أو اسحب الدور؛ يظهر التغيير فوراً للمستخدم.',
    en: 'Grant or revoke a role; the change applies immediately for the user.',
    es: 'Asigna o revoca un rol; el cambio se aplica de inmediato al usuario.',
    zh: '授予或撤销角色后，更改会立即对用户生效。',
  },
  'Utilisez le journal d’audit fondateur pour tracer chaque décision sensible.': {
    ar: 'استخدم سجل التدقيق لتتبع كل قرار حساس.',
    en: 'Use the founder audit log to trace every sensitive decision.',
    es: 'Usa el registro de auditoría para seguir cada decisión sensible.',
    zh: '使用创始人审计日志追溯每一项关键操作。',
  },
  'Ne validez jamais une demande Club sans vérifier que l’e-mail correspond bien au gérant.': {
    ar: 'لا توافق أبداً على طلب نادي دون التأكد من أن البريد يخص المدير الفعلي.',
    en: 'Never approve a Club request without confirming the email belongs to the manager.',
    es: 'No apruebes una solicitud de Club sin confirmar que el correo pertenece al responsable.',
    zh: '未确认邮箱归属负责人前，请勿批准俱乐部申请。',
  },

  // --- Role-specific Guided Tour Steps ---
  // Visiteur
  'Bienvenue sur PulseClub': {
    ar: 'مرحباً بك في PulseClub',
    en: 'Welcome to PulseClub',
    es: 'Bienvenido a PulseClub',
    zh: '欢迎来到 PulseClub',
  },
  'Explorez les clubs actifs, les coachs, les annonces partenaires, les séances ouvertes, les tournois et les défis publics.': {
    ar: 'اكتشف النوادي النشطة والمدربين وإعلانات الشركاء والحصص المفتوحة والبطولات والتحديات العامة.',
    en: 'Explore active clubs, coaches, partner announcements, open sessions, tournaments, and public challenges.',
    es: 'Explora clubes activos, entrenadores, anuncios de socios, sesiones abiertas, torneos y retos públicos.',
    zh: '探索活跃俱乐部、教练、合作公告、公开课程、赛事与挑战。',
  },
  'Recherche & Actions rapides visiteur': {
    ar: 'البحث والإجراءات السريعة للزائر',
    en: 'Visitor Search & Quick Actions',
    es: 'Búsqueda y Acciones rápidas para visitante',
    zh: '访客搜索与快捷操作',
  },
  'Utilisez « Actions rapides » pour ouvrir instantanément la recherche, les tournois, le catalogue, les défis ou les votes.': {
    ar: 'استخدم «الإجراءات السريعة» لفتح البحث أو البطولات أو الكتالوج أو التحديات أو التصويت فوراً.',
    en: 'Use “Quick Actions” to instantly jump to search, tournaments, catalog, challenges, or votes.',
    es: 'Usa «Acciones rápidas» para abrir al instante búsqueda, torneos, catálogo, retos o votaciones.',
    zh: '使用“快捷操作”一键直达搜索、赛事、目录、挑战或投票反馈。',
  },
  'Votes, feedbacks & catalogue': {
    ar: 'التصويت والملاحظات والكتالوج',
    en: 'Votes, Feedback & Catalog',
    es: 'Votos, Opiniones y Catálogo',
    zh: '投票反馈与产品目录',
  },
  'Parcourez les offres du catalogue, votez pour les prochaines améliorations et envoyez votre avis en quelques secondes.': {
    ar: 'تصفح عروض الكتالوج وصوت للتحسينات القادمة وأرسل رأيك في ثوانٍ.',
    en: 'Browse catalog offers, vote on upcoming improvements, and share your feedback in seconds.',
    es: 'Explora las ofertas del catálogo, vota mejoras y envía tu opinión en segundos.',
    zh: '浏览目录优惠，为新功能投票并在几秒内提交反馈。',
  },
  'Demander un statut (Adhérent, Coach, Club)': {
    ar: 'طلب صفة (عضو، مدرب، نادي)',
    en: 'Request a role (Member, Coach, Club)',
    es: 'Solicitar un rol (Socio, Entrenador, Club)',
    zh: '申请角色（会员、教练、俱乐部）',
  },
  'Ouvrez le menu latéral et cliquez sur « Statut : Mode Visiteur · Changer » pour créer un profil Adhérent, Coach ou Club.': {
    ar: 'افتح القائمة الجانبية واضغط على «الحالة: وضع الزائر · تغيير» لإنشاء ملف عضو أو مدرب أو نادي.',
    en: 'Open the side menu and tap “Status: Visitor Mode · Change” to request a Member, Coach, or Club profile.',
    es: 'Abre el menú lateral y pulsa «Estado: Modo Visitante · Cambiar» para crear un perfil Socio, Entrenador o Club.',
    zh: '打开侧边栏并点击“状态：访客模式 · 切换”，即可申请会员、教练或俱乐部资料。',
  },

  // Client (Adhérent)
  'Votre espace Adhérent & Pass QR': {
    ar: 'مساحة العضو وبطاقة QR',
    en: 'Your Member Space & QR Pass',
    es: 'Tu espacio Socio y Pase QR',
    zh: '您的会员空间与二维码通行证',
  },
  'Accédez à votre Pass QR tourniquet dynamique en un clic depuis « Actions rapides » ou le bouton « Pass » sur ordinateur.': {
    ar: 'افتح بطاقة QR الديناميكية بضغطة واحدة من «الإجراءات السريعة» أو زر «بطاقة» على الحاسوب.',
    en: 'Access your dynamic turnstile QR Pass in one tap from “Quick Actions” or the desktop “Pass” button.',
    es: 'Accede a tu Pase QR dinámico en un toque desde «Acciones rápidas» o el botón «Pase» en escritorio.',
    zh: '通过“快捷操作”或桌面端“通行证”按钮一键打开动态闸机二维码。',
  },
  'Réservez vos séances': {
    ar: 'احجز حصصك',
    en: 'Book your sessions',
    es: 'Reserva tus sesiones',
    zh: '预约您的课程',
  },
  'Consultez les créneaux disponibles, inscrivez-vous en liste d’attente et suivez vos présences en direct.': {
    ar: 'راجع المواعيد المتاحة وسجل في قائمة الانتظار وتابع حضورك مباشرة.',
    en: 'Browse open slots, join waitlists, and track your attendance live.',
    es: 'Consulta plazas disponibles, apúntate a listas de espera y sigue tu asistencia.',
    zh: '查看可用时段，加入候补名单并实时跟踪出勤记录。',
  },
  'Progressez avec Carnet, Badges & Défis': {
    ar: 'تطور عبر الدفتر والشارات والتحديات',
    en: 'Progress with Log, Badges & Challenges',
    es: 'Progresa con Diario, Insignias y Retos',
    zh: '通过训练日志、徽章与挑战持续进步',
  },
  'Enregistrez vos records personnels (PR), débloquez vos badges XP et participez aux défis inter-clubs.': {
    ar: 'سجل أرقامك القياسية الشخصية وافتح شارات XP وشارك في التحديات بين النوادي.',
    en: 'Log personal records (PRs), unlock XP badges, and join inter-club challenges.',
    es: 'Registra tus marcas personales (PR), desbloquea insignias XP y participa en retos interclubes.',
    zh: '记录个人最佳成绩（PR），解锁经验徽章并参与俱乐部间挑战。',
  },
  'Profil, dossier & changement de statut': {
    ar: 'الملف الشخصي والوثائق وتغيير الدور',
    en: 'Profile, Documents & Role Switching',
    es: 'Perfil, Expediente y Cambio de rol',
    zh: '个人资料、档案与角色切换',
  },
  'Retrouvez votre dossier médical/assurance, vos préférences et la bascule de rôle depuis votre profil ou votre compte Cloud.': {
    ar: 'تابع ملفك الطبي/التأمين وتفضيلاتك وتبديل الدور من ملفك الشخصي أو حسابك السحابي.',
    en: 'Manage your medical/insurance file, preferences, and role switching from your profile or Cloud account.',
    es: 'Gestiona tu expediente médico/seguro, preferencias y cambio de rol desde tu perfil o cuenta Cloud.',
    zh: '在个人资料或云端账户中管理体检/保险档案、偏好设置和角色切换。',
  },

  // Coach
  'Vos horaires & séances à animer': {
    ar: 'مواعيدك وحصصك التدريبية',
    en: 'Your schedule & sessions to lead',
    es: 'Tus horarios y sesiones por impartir',
    zh: '您的排课与执教场次',
  },
  'Consultez vos créneaux, évitez les chevauchements et ajustez la capacité de chaque séance.': {
    ar: 'راجع مواعيدك وتجنب التعارضات واضبط سعة كل حصة.',
    en: 'Check your slots, avoid overlaps, and adjust capacity for each session.',
    es: 'Consulta tus franjas, evita solapamientos y ajusta el aforo de cada sesión.',
    zh: '查看您的授课时段，避免时间冲突并调整每节课的人数上限。',
  },
  'Suivi des présences & carnet': {
    ar: 'متابعة الحضور ودفتر التدريب',
    en: 'Attendance Tracking & Training Log',
    es: 'Seguimiento de asistencia y Diario',
    zh: '出勤跟踪与训练日志',
  },
  'Pointez les présents/absents en un clic, notez les progrès et suivez les records (PR) de vos sportifs.': {
    ar: 'سجل الحضور والغياب بنقرة واحدة ودون التقدم والأرقام القياسية للرياضيين.',
    en: 'Mark attendance in one tap, record coach notes, and track athletes’ PRs.',
    es: 'Marca asistencia en un toque, añade notas y sigue las marcas (PR) de tus deportistas.',
    zh: '一键记录出勤，填写教练笔记并跟踪学员个人最佳成绩。',
  },
  'Groupes, tournois & stages': {
    ar: 'المجموعات والبطولات والتربصات',
    en: 'Groups, Tournaments & Workshops',
    es: 'Grupos, Torneos y Talleres',
    zh: '社群小组、赛事与集训',
  },
  'Animez vos groupes par niveau, saisissez les scores de tournois et postulez aux offres clubs depuis le Hub.': {
    ar: 'أدر مجموعاتك حسب المستوى وسجل نتائج البطولات وتقدم لعروض النوادي من المركز.',
    en: 'Lead level-based groups, enter tournament scores, and apply to club openings from the Hub.',
    es: 'Gestiona grupos por nivel, registra marcadores de torneos y postúlate en el Hub.',
    zh: '管理按水平分组的社群，录入赛事比分并在中心申请俱乐部岗位。',
  },
  'Actions rapides & changement de rôle': {
    ar: 'الإجراءات السريعة وتغيير الدور',
    en: 'Quick Actions & Role Switching',
    es: 'Acciones rápidas y Cambio de rol',
    zh: '快捷操作与角色切换',
  },
  'Utilisez « Actions rapides » pour accéder à Horaires, Suivi, Carnet et Groupes, et changez de rôle dans le menu latéral.': {
    ar: 'استخدم «الإجراءات السريعة» للوصول إلى المواعيد والمتابعة والدفتر والمجموعات، وبدل الدور من القائمة الجانبية.',
    en: 'Use “Quick Actions” for Schedule, Tracking, Log, and Groups, and switch roles in the side menu.',
    es: 'Usa «Acciones rápidas» para Horarios, Seguimiento, Diario y Grupos, y cambia de rol en el menú lateral.',
    zh: '通过“快捷操作”直达排课、出勤、日志和小组，在侧边栏切换角色。',
  },

  // Club
  'Pilotez votre salle & vos coachs': {
    ar: 'أدر ناديك ومدربيك',
    en: 'Run your club & coaches',
    es: 'Gestiona tu club y entrenadores',
    zh: '管理您的俱乐部与教练',
  },
  'Organisez les horaires hebdomadaires, affectez vos coachs et évitez les conflits de salle automatiquement.': {
    ar: 'نظم المواعيد الأسبوعية وعين المدربين وتجنب تعارض القاعات تلقائياً.',
    en: 'Organize weekly schedules, assign coaches, and automatically prevent room conflicts.',
    es: 'Organiza horarios semanales, asigna entrenadores y evita conflictos de sala automáticamente.',
    zh: '安排每周课表，分配教练并自动检测场地冲突。',
  },
  'Accueil Kiosque QR & adhérents': {
    ar: 'استقبال الكشك QR والأعضاء',
    en: 'Kiosk QR Check-in & Members',
    es: 'Recepción Quiosco QR y Socios',
    zh: '前台扫码签到与会员管理',
  },
  'Lancez le Mode Kiosque pour scanner les entrées en 1 seconde et suivez les abonnements depuis Adhérents.': {
    ar: 'شغل وضع الكشك لمسح الدخول في ثانية واحدة وتابع الاشتراكات من قائمة الأعضاء.',
    en: 'Launch Kiosk Mode to scan check-ins in 1 second and track memberships in Members.',
    es: 'Inicia el Modo Quiosco para escanear accesos en 1 segundo y controla abonos en Socios.',
    zh: '启动前台模式 1 秒扫码签到，在会员列表中跟进会籍状态。',
  },
  'Caisse & Rapport Z du jour': {
    ar: 'الصندوق وتقرير Z اليومي',
    en: 'Cash Register & Daily Z Report',
    es: 'Caja y Cierre Z diario',
    zh: '收银与每日 Z 结算报告',
  },
  'Encaissez les extras, vérifiez le tiroir et archivez votre clôture Z datée chaque soir.': {
    ar: 'استقبل مدفوعات الإضافات وتحقق من الصندوق وأرشف إغلاق Z المؤرخ كل مساء.',
    en: 'Collect extras, verify the drawer count, and archive your dated Z closing every evening.',
    es: 'Cobra extras, verifica la caja y archiva tu cierre Z fechado cada noche.',
    zh: '收取单次消费，核对现金并每晚归档每日 Z 结算记录。',
  },
  'Utilisez « Actions rapides » pour Kiosque QR, Adhérents, Horaires et Caisse & Z, et changez de rôle depuis le menu latéral.': {
    ar: 'استخدم «الإجراءات السريعة» للكشك والأعضاء والمواعيد والصندوق، وبدل الدور من القائمة الجانبية.',
    en: 'Use “Quick Actions” for Kiosk QR, Members, Schedule, and Cash & Z, and switch roles in the side menu.',
    es: 'Usa «Acciones rápidas» para Quiosco QR, Socios, Horarios y Caja Z, y cambia de rol desde el menú lateral.',
    zh: '使用“快捷操作”直达前台扫码、会员、排课与收银，在侧边栏切换角色。',
  },

  // Admin
  'Pilotage multi-clubs & KPI': {
    ar: 'إدارة عدة نوادي ومؤشرات الأداء',
    en: 'Multi-club Control & KPIs',
    es: 'Control multiclub y KPIs',
    zh: '多俱乐部管控与核心指标',
  },
  'Visualisez la santé globale du réseau, les alertes prioritaires et les performances de chaque club.': {
    ar: 'تابع الصحة العامة للشبكة والتنبيهات ذات الأولوية وأداء كل نادي.',
    en: 'Monitor network-wide health, priority alerts, and each club’s performance.',
    es: 'Visualiza la salud de la red, alertas prioritarias y rendimiento de cada club.',
    zh: '总览全网运行状况、优先预警以及各俱乐部表现。',
  },
  'Approuvez les demandes Adhérent, Coach et Club, gérez les permissions et tracez chaque action sensible.': {
    ar: 'اعتمد طلبات الأعضاء والمدربين والنوادي وأدر الصلاحيات وتتبع كل إجراء حساس.',
    en: 'Approve Member, Coach, and Club requests, manage permissions, and trace every sensitive action.',
    es: 'Aprueba solicitudes de Socio, Entrenador y Club, gestiona permisos y audita acciones sensibles.',
    zh: '审批会员、教练和俱乐部申请，管理权限并审计关键操作。',
  },
  'Horaires, Kiosque & Adhérents': {
    ar: 'المواعيد والكشك والأعضاء',
    en: 'Schedule, Kiosk & Members',
    es: 'Horarios, Quiosco y Socios',
    zh: '排课、前台扫码与会员',
  },
  'Supervisez la planification des clubs, le scan d’entrée Kiosque QR et les dossiers d’inscription.': {
    ar: 'أشرف على جداول النوادي ومسح الدخول عبر الكشك وملفات التسجيل.',
    en: 'Oversee club scheduling, Kiosk QR check-ins, and enrollment files.',
    es: 'Supervisa horarios de clubes, escaneo Quiosco QR y expedientes de inscripción.',
    zh: '统筹俱乐部排课、前台扫码签到以及注册档案审核。',
  },
  'Paiements, Caisse & Rapport Z': {
    ar: 'المدفوعات والصندوق وتقرير Z',
    en: 'Payments, Cash Register & Z Report',
    es: 'Pagos, Caja y Cierre Z',
    zh: '支付、收银与 Z 报告',
  },
  'Contrôlez les encaissements espèces et cartes prépayées, puis validez les clôtures journalières.': {
    ar: 'راجع المدفوعات النقدية والبطاقات مسبقة الدفع ثم اعتمد الإغلاق اليومي.',
    en: 'Audit cash and prepaid card transactions, then approve daily closings.',
    es: 'Controla cobros en efectivo y tarjetas prepago y valida los cierres diarios.',
    zh: '核对现金与预付卡交易，并确认每日结账归档。',
  },
  'Labo Innovation & Tutoriels par rôle': {
    ar: 'مختبر الابتكار والأدلة حسب الدور',
    en: 'Innovation Lab & Role Tutorials',
    es: 'Lab de Innovación y Tutoriales por rol',
    zh: '创新实验室与按角色教程',
  },
  'Explorez les modules expérimentaux et utilisez le filtre de rôle pour vérifier le guide vu par chaque profil.': {
    ar: 'استكشف الوحدات التجريبية واستخدم مرشح الدور للتحقق من الدليل كما يظهر لكل فئة.',
    en: 'Explore experimental modules and use the role filter to preview the guide for every role.',
    es: 'Explora los módulos experimentales y usa el filtro de rol para revisar la guía de cada perfil.',
    zh: '探索实验性功能模块，并使用角色筛选预览各角色看到的教程内容。',
  },

  // --- Ensure category/tour badges & actions ---
  'Étape 1 / 4': { ar: 'الخطوة 1 / 4', en: 'Step 1 / 4', es: 'Paso 1 / 4', zh: '第 1 / 4 步' },
  'Étape 2 / 4': { ar: 'الخطوة 2 / 4', en: 'Step 2 / 4', es: 'Paso 2 / 4', zh: '第 2 / 4 步' },
  'Étape 3 / 4': { ar: 'الخطوة 3 / 4', en: 'Step 3 / 4', es: 'Paso 3 / 4', zh: '第 3 / 4 步' },
  'Étape 4 / 4': { ar: 'الخطوة 4 / 4', en: 'Step 4 / 4', es: 'Paso 4 / 4', zh: '第 4 / 4 步' },
  'Étape 1 / 5': { ar: 'الخطوة 1 / 5', en: 'Step 1 / 5', es: 'Paso 1 / 5', zh: '第 1 / 5 步' },
  'Étape 2 / 5': { ar: 'الخطوة 2 / 5', en: 'Step 2 / 5', es: 'Paso 2 / 5', zh: '第 2 / 5 步' },
  'Étape 3 / 5': { ar: 'الخطوة 3 / 5', en: 'Step 3 / 5', es: 'Paso 3 / 5', zh: '第 3 / 5 步' },
  'Étape 4 / 5': { ar: 'الخطوة 4 / 5', en: 'Step 4 / 5', es: 'Paso 4 / 5', zh: '第 4 / 5 步' },
  'Étape 5 / 5': { ar: 'الخطوة 5 / 5', en: 'Step 5 / 5', es: 'Paso 5 / 5', zh: '第 5 / 5 步' },
};
