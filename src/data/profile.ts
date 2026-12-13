// Toutes les informations personnelles du portfolio sont ici.
// Laisse un lien vide ("") pour masquer l'icône correspondante.
export const profile = {
  firstName: "DIARY",
  lastName: "MICKAEL",
  fullName: "Randrianarisoa Diary Mickael",
  initials: "DM",
  email: "randrianarisoadiarymickael@gmail.com",
  phone: "+261 37 52 408 99",
  phoneHref: "tel:+261375240899",
  phone2: "038 79 511 63",
  phone2Href: "tel:+261387951163",
  cv: "/CV_Diary_Mickael_Randrianarisoa.pdf",
  // Clé Web3Forms (publique par conception : elle ne permet que d'envoyer un message vers ton e-mail).
  // Elle peut être remplacée par la variable d'environnement VITE_WEB3FORMS_KEY.
  // Sécurité : dans le tableau de bord Web3Forms, limite cette clé à ton domaine.
  web3formsKey: "915393ba-314b-4b37-ae0a-addd32e2ae9d",
  github: "https://github.com/randrianarisoadiarymickael-sudo",
  linkedin: "",
  status: "Développeur Odoo chez GasConcept",
  facts: [
    { label: "Formation", value: "Diplômé de l'ESTI" },
    { label: "Aujourd'hui", value: "Odoo 19 chez GasConcept" },
    { label: "Basé à", value: "Antananarivo, Madagascar" },
  ],
  about:
    "Développeur Odoo et Full Stack Java/Angular, diplômé de l'ESTI. Je conçois des solutions ERP et des applications web fiables, avec rigueur et esprit d'équipe.",
};

// Couleurs du personnage 3D : change-les pour qu'il te ressemble (format "#rrggbb").
// Laisse une valeur vide ("") pour garder la couleur d'origine du modèle.
export const avatar: Record<string, string> = {
  Skin: "", // peau
  "Material.030": "", // cheveux
  Hoodie: "#1f4fd6", // sweat
  Jeans: "#141b2e", // jean
  Sneaker: "#eef1f7", // baskets
  Sole: "#2f6bff", // semelles
  HP_Cup: "#1a2238", // casque : écouteurs
  HP_Band: "#0b0f1c", // casque : arceau
  HP_Pad: "#2f6bff", // casque : coussinet du haut
  HP_Glow: "#5b93ff", // casque : lumière
};

export const whatIDo = [
  {
    title: "Odoo",
    description:
      "Modules, vues, rapports et site web Odoo, en lien avec les équipes fonctionnelles.",
    tags: ["Odoo 19", "Python", "XML", "JavaScript", "PostgreSQL", "GitLab"],
  },
  {
    title: "Full Stack",
    description:
      "API REST sécurisées et interfaces Angular dédiées à chaque profil d'utilisateur.",
    tags: ["Java", "Spring Boot", "JWT", "Oracle", "Angular", "TypeScript"],
  },
];

export const career = [
  {
    role: "Développeur Web Odoo",
    company: "Vireo Madagascar",
    year: "2025",
    text: "Création du site web de Vireo Madagascar sur Odoo : modules personnalisés, pages dynamiques, blog et formulaires, intégration du design graphique et déploiement de la plateforme.",
  },
  {
    role: "Développeur Full Stack Java/Angular (stage)",
    company: "CNaPS",
    year: "2026",
    text: "Application centralisée de gestion d'incidents : API REST Spring Boot sécurisée par rôles (JWT), ticketing complet, historique automatique de chaque action, tableau de bord admin en temps réel et base Oracle.",
  },
  {
    role: "Développeur Odoo (CDI)",
    company: "GasConcept",
    year: "Actuel",
    text: "Développement et personnalisation de la solution ERP Odoo de l'entreprise (Odoo 19, Python 3.12, PostgreSQL 16), analyse des besoins, amélioration continue du site web, en méthode Agile.",
  },
];

export type Work = { name: string; category: string; tools: string; image: string; link?: string };
// Du plus récent au plus ancien. Un lien GitHub affiche « Voir le code », sinon « Voir le site ».
export const works: Work[] = [
  { name: "Ateroo", category: "GasConcept · Odoo · Actuel", tools: "Odoo 19, Python 3.12, XML, PostgreSQL 16", image: "/projects/ateroo.jpg", link: "https://ateroo.com/" },
  { name: "Gestion d'incidents", category: "CNaPS · Stage 2026", tools: "Java 11, Spring Boot, JWT, Oracle, Angular", image: "/projects/incidents.svg", link: "https://github.com/randrianarisoadiarymickael-sudo/gestionApplication" },
  { name: "Site Vireo Madagascar", category: "Projet Odoo · 2025", tools: "Odoo, Python, HTML, CSS", image: "/projects/vireo.jpg", link: "https://www.vireo-mada.com/" },
  { name: "Secur-IT", category: "Hackathon ESTI · 2025", tools: "Prévention et gestion des incidents", image: "/projects/securit.svg" },
  { name: "Jeu 2D Poudlard", category: "Piscine Python ESTI · 2024", tools: "Python, Pygame", image: "/projects/poudlard.svg" },
  { name: "Windows sous WDS", category: "Veille technologique ESTI · 2024", tools: "Windows Server, WDS", image: "/projects/wds.svg" },
];

