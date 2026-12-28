import { useState } from 'react';
import {
  BarChart3,
  Bell,
  Box,
  BrainCircuit,
  Code2,
  Cpu,
  Database,
  FileSpreadsheet,
  FileText,
  Gamepad2,
  Globe,
  KeyRound,
  Layers,
  Mail,
  MapPin,
  Server,
  ShieldCheck,
  Smartphone,
  Volume2,
  Wrench,
} from 'lucide-react';

const DEVICON_BASE = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons';

const logoUrls = {
  'React.js': `${DEVICON_BASE}/react/react-original.svg`,
  'Next.js': 'https://cdn.simpleicons.org/nextdotjs/ffffff',
  TypeScript: `${DEVICON_BASE}/typescript/typescript-original.svg`,
  JavaScript: `${DEVICON_BASE}/javascript/javascript-original.svg`,
  Vite: `${DEVICON_BASE}/vitejs/vitejs-original.svg`,
  'Tailwind CSS': `${DEVICON_BASE}/tailwindcss/tailwindcss-original.svg`,
  'Three.js': 'https://cdn.simpleicons.org/threedotjs/ffffff',
  'Framer Motion': 'https://cdn.simpleicons.org/framer/0055FF',
  Motion: 'https://cdn.simpleicons.org/framer/0055FF',
  Zustand: `${DEVICON_BASE}/zustand/zustand-original.svg`,
  HTML5: `${DEVICON_BASE}/html5/html5-original.svg`,
  'HTML5 Canvas': `${DEVICON_BASE}/html5/html5-original.svg`,
  CSS3: `${DEVICON_BASE}/css3/css3-original.svg`,
  Java: `${DEVICON_BASE}/java/java-original.svg`,
  'Spring Boot': `${DEVICON_BASE}/spring/spring-original.svg`,
  'Spring Security': 'https://cdn.simpleicons.org/springsecurity/6DB33F',
  Thymeleaf: 'https://cdn.simpleicons.org/thymeleaf/005F0F',
  Hibernate: `${DEVICON_BASE}/hibernate/hibernate-original.svg`,
  Maven: `${DEVICON_BASE}/maven/maven-original.svg`,
  'JUnit 5': `${DEVICON_BASE}/junit/junit-original.svg`,
  NUnit: 'https://nunit.org/img/nunit.svg',
  xUnit: 'https://avatars.githubusercontent.com/u/2092016?s=64',
  'Chart.js': 'https://cdn.simpleicons.org/chartdotjs/FF6384',
  Leaflet: 'https://cdn.simpleicons.org/leaflet/199900',
  'C#': `${DEVICON_BASE}/csharp/csharp-original.svg`,
  'ASP.NET Core': `${DEVICON_BASE}/dotnetcore/dotnetcore-original.svg`,
  '.NET Framework': `${DEVICON_BASE}/dot-net/dot-net-original.svg`,
  PHP: `${DEVICON_BASE}/php/php-original.svg`,
  PostgreSQL: `${DEVICON_BASE}/postgresql/postgresql-original.svg`,
  Neon: 'https://cdn.simpleicons.org/neon/00E599',
  'SQL Server': `${DEVICON_BASE}/microsoftsqlserver/microsoftsqlserver-original.svg`,
  MySQL: `${DEVICON_BASE}/mysql/mysql-original.svg`,
  H2: 'https://www.h2database.com/html/images/h2-logo-2.png',
  Redis: `${DEVICON_BASE}/redis/redis-original.svg`,
  Flyway: '/logos/flyway.png',
  Docker: `${DEVICON_BASE}/docker/docker-original.svg`,
  Vercel: 'https://cdn.simpleicons.org/vercel/ffffff',
  'Vercel Blob': 'https://cdn.simpleicons.org/vercel/ffffff',
  'Cloudflare Workers': 'https://cdn.simpleicons.org/cloudflareworkers/F38020',
  'Cloudflare D1': 'https://cdn.simpleicons.org/cloudflare/F38020',
  'Radix UI': 'https://cdn.simpleicons.org/radixui/ffffff',
  Render: 'https://cdn.simpleicons.org/render/46E3B7',
  Unity: 'https://cdn.simpleicons.org/unity/ffffff',
  'Android APK': `${DEVICON_BASE}/android/android-original.svg`,
  WebGL: 'https://cdn.simpleicons.org/webgl/990000',
  WebGL2: 'https://cdn.simpleicons.org/webgl/990000',
  'itch.io': 'https://cdn.simpleicons.org/itchdotio/FA5C5C',
  Vitest: `${DEVICON_BASE}/vitest/vitest-original.svg`,
  'Gemini AI': 'https://cdn.simpleicons.org/googlegemini/4285F4',
  PWA: 'https://cdn.simpleicons.org/pwa/5A0FC8',
  'Progressive Web App (PWA)': 'https://cdn.simpleicons.org/pwa/5A0FC8',
  'Git & GitHub': `${DEVICON_BASE}/git/git-original.svg`,
  Postman: `${DEVICON_BASE}/postman/postman-original.svg`,
  Bruno: 'https://www.usebruno.com/bruno-logo.png',
  'Brevo Email API': 'https://cdn.simpleicons.org/brevo/0B996E',
  Brevo: 'https://cdn.simpleicons.org/brevo/0B996E',
  'JWT Auth': 'https://www.jwt.io/icon/48?50ded677a314a04f',
  JWT: 'https://www.jwt.io/icon/48?50ded677a314a04f',
};

