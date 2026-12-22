import { useState } from 'react';
import {
  Code2,
  Database,
  Globe,
  KeyRound,
  Mail,
  Server,
  Smartphone,
  Sparkles,
  Wrench,
} from 'lucide-react';

const DEVICON_BASE = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons';

const logoUrls = {
  'React.js': `${DEVICON_BASE}/react/react-original.svg`,
  TypeScript: `${DEVICON_BASE}/typescript/typescript-original.svg`,
  JavaScript: `${DEVICON_BASE}/javascript/javascript-original.svg`,
  'Tailwind CSS': `${DEVICON_BASE}/tailwindcss/tailwindcss-original.svg`,
  'Three.js': 'https://cdn.simpleicons.org/threedotjs/ffffff',
  'Framer Motion': 'https://cdn.simpleicons.org/framer/0055FF',
  HTML5: `${DEVICON_BASE}/html5/html5-original.svg`,
  CSS3: `${DEVICON_BASE}/css3/css3-original.svg`,
  Java: `${DEVICON_BASE}/java/java-original.svg`,
  'Spring Boot': `${DEVICON_BASE}/spring/spring-original.svg`,
  'C#': `${DEVICON_BASE}/csharp/csharp-original.svg`,
  'ASP.NET Core': `${DEVICON_BASE}/dotnetcore/dotnetcore-original.svg`,
  PHP: `${DEVICON_BASE}/php/php-original.svg`,
  PostgreSQL: `${DEVICON_BASE}/postgresql/postgresql-original.svg`,
  'SQL Server': `${DEVICON_BASE}/microsoftsqlserver/microsoftsqlserver-original.svg`,
  MySQL: `${DEVICON_BASE}/mysql/mysql-original.svg`,
  H2: 'https://www.h2database.com/html/images/h2-logo-2.png',
  Redis: `${DEVICON_BASE}/redis/redis-original.svg`,
  Flyway: '/logos/flyway.png',
  Docker: `${DEVICON_BASE}/docker/docker-original.svg`,
  Vercel: 'https://cdn.simpleicons.org/vercel/ffffff',
  Render: 'https://cdn.simpleicons.org/render/46E3B7',
  Unity: 'https://cdn.simpleicons.org/unity/ffffff',
  'Git & GitHub': `${DEVICON_BASE}/git/git-original.svg`,
  Postman: `${DEVICON_BASE}/postman/postman-original.svg`,
  Bruno: 'https://www.usebruno.com/bruno-logo.png',
  'Brevo Email API': 'https://cdn.simpleicons.org/brevo/0B996E',
  'JWT Auth': 'https://www.jwt.io/icon/48?50ded677a314a04f',
};

const fallbackIcons = {
  'Progressive Web App (PWA)': Smartphone,
  'RESTful APIs': Server,
  'JWT Auth': KeyRound,
  H2: Database,
  Flyway: Database,
  IndexedDB: Database,
  'Custom Domain & DNS': Globe,
  'Brevo Email API': Mail,
  Bruno: Wrench,
  'Framer Motion': Sparkles,
};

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
          name === 'Vercel' || name === 'Three.js' || name === 'Unity'
            ? 'invert dark:invert-0'
            : ''
        }`}
      />
    );
  }

  const Fallback = fallbackIcons[name] || Code2;
  return <Fallback className="h-3.5 w-3.5 shrink-0 text-blue-500" aria-hidden="true" />;
}
