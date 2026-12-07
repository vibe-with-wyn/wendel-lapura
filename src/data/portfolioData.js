import avatarWebp from '../assets/profile.webp';
import cutoutWebp from '../assets/profile-without-bg.webp';
import swineDssPreview from '../assets/projects/swinefattening-dss.webp';
import intelliswinePreview from '../assets/projects/intelliswine.webp';
import enterpriseApiPreview from '../assets/projects/enterprise-api.webp';
import scholarPortalPreview from '../assets/projects/scholar-portal.webp';
import inventoryPosPreview from '../assets/projects/inventory-pos.webp';
import devfestCert from '../assets/certificates/devfest-2026.webp';

export const portfolioData = {
  profile: {
    name: 'Wendel T. Lapura',
    shortName: 'Wendel Lapura',
    role: 'Full-Stack Software Developer',
    subtitle: '4th-Year BS Information Technology Student · USTP Balubal Campus',
    location: 'Cagayan de Oro City, Northern Mindanao, Philippines',
    tagline: 'Developing Solutions, Not Just Software!',
    headlinePrefix: 'Software engineered to',
    headlineHighlight: 'ship, scale,',
    headlineSuffix: 'and stay online.',
    summary:
      '4th-year BSIT honor awardee (1.08 GPA) turning real-world bottlenecks into offline-first web apps and production-ready APIs with Java (Spring Boot), C# (.NET), React, and PostgreSQL.',
    story:
      'From graduating with honors in TVL Agri-Fishery Arts to leading full-stack software teams at USTP – Balubal Campus, I focus on building practical systems that solve real community and business problems. Alongside my academics and City Scholarship (CEDO) leadership at ISDA Balubal Association, I am now ready to contribute through a 486-hour OJT / software engineering internship.',
    avatarPath: avatarWebp,
    cutoutPath: cutoutWebp,
    resumePath: '/Wendel_Lapura_Resume.pdf', // Place your PDF resume in public/Wendel_Lapura_Resume.pdf
    stats: [
      { value: '486 hrs', label: 'OJT / Internship Ready' },
      { value: '1.08', label: 'Best Sem GPA (1st Honor)' },
      { value: '1.00', label: 'USTP Startup Lab Grade' },
      { value: '2nd', label: 'Runner-Up, GDG Challenge' },
    ],
  },

  contact: {
    email: 'lapurawendel.dev@gmail.com',
    phone: '0994 376 2183',
    github: 'https://github.com/vibe-with-wyn',
    githubHandle: 'vibe-with-wyn',
    linkedin: 'https://www.linkedin.com/in/wendel-lapura-677836454/',
    facebook: 'https://www.facebook.com/itsyooboiwyn',
    instagram: 'https://www.instagram.com/wyndalee_',
  },

  projects: [
    {
      id: 'swinefattening-dss',
      title: 'SwineFattening Decision Support System',
      category: 'Full-Stack',
      featured: true,
      period: '2025 – Present',
      context: 'BSIT Capstone Project & USTP 10-Week Startup Incubation · Barangay Balubal, CDO',
      role: 'Team Leader & Lead Full-Stack Developer',
      badge: '1.00 Startup Lab Grade',
      shortDesc:
        'Offline-first Progressive Web App (PWA) digitizing farm tracking and automating feeding and growth analytics without needing constant internet access.',
      problem:
        'Swine farmers in Barangay Balubal relied on paper notebooks and mental estimates to track feed consumption and pig weight—and because farm areas had spotty mobile signal, standard cloud-only web apps would fail right inside the piggery.',
      approach:
        'Chose an offline-first Progressive Web App (PWA) in React paired with a Java (Spring Boot) REST API, PostgreSQL, and Flyway migrations—allowing farmers to log weights and feed rations offline on any phone while syncing and computing decision-support analytics once back online.',
      whatBroke:
        'Mid-development, concurrent offline edits and evolving database tables caused sync mismatches across teammates’ local environments. Introducing strict Flyway versioned migrations and an ordered client-side sync queue stabilized both team sprints and field syncing.',
      whatIdDoDifferently:
        'In v2, I would design idempotency keys and conflict-resolution timestamps into the offline payload schema from day one rather than retrofitting them after the online CRUD endpoints were already built.',
      stack: ['Java', 'Spring Boot', 'React.js', 'PostgreSQL', 'PWA', 'Flyway'],
      previewImage: swineDssPreview,
      githubUrl: 'https://github.com/vibe-with-wyn',
      liveUrl: '',
      videoUrl: '', // Paste YouTube / Google Drive / Loom demo URL here
      demoNote: 'Capstone & Startup Incubation',
    },
    {
      id: 'intelliswine',
      title: 'IntelliSwine (AI Swine Monitoring)',
      category: 'AI & PWA',
      featured: true,
      period: 'April 2026',
      context: 'Google Developer Groups (GDG) On Campus – USTP · "INNOVATE: A Solution Challenge"',
      role: 'Team Leader & Lead Full-Stack Developer',
      badge: '2nd Runner-Up · GDG USTP',
      shortDesc:
        'AI-assisted monitoring app that tracks pig growth and sends early alerts for growth delays, helping farmers prevent production losses.',
      problem:
        'Smallholder swine raisers often notice growth delays only near market day—after weeks of feed have already been wasted on underperforming batches without early intervention.',
      approach:
        'Built an AI-assisted monitoring workflow in React + RESTful APIs that compares logged growth curves against expected stage benchmarks and triggers clear, early-warning alerts for delayed pigs.',
      whatBroke:
        'Under GDG Solution Challenge deadlines, noisy or incomplete weight entries initially triggered false-positive delay alerts, and trying to ship too many dashboard widgets risked breaking our live demo flow—forcing us to tighten input validation and ruthlessly trim non-essential screens.',
      whatIdDoDifferently:
        'I would decouple the anomaly-scoring logic into a dedicated background evaluation service with synthetic edge-case test datasets upfront, making threshold tuning much faster before live judging.',
      stack: ['React.js', 'RESTful APIs', 'AI Integration', 'JavaScript'],
      previewImage: intelliswinePreview,
      githubUrl: 'https://github.com/vibe-with-wyn',
      liveUrl: '',
      videoUrl: '', // Paste YouTube / Google Drive / Loom demo URL here
      demoNote: 'GDG Solution Challenge Entry',
    },
    {
      id: 'placeholder-api',
      title: 'Enterprise REST API & Auth Starter',
      category: 'Backend / API',
      featured: false,
      isPlaceholder: true,
      period: 'Sample Slot',
      context: 'Placeholder Project — Swap with a real backend/API repo',
      role: 'Backend Developer',
      badge: 'Placeholder',
      shortDesc:
        'Sample slot for an ASP.NET Core or Spring Boot backend service featuring JWT authentication, Redis caching, and Brevo email notifications.',
      problem:
        'Replace this placeholder with the real bottleneck or security/performance constraint your backend project solved.',
      approach:
        'Explain why you chose C# / ASP.NET Core (or Spring Boot), SQL Server, JWT auth, and Redis caching over simpler alternatives.',
      whatBroke:
        'Describe a real bug, token expiration edge case, cache invalidation issue, or N+1 query that broke and how you fixed it.',
      whatIdDoDifferently:
        'Share one architectural improvement (e.g., integration test containers, rate limiting, or cleaner DTO boundaries) you would apply in v2.',
      stack: ['C#', 'ASP.NET Core', 'SQL Server', 'Redis', 'JWT', 'Brevo Email API'],
      previewImage: enterpriseApiPreview,
      githubUrl: 'https://github.com/vibe-with-wyn',
      liveUrl: '',
      videoUrl: '',
      demoNote: 'Placeholder — Replace with your repo',
    },
    {
      id: 'placeholder-org-portal',
      title: 'Scholar & Event Management Portal',
      category: 'Full-Stack',
      featured: false,
      isPlaceholder: true,
      period: 'Sample Slot',
      context: 'Placeholder Project — Swap with a real web app repo',
      role: 'Full-Stack Developer',
      badge: 'Placeholder',
      shortDesc:
        'Sample slot for a web platform managing student organization events, attendance tracking, and scholar announcements.',
      problem:
        'Replace this placeholder with the real workflow problem from a course system, commission, or student organization tool.',
      approach:
        'Explain why you structured the relational MySQL schema and PHP/JS views this way to fit the end users.',
      whatBroke:
        'Describe a real bug, form validation edge case, or deployment hiccup you hit and how you debugged it.',
      whatIdDoDifferently:
        'Share what you would refactor or re-architect today if you rebuilt this project from scratch.',
      stack: ['PHP', 'MySQL', 'JavaScript', 'HTML5', 'CSS3'],
      previewImage: scholarPortalPreview,
      githubUrl: 'https://github.com/vibe-with-wyn',
      liveUrl: '',
      videoUrl: '',
      demoNote: 'Placeholder — Replace with your repo',
    },
    {
      id: 'placeholder-inventory-pos',
      title: 'Smart Inventory & POS Suite',
      category: 'Full-Stack',
      featured: false,
      isPlaceholder: true,
      period: 'Sample Slot',
      context: 'Placeholder Project — Swap with a real business/freelance repo',
      role: 'Full-Stack Developer',
      badge: 'Placeholder',
      shortDesc:
        'Sample slot for a retail inventory & point-of-sale system tracking real-time SKU stock levels, reorder alerts, and offline checkout queues.',
      problem:
        'Replace this placeholder with the real stock-tracking bottleneck, reconciliation mismatch, or checkout delay your system solved.',
      approach:
        'Explain why you designed the transactional React + PostgreSQL/REST schema with optimistic UI updates and low-stock triggers.',
      whatBroke:
        'Describe a concurrency race condition, stock deduction bug, or receipt formatting edge case you hit and resolved.',
      whatIdDoDifferently:
        'Share one v2 architectural upgrade such as barcode scanner shortcuts, multi-branch stock transfers, or audit trail snapshots.',
      stack: ['React.js', 'Java', 'Spring Boot', 'PostgreSQL', 'REST API'],
      previewImage: inventoryPosPreview,
      githubUrl: 'https://github.com/vibe-with-wyn',
      liveUrl: '',
      videoUrl: '',
      demoNote: 'Placeholder — Replace with your repo',
    },
  ],

  experience: [
    {
      role: 'Head of Events & Management',
      organization: 'ISDA Balubal Association · CEDO (City Scholarship Office, Cagayan de Oro)',
      period: 'City Scholar Leadership',
      type: 'Leadership',
      summary:
        'Leads event planning, logistics, and coordination for Cagayan de Oro City scholars in Barangay Balubal—turning plans into organized community initiatives.',
      outcome: 'Community & Scholar Initiative Delivery',
      highlights:
        'Coordinated scholar assemblies, logistics schedules, and cross-committee execution for Cagayan de Oro City scholars in Barangay Balubal.',
      skills: ['Event Logistics', 'Team Coordination', 'Community Leadership'],
    },
    {
      role: 'Team Leader & Lead Full-Stack Developer',
      organization: 'USTP 10-Week Trailblazer Startup Lab Midyear Incubation',
      period: '2026 · Final Grade: 1.00',
      type: 'Startup Incubation',
      summary:
        'Led product engineering and startup validation for the SwineFattening Decision Support System, earning the highest possible final grade (1.00).',
      outcome: '1.00 Final Grade · Startup Validated',
      highlights:
        'Directed sprint execution, farmer problem discovery, and end-to-end delivery of the offline-first decision support system.',
      skills: ['Product Leadership', 'Full-Stack Architecture', 'Startup Validation'],
    },
    {
      role: 'Team Leader & Lead Full-Stack Developer',
      organization: 'GDG On Campus – USTP · "INNOVATE: A Solution Challenge"',
      period: 'April 2026 · 2nd Runner-Up',
      type: 'Hackathon / GDG',
      summary:
        'Led team development and architecture for IntelliSwine—an AI-assisted growth monitoring and early-alert app engineered under competition deadlines.',
      outcome: '2nd Runner-Up · GDG USTP Challenge',
      highlights:
        'Built AI-assisted growth-curve comparison and early delay alert flows in React + REST APIs while keeping demo scope focused and resilient.',
      skills: ['React.js', 'RESTful APIs', 'AI Integration', 'Team Lead'],
    },
    {
      role: 'Team Leader & Lead Full-Stack Developer',
      organization: 'BSIT Capstone Research · USTP – Balubal Campus',
      period: '2025 – Present',
      type: 'Capstone',
      summary:
        'Architected an offline-first PWA using Java (Spring Boot), React, and PostgreSQL, coordinating sprint tasks, database design, and deployment.',
      outcome: 'Offline-First Production Architecture',
      highlights:
        'Engineered ordered client-side offline sync queues, Flyway database migrations, and Spring Boot REST endpoints.',
      skills: ['Java', 'Spring Boot', 'PostgreSQL', 'PWA'],
    },
  ],

  timeline: [
    {
      year: '2023',
      shortTitle: 'Agri-Fishery roots, With Honors, and a leap into IT.',
      label: 'Where it started',
      title: 'Agri-Fishery roots, With Honors, and a leap into IT.',
      paragraphs: [
        'In 2023 I graduated With Honors from the Technical-Vocational-Livelihood – Agri-Fishery Arts (TVL-AFA) strand at Balubal National High School in Cagayan de Oro City. Growing up around agriculture showed me how much daily farm decisions still relied on guesswork and paper notebooks.',
        'When I entered the BS Information Technology program at USTP – Balubal Campus as a Cagayan de Oro City Scholar (CEDO), I started from the fundamentals—programming logic, HTML, CSS, and Java—with one clear goal: learn how to build software that people in my community could actually use.',
      ],
      highlight: 'Graduated With Honors (TVL-AFA) · Entered BSIT at USTP Balubal',
    },
    {
      year: '2024',
      shortTitle: 'First Honor standing (1.08 GPA) and core backend foundations.',
      label: 'Building the foundation',
      title: 'First Honor standing (1.08 GPA) and core backend foundations.',
      paragraphs: [
        'Second year is when code stopped being just syntax and started becoming systems. I dove deep into object-oriented programming in Java and C#, relational database design across PostgreSQL, MySQL, and SQL Server, and computer networking through the Cisco Networking Academy (NetAcad) Career Path.',
        'Balancing heavy lab coursework with consistent discipline paid off—earning Consistent First & Second Honor Awardee standing and reaching a 1.08 GPA in the 1st Semester of AY 2024–2025.',
      ],
      highlight: '1.08 Semester GPA (First Honor Awardee) · 6 Cisco NetAcad Modules',
    },
    {
      year: '2025',
      shortTitle: 'Offline-first PWA capstone & leading full-stack sprints.',
      label: 'Stepping up to lead',
      title: 'Offline-first PWA capstone & leading full-stack sprints.',
      paragraphs: [
        'In 2025 my TVL Agri-Fishery background and BSIT training came full circle. Serving as Team Leader and Lead Full-Stack Developer, I architected the SwineFattening Decision Support System for farmers in Barangay Balubal.',
        'Farms do not always have stable signal, so a normal web app was not enough. We engineered an offline-first Progressive Web App (PWA) using Java (Spring Boot), React, PostgreSQL, and Flyway migrations—automating feeding and growth analytics even without constant internet access.',
      ],
      highlight: 'Team Leader & Lead Developer · Spring Boot + React + Offline-First PWA',
    },
    {
      year: '2026',
      shortTitle: 'GDG 2nd Runner-Up, 1.00 Startup Lab, and ready for OJT.',
      label: 'Stages, Startup Lab & OJT',
      title: 'GDG 2nd Runner-Up, 1.00 Startup Lab, and ready for OJT.',
      paragraphs: [
        'In April 2026, our team built IntelliSwine—an AI-assisted swine growth monitoring and early-alert app—winning 2nd Runner-Up at Google Developer Groups (GDG) On Campus – USTP’s "INNOVATE: A Solution Challenge." By August, we completed the 10-Week Trailblazer Startup Lab Midyear Incubation Program with the highest possible final grade of 1.00.',
        'In November 2026, I also joined Google Developer Group (GDG) Cagayan de Oro’s DevFest 2026 Buildathon Roadshow (Bukidnon Stop at Northern Bukidnon State College), building with Google technologies in the Agentic Era. Outside the code editor, I serve as Head of Events & Management for ISDA Balubal Association (CEDO), and with 1,800+ GitHub contributions in 2026, I am ready for a 486-hour OJT / software engineering internship.',
      ],
      highlight: '2nd Runner-Up GDG Solution Challenge · 1.00 Startup Lab · 1,800+ Contributions',
    },
  ],

  principles: [
    {
      lead: 'Build for real conditions,',
      accent: 'not ideal Wi-Fi.',
      body: 'Designing for Barangay Balubal farms taught me that reliability means handling offline states, sync queues, and edge cases gracefully.',
    },
    {
      lead: 'Domain knowledge is an',
      accent: 'unfair advantage.',
      body: 'Starting in Agri-Fishery Arts before BSIT helped me translate real farmer problems into database schemas and analytics that actually make sense.',
    },
    {
      lead: 'Consistency shows up in the',
      accent: 'commit graph.',
      body: 'Showing up daily—across Spring Boot APIs, ASP.NET Core services, and React interfaces—compounds faster than cramming before deadlines.',
    },
    {
      lead: 'Lead by unblocking',
      accent: 'your teammates.',
      body: 'As capstone and hackathon team lead, clean API contracts, Flyway migrations, and clear task breakdowns kept everyone shipping together.',
    },
    {
      lead: 'Test your work',
      accent: 'outside the classroom.',
      body: 'Pitching at GDG Solution Challenge and USTP’s 10-Week Startup Lab forced our code to stand up to live judging and real user scrutiny.',
    },
    {
      lead: 'Turn plans into',
      accent: 'moments that matter.',
      body: 'Leading events for ISDA Balubal city scholars taught me communication, ownership, and logistics—skills that matter just as much in engineering teams.',
    },
  ],

  techStack: [
    {
      category: 'Frontend',
      items: ['React.js', 'JavaScript', 'HTML5', 'CSS3', 'Progressive Web App (PWA)'],
    },
    {
      category: 'Backend & APIs',
      items: ['Java', 'Spring Boot', 'C#', 'ASP.NET Core', 'PHP', 'RESTful APIs', 'JWT Auth'],
    },
    {
      category: 'Databases & Caching',
      items: ['PostgreSQL', 'SQL Server', 'MySQL', 'H2', 'Redis', 'Flyway'],
    },
    {
      category: 'Cloud, DevOps & Tools',
      items: [
        'Docker',
        'Render',
        'Vercel',
        'Custom Domain & DNS',
        'Brevo Email API',
        'Git & GitHub',
        'Postman',
        'Bruno',
        'VS Code',
        'Visual Studio',
        'Antigravity IDE',
      ],
    },
  ],

  education: [
    {
      degree: 'Bachelor of Science in Information Technology',
      school: 'University of Science and Technology of Southern Philippines (USTP) – Balubal Campus, Cagayan de Oro City',
      period: 'Expected 2027',
      details: [
        'Consistent First & Second Honor Awardee (1st Year – Present)',
        'First Honor Awardee (1st Semester AY 2024–2025, GPA: 1.08)',
        'Relevant Coursework: Software Engineering, Web Systems & Technologies, Database Management, System Administration & Maintenance, Computer Networking, Capstone Research',
      ],
    },
    {
      degree: 'Senior High School | TVL – Agri-Fishery Arts (TVL-AFA)',
      school: 'Balubal National High School, Cagayan de Oro City',
      period: '2022 – 2023',
      details: ['Graduated With Honors'],
    },
  ],

  credentials: [
    {
      title: '2nd Runner-Up — "INNOVATE: A Solution Challenge" (IntelliSwine)',
      issuer: 'Google Developer Groups (GDG) On Campus – USTP',
      date: 'April 2026',
      badge: '2nd Runner-Up',
      kind: 'award',
      gallery: [
        {
          src: null,
          label: 'Certificate / Award',
          caption: 'Official GDG USTP Solution Challenge 2nd Runner-Up certificate placeholder.',
        },
        {
          src: null,
          label: 'Event Photo',
          caption: 'Live pitching & awarding ceremony photo placeholder.',
        },
      ],
      detail:
        'Recognized for leading the development of IntelliSwine, an AI-assisted swine growth monitoring and early-alert application.',
    },
    {
      title: '10-Week Trailblazer Startup Lab Midyear Incubation Program (Grade: 1.00)',
      issuer: 'USTP Center for Entrepreneurship and Technology',
      date: 'August 2026',
      badge: 'Final Grade: 1.00',
      kind: 'incubation',
      gallery: [
        {
          src: null,
          label: 'Completion Certificate',
          caption: '10-Week Trailblazer Startup Lab completion certificate placeholder.',
        },
        {
          src: null,
          label: 'Demo Day Photo',
          caption: 'Startup Lab pitch & incubation cohort photo placeholder.',
        },
      ],
      detail:
        'Completed intensive startup incubation with the highest final grade (1.00) for the SwineFattening Decision Support System.',
    },
    {
      title: 'DevFest 2026 Buildathon Roadshow: Bukidnon Stop',
      issuer: 'Google Developer Group (GDG) Cagayan de Oro · Northern Bukidnon State College',
      date: 'November 7, 2026',
      badge: 'Certificate of Participation',
      kind: 'certificate',
      verifyId: '9WDD-FKC5',
      gallery: [
        {
          src: devfestCert,
          label: 'Certificate',
          caption: 'GDG Cagayan de Oro — DevFest 2026 Buildathon Roadshow Certificate (ID: 9WDD-FKC5).',
        },
        {
          src: null,
          label: 'Event Photo',
          caption: 'DevFest 2026 Bukidnon Stop buildathon event photo placeholder.',
        },
      ],
      detail:
        'Actively participated in building and innovating with Google technologies in the Agentic Era while contributing to the Northern Mindanao tech community.',
    },
    {
      title: 'Cisco Networking Academy (NetAcad): Network Technician Career Path',
      issuer: 'Cisco Networking Academy',
      date: 'Certified',
      badge: '6 Completed Modules',
      kind: 'training',
      gallery: [
        {
          src: null,
          label: 'NetAcad Certificate',
          caption: 'Cisco NetAcad Network Technician Career Path certificate placeholder.',
        },
        {
          src: null,
          label: 'Course Badges',
          caption: 'Completed 6 NetAcad module badges placeholder.',
        },
      ],
      detail:
        'Completed 6 modules covering Computer Networking, Device Configuration, Network Addressing, Security, IoT, and Troubleshooting.',
    },
    {
      title: 'First Honor Awardee — Academic Excellence Standing (GPA: 1.08)',
      issuer: 'USTP – Balubal Campus · BS Information Technology',
      date: 'AY 2024–2025',
      badge: 'Academic Honor · Placeholder',
      kind: 'award',
      isPlaceholder: true,
      gallery: [
        {
          src: null,
          label: 'Honor Certificate',
          caption: 'First & Second Honor Awardee certificate / Dean’s List proof placeholder.',
        },
        {
          src: null,
          label: 'Recognition Photo',
          caption: 'Academic recognition ceremony photo placeholder.',
        },
      ],
      detail:
        'Consistent First & Second Honor Awardee from 1st Year to Present, achieving a 1.08 GPA in 1st Semester AY 2024–2025. Swap with your official certificate scan when ready.',
    },
  ],
};