const fallbackIcons = {
  PWA: Smartphone,
  'Progressive Web App (PWA)': Smartphone,
  'RESTful APIs': Server,
  'REST API': Server,
  'JWT Auth': KeyRound,
  JWT: KeyRound,
  H2: Database,
  Flyway: Database,
  Hibernate: Database,
  IndexedDB: Database,
  Neon: Database,
  'Custom Domain & DNS': Globe,
  'Brevo Email API': Mail,
  Brevo: Mail,
  Web3Forms: Mail,
  Bruno: Wrench,
  Maven: Wrench,
  'Framer Motion': Layers,
  Motion: Layers,
  'AI Integration': BrainCircuit,
  'Gemini AI': BrainCircuit,
  ShaderLab: Box,
  HLSL: Box,
  Lenis: Layers,
  'Spring Security': ShieldCheck,
  'Web Crypto API': ShieldCheck,
  'JUnit 5': ShieldCheck,
  NUnit: ShieldCheck,
  xUnit: ShieldCheck,
  'Chart.js': BarChart3,
  Leaflet: MapPin,
  '2D Game Dev': Gamepad2,
  'itch.io': Gamepad2,
  WebGL: Box,
  WebGL2: Box,
  Zustand: Layers,
  'Cloudflare Workers': Globe,
  'Cloudflare D1': Database,
  'Radix UI': Layers,
  'Web Push': Bell,
  'pdf-lib': FileText,
  'Web Audio API': Volume2,
  'Service Worker': Cpu,
  'Apache POI': FileSpreadsheet,
  'Apache PDFBox': FileText,
};

const MONO_DARK_INVERT = new Set([
  'Vercel',
  'Vercel Blob',
  'Three.js',
  'Unity',
  'Next.js',
  'Radix UI',
]);

export default function TechIcon({ name }) {
  const [failed, setFailed] = useState(false);
  const url = logoUrls[name];

  if (url && !failed) {
    return (
      <img
        src={url}
        alt=""
        aria-hidden="true"
        width="14"
        height="14"
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={`h-3.5 w-3.5 shrink-0 object-contain ${
          MONO_DARK_INVERT.has(name) ? 'invert dark:invert-0' : ''
        }`}
      />
    );
  }

  const Fallback = fallbackIcons[name] || Code2;
  return <Fallback className="h-3.5 w-3.5 shrink-0 text-blue-500" aria-hidden="true" />;
}