export type Skill = { name: string; label: string; description: string; color: string; icon: string };
// Ordre = disposition des touches, 6 par ligne.
export const skills: Skill[] = [
  { name: "python", label: "Python", description: "Mon langage pour Odoo, les scripts et le jeu 2D Poudlard.", color: "#3776ab", icon: "/keyboard/logos/python.png" },
  { name: "java", label: "Java", description: "Java 11 et Spring Boot pour l'application d'incidents du CNaPS.", color: "#e76f00", icon: "/keyboard/logos/java.png" },
  { name: "js", label: "JavaScript", description: "Widgets et comportements côté navigateur, dans Odoo et ailleurs.", color: "#ff9408", icon: "/keyboard/logos/js.svg" },
  { name: "ts", label: "TypeScript", description: "Le typage au service des interfaces Angular.", color: "#008fd5", icon: "/keyboard/logos/ts.svg" },
  { name: "html", label: "HTML", description: "La structure des pages web et des templates Odoo.", color: "#e34f26", icon: "/keyboard/logos/html.png" },
  { name: "css", label: "CSS", description: "Intégration de maquettes et mise en forme responsive.", color: "#1572b6", icon: "/keyboard/logos/css.png" },
  { name: "react", label: "React", description: "Interfaces web réactives en composants.", color: "#00cce8", icon: "/keyboard/logos/react.svg" },
  { name: "angular", label: "Angular", description: "Interfaces dédiées Utilisateur, Admin et Développeur au CNaPS.", color: "#dd0031", icon: "/keyboard/logos/angular.png" },
  { name: "spring", label: "Spring Boot", description: "API REST et gestion des rôles avec Spring Security.", color: "#6db33f", icon: "/keyboard/logos/spring.png" },
  { name: "odoo", label: "Odoo", description: "Mon quotidien : modules, vues, rapports et site web chez GasConcept.", color: "#714b67", icon: "/keyboard/logos/odoo.png" },
  { name: "postgres", label: "PostgreSQL", description: "Base de données des projets Odoo (PostgreSQL 16).", color: "#336791", icon: "/keyboard/logos/postgres.svg" },
  { name: "oracle", label: "Oracle", description: "Modélisation de la base du CNaPS avec JPA/Hibernate.", color: "#c74634", icon: "/keyboard/logos/oracle.png" },
  { name: "git", label: "Git", description: "Versionner et collaborer proprement.", color: "#f05133", icon: "/keyboard/logos/git.svg" },
  { name: "gitlab", label: "GitLab", description: "Dépôts et suivi du code en équipe chez GasConcept.", color: "#fc6d26", icon: "/keyboard/logos/gitlab.png" },
  { name: "maven", label: "Maven", description: "Gestion des dépendances et build des projets Java.", color: "#c71a36", icon: "/keyboard/logos/maven.png" },
  { name: "vscode", label: "VS Code", description: "Mon éditeur de code au quotidien.", color: "#0078d4", icon: "/keyboard/logos/vscode.png" },
  { name: "claude", label: "Claude Code", description: "Un assistant pour avancer plus vite sur le code.", color: "#d97757", icon: "/keyboard/logos/claude.svg" },
  { name: "windows", label: "Windows", description: "Poste de travail et déploiement avec WDS sous Windows Server.", color: "#0f6cbd", icon: "/keyboard/logos/windows.png" },
  { name: "sql", label: "SQL", description: "Requêtes et modélisation de bases de données.", color: "#5b6b7a", icon: "/keyboard/logos/sql.png" },
  { name: "xml", label: "XML", description: "Vues, menus et actions des modules Odoo.", color: "#7a4fb0", icon: "/keyboard/logos/xml.png" },
  { name: "jwt", label: "JWT", description: "Authentification par jetons avec Spring Security.", color: "#d63aff", icon: "/keyboard/logos/jwt.png" },
  { name: "photoshop", label: "Photoshop", description: "Retouche d'images et visuels.", color: "#001e36", icon: "/keyboard/logos/photoshop.png" },
  { name: "illustrator", label: "Illustrator", description: "Illustration vectorielle et logos.", color: "#330000", icon: "/keyboard/logos/illustrator.png" },
  { name: "indesign", label: "InDesign", description: "Mise en page, comme pour ce CV.", color: "#49021f", icon: "/keyboard/logos/indesign.png" },
];