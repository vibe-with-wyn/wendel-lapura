export const SIMPLE_CATEGORY_LABELS = {
  All: 'All',
  'Full-Stack': 'Business Systems',
  'Web Tool': 'Online Tools',
  'AI & PWA': 'Smart Apps',
  'Game Dev': 'Games',
  'Client Web': 'Client Websites',
};

export function getCategoryDisplayLabel(category, isSimple) {
  if (!isSimple) return category;
  return SIMPLE_CATEGORY_LABELS[category] || category;
}

export const SIMPLE_SERVICES = [
  {
    key: 'websites',
    title: 'Custom Websites & Client Portals',
    summary:
      'For businesses, brands, organizations, and independent creators who need everything in one fast, mobile-ready home. I build direct booking or inquiry flows and private portals so you can edit text, photos, and updates yourself without waiting on a developer.',
    outcomes: [
      'Designed around your brand, never a cookie-cutter template',
      'Private admin portal so you own future updates',
      'Booking calendars and inquiry forms straight to your inbox',
      'Fast and responsive on phones and desktop',
    ],
  },
  {
    key: 'systems',
    title: 'Custom Business Systems & Apps',
    summary:
      'When spreadsheets, paper logs, and manual follow-ups start costing you time or money, I build software tailored to your workflow. From staff and admin dashboards to offline-capable apps that keep working when internet drops.',
    outcomes: [
      'Role-based access for admins, staff, and clients',
      'Works offline and syncs automatically once signal returns',
      'Live tracking charts, thresholds, and early alerts',
      'One-click PDF, Excel, and CSV reports',
    ],
  },
  {
    key: 'tools',
    title: 'Interactive Web Tools & AI Features',
    summary:
      'Need a custom browser tool, visual studio, calculator, or practical AI assistant? I build interactive web apps that run directly in any browser with privacy baked in and no heavy software to install.',
    outcomes: [
      'Custom browser editors, generators, and print exports',
      'Interactive 2D and 3D experiences when your brand calls for it',
      'Practical AI helpers that respect user privacy',
      'Instant phone or desktop access with no login walls if not needed',
    ],
  },
  {
    key: 'launch',
    title: 'Full Delivery, Hosting & Handover',
    summary:
      'I handle the whole stretch from sorting out what problem we are actually solving to domain setup, fast cloud hosting, and clean documentation so you are never locked into expensive agency retainers.',
    outcomes: [
      'Scoped around real problems before anything gets built',
      'Custom domain, SSL security, and reliable cloud hosting',
      'Built to keep monthly running costs low',
      'Clean handover so your team can run it confidently',
    ],
  },
];

const SIMPLE_PROJECTS = {
  'swinefattening-dss': {
    title: 'SwineFattening Farm Manager',
    role: 'Lead App Builder',
    badge: 'Live App',
    context: 'Built for local hog raisers in Barangay Balubal, Cagayan de Oro',
    shortDesc:
      'A phone-friendly farm app that replaces paper notebooks and guesswork with clear growth forecasts, feeding guides, pen space checks, and offline saving when barn signal drops.',
    highlights: ['Works without internet', '3 local languages', 'Feed & pen alerts', 'Growth forecasts'],
    problem:
      'Local hog raisers in Barangay Balubal tracked feed, pig weights, and pen space on notebooks, wall calendars, and rough visual estimates. Because the numbers were hard to see together, slow growth, wasted feed, and crowded pens often went unnoticed until late in the cycle. Existing foreign farm apps required expensive barn hardware, constant internet, and overseas feeding charts that did not fit Philippine farms.',
    decisions: [
      {
        call: 'Clear growth forecasts farmers can check against real weigh-ins',
        reasoning:
          'Generic AI advice often guessed wrong, and commercial farm data is locked behind private companies. Using a proven livestock growth formula lets farmers enter sample weights and see a realistic, easy-to-verify weight forecast for every pen.',
      },
      {
        call: 'Saves daily farm logs even with zero cell signal',
        reasoning:
          'Barns in rural areas frequently lose signal in the middle of chores. The app saves daily feed, weight, and health logs right on the farmer’s phone and uploads everything automatically once signal comes back.',
      },
      {
        call: 'Built-in Philippine feeding and pen space rules',
        reasoning:
          'Instead of flipping through printed charts or guessing rations, farmers get stage-by-stage feeding plans and pen space checks adjusted for local weather, local feed sacks, and safe space per pig.',
      },
    ],
    resultMetrics: [
      { value: '60 farmers', label: 'Tested on real farms in Balubal' },
      { value: '84.4%', label: 'Rated useful for daily & offline work' },
      { value: '3 languages', label: 'English, Tagalog & Cebuano' },
    ],
    result:
      'Live at swinefattening.app in English, Tagalog, and Cebuano. Field testing in Barangay Balubal showed strong trust in offline saving and daily tracking, while real barn use also showed where typing on small phone screens can be made faster.',
    nextStepLabel: 'What is next',
    nextStep:
      'Make daily entry faster with simple plus-and-minus buttons and quick presets, add clearer offline sync badges with local backups, and help farmers compute the lowest-cost feed mix using local prices.',
    galleryCaptions: {
      'Farmer Overview':
        'Live batch summary showing average pig weight, daily gain, feed efficiency, survival rate, and pen-by-pen comparisons.',
      'Gompertz Growth Curve':
        'Weight chart comparing real farm weigh-ins against target growth ranges across starter, grower, and finisher stages.',
      'Adaptive Feeding Plan':
        'Stage-by-stage feeding guide showing daily rations and estimated 50kg feed sacks needed.',
      'Performance & Reorder Guide':
        'Pen summary and 7-day feed stock alerts so farmers know when to restock before running low.',
      'PAES 401 Pen Capacity':
        'Top-down pen space checker that warns when a pen gets too crowded as pigs grow.',
      'Daily Farm Logbook':
        'Simple phone logbook for recording daily feed, sample weights, health checks, and vaccines even with no signal.',
      'Offline Sync Queue':
        'Saved barn entries waiting safely on the phone until internet returns for automatic upload.',
      'Admin & Standards Control':
        'Admin view for managing farmer accounts, feeding guides, and activity history.',
    },
    galleryLabels: {
      'Gompertz Growth Curve': 'Weight Growth Chart',
      'PAES 401 Pen Capacity': 'Pen Space Checker',
      'Offline Sync Queue': 'Offline Saved Logs',
    },
  },

  slap228: {
    title: 'Slap228: Online Sticker & Print Studio',
    role: 'Solo Builder & Designer',
    badge: 'Live Tool',
    context: 'Free browser sticker maker and print sheet tool with no account needed',
    shortDesc:
      'An instant browser studio for designing street-style stickers, chrome lettering, and printable sticker sheets right on your screen, with no watermarks and no sign-up wall.',
    highlights: ['36 sticker styles', '317 fonts', 'Print-ready PDF sheets', 'No account needed'],
    problem:
      'Most free online sticker makers only offer outdated templates that look stiff and generic, then stamp a watermark on your artwork or ask for a paid login just to save one clean image. Getting a sharp custom sticker or ready-to-print sheet usually meant buying heavy desktop design software.',
    decisions: [
      {
        call: 'Fast live previews with realistic metallic and foil effects',
        reasoning:
          'Simple flat designs load instantly, while realistic finishes like liquid chrome, gold, holographic foil, and print grit turn on smoothly so your browser stays fast while you edit.',
      },
      {
        call: 'Tap any part of a sticker to recolor it cleanly',
        reasoning:
          'Keeping the background, main lettering, and extra stickers on separate layers lets you drag, resize, and recolor individual details in milliseconds without ruining crisp black outlines.',
      },
      {
        call: 'Everything stays on your device with ready-to-print sheet exports',
        reasoning:
          'Your designs save privately in your browser instead of uploading to a server, so nothing gets locked behind an account. When you are ready to print, the tool packs your stickers straight onto A4, US Letter, or 4x6 label PDFs.',
      },
    ],
    resultMetrics: [
      { value: '36 styles', label: 'Ready-to-customize sticker templates' },
      { value: '317 fonts', label: 'Built-in fonts + upload your own' },
      { value: '5 downloads', label: 'Print PNG, chat image, vector & PDF' },
    ],
    result:
      'Live online with no accounts, no watermarks, and 81 built-in stickers. Visitors can preview their text across all 36 styles at once, wrap their own logos in thick vinyl borders, share remix links, and download print-ready sheets in seconds.',
    nextStepLabel: 'What is next',
    nextStep:
      'Add cleaner cut-line vector downloads for vinyl plotters, shareable style packs, and smoother touch controls on phones.',
    galleryCaptions: {
      'Live Specimen Wall':
        'Type your text once and see it styled live across 36 sticker templates at the same time.',
      '36 Street-Culture Cuts':
        'Browse shipping-label tags, classic name stickers, crate graphics, badges, and oval decals.',
      'Studio Canvas & Color Remap':
        'Full sticker editor with 81 built-in graphics, one-tap color swaps, and vinyl or holographic foil finishes.',
      'Multi-Format Export':
        'Copy straight to clipboard or save high-resolution transparent images, chat stickers, and vector files.',
      'Die-Cut Drop Tool':
        'Drop in any logo or transparent image to wrap it in a clean vinyl border, foil shine, or label frame.',
      'Printable Slap Sheet':
        'Arrange your saved stickers onto A4, US Letter, or 4x6 printable PDF sheets with optional cut guides.',
    },
    galleryLabels: {
      'Live Specimen Wall': 'Live Style Preview',
      'Studio Canvas & Color Remap': 'Sticker Editor',
      'Die-Cut Drop Tool': 'Logo Sticker Maker',
      'Printable Slap Sheet': 'Print Sheet Packer',
    },
  },

  waitwhat: {
    title: 'WaitWhat: Daily Tech News & Plain-English Reader',
    role: 'Solo App Builder',
    badge: 'Live App',
    context: 'Free daily tech digest app with a one-tap plain-English mode and phone alerts',
    shortDesc:
      'A daily tech digest that tracks trending tools, online debates, and new terms from across the web, with a one-tap "Confused?" button that explains any topic in simple everyday English.',
    highlights: ['One-tap plain English', 'Daily morning alerts', 'No login needed', 'Free to run'],
    problem:
      'Step away from tech news for a few days and suddenly everyone is talking about new tools and buzzwords you have never heard before. Catching up usually meant spending hours scrolling noisy comment threads full of hype.',
    decisions: [
      {
        call: 'Both expert and plain-English versions ready instantly',
        reasoning:
          'Every story is summarized in two ways ahead of time: a straight breakdown separating hype from reality, and a simple everyday explanation with an analogy. Tapping "Confused?" switches views instantly, even offline.',
      },
      {
        call: 'Smart daily schedule that keeps running costs at zero',
        reasoning:
          'Checking 12 broad topics every morning on a rotating schedule covers everything every three days while staying inside free cloud limits, with built-in safeguards so public refresh clicks never overload the app.',
      },
      {
        call: 'Private bookmarks and morning phone alerts with no account',
        reasoning:
          'Visitors do not have to create yet another password. Saved items and muted topics stay privately on each person’s own phone or computer, and anyone can turn on optional 8:30 AM daily alerts.',
      },
    ],
    resultMetrics: [
      { value: '5 sources', label: 'Tracks top tech communities daily' },
      { value: '12 topics', label: 'Updated on a rotating daily schedule' },
      { value: 'Free to run', label: 'Zero monthly server or account fees' },
    ],
    result:
      'Live online with no login wall, four clean reading feeds, hype-free summaries, and daily morning notifications across Windows, Android, and iPhone home screens.',
    nextStepLabel: 'What is next',
    nextStep:
      'Add easy feed exports per topic, search across older 30-day archives, and an optional once-a-week digest for readers who want fewer alerts.',
    galleryCaptions: {
      'Live Tech Radar Feed':
        'Clean daily feed sorted into four categories with Hype vs. Reality notes, search, and a public refresh button.',
      'Plain English "Confused?" Mode':
        'One-tap switch that turns dense tech posts into simple English, an everyday analogy, and a 10-second takeaway.',
      'Card Breakdown & Sources':
        'Full story view showing what is real, why it matters, original discussion links, and personal Save buttons.',
      'Push Alerts & 12 Watched Topics':
        'Settings panel for turning on 8:30 AM phone alerts and hiding topics you do not care about.',
      'Issue & Topic Suggestions':
        'Built-in feedback form for reporting problems or suggesting new topics to follow.',
    },
    galleryLabels: {
      'Live Tech Radar Feed': 'Daily News Feed',
      'Push Alerts & 12 Watched Topics': 'Alerts & Topic Filters',
    },
  },

  intelliswine: {
    title: 'IntelliSwine: Early Farm Health & Growth Alerts',
    role: 'Lead App Builder',
    badge: '2nd Runner-Up Award',
    context: 'Award-winning prototype at the GDG USTP Solution Challenge',
    shortDesc:
      'The award-winning first version behind SwineFattening, built to track pig growth and warn farmers early when a pen falls behind target weight or faces health risks.',
    highlights: ['2nd Runner-Up award', 'Early growth alerts', 'Pen health tracking', 'Led to full live app'],
    problem:
      'Small hog raisers often realize a batch is falling behind only close to market day, after weeks of feed have already been spent. Without an early warning view over weight and health logs, small issues quietly turn into costly losses.',
    decisions: [
      {
        call: 'Focused on early warning alerts first',
        reasoning:
          'Under tight competition deadlines, packing too many features risks breaking the live demo. Focusing on daily logs, growth charts, and clear early warnings made the product easy for judges and farmers to follow.',
      },
      {
        call: 'Clear farm rules paired with smart checks',
        reasoning:
          'Incomplete weigh-ins can easily trigger false alarms. Checking clear rules like herd consistency, pen space, and health counts alongside growth trends kept alerts practical and trustworthy.',
      },
      {
        call: 'Fast live test before building the full offline version',
        reasoning:
          'Testing a lean online version first let us gather direct feedback from competition judges and local agriculture mentors before investing in full offline barn support.',
      },
    ],
    resultMetrics: [
      { value: '2nd Runner-Up', label: 'GDG On Campus USTP Challenge' },
      { value: '7 screens', label: 'Core tracking & alert views' },
      { value: 'Foundation', label: 'Grew into SwineFattening live app' },
    ],
    result:
      'Judges and local agriculture mentors praised the early growth and health alerts. Testing this first build also taught us exactly what rural barns needed next.',
    nextStepLabel: 'How it grew',
    nextStep:
      'We used every lesson from this prototype to build the full SwineFattening app from the ground up, adding reliable growth projections, offline saving for weak-signal barns, and built-in feeding guides.',
    galleryCaptions: {
      'Monitoring & Alerts':
        'Clear warning panel showing herd balance, pen space per pig, health status, and early slow-growth alerts.',
      'AI Growth Analytics':
        'Early growth chart comparing actual pig weights against expected market targets.',
    },
    galleryLabels: {
      'AI Growth Analytics': 'Growth Tracking Chart',
    },
  },

  'codequest-chronicles-of-code': {
    title: 'CodeQuest: Coding Adventure Game',
    role: 'Solo Game Builder',
    badge: 'Playable Game',
    context: '2D adventure game teaching programming basics on computer and Android',
    shortDesc:
      'A 2D adventure game where students explore Oak Woods, solve short coding puzzles to unlock elemental powers, and battle bosses right in a browser or on Android phones.',
    highlights: ['Play in browser & Android', 'Learn by playing', 'Story quests & bosses', '5 beginner lessons'],
    problem:
      'Many beginners struggle to stay focused on dry textbook coding lessons when they would much rather play games. CodeQuest weaves beginner programming lessons straight into an adventure game so practice feels fun.',
    decisions: [
      {
        call: 'Lessons built straight into the adventure',
        reasoning:
          'Instead of separating quizzes into a boring menu, each short coding puzzle unlocks powers and moves the story forward with helpful hints from an in-game mentor.',
      },
      {
        call: 'Clean controls on both computers and phone touchscreens',
        reasoning:
          'Pausing character movement whenever dialogue or a puzzle pops up prevents accidental button taps, making the game smooth on both a keyboard and an Android touchscreen.',
      },
      {
        call: 'Quick to open with no heavy download',
        reasoning:
          'Students give up quickly if an educational game takes forever to install. Keeping the game lightweight lets anyone play straight in a web browser or install the compact Android app.',
      },
    ],
    resultMetrics: [
      { value: '2 ways to play', label: 'Web browser & Android phone app' },
      { value: 'Lightweight', label: 'Fast-loading 57 MB browser game' },
      { value: '5 lessons', label: 'Beginner coding topics built in' },
    ],
    result:
      'Published free to play online with an Android download, giving students an engaging adventure game with selectable heroes, story quests, elemental powers, and boss battles.',
    nextStepLabel: 'What is next',
    nextStep:
      'Make it easy to add new story chapters covering deeper programming lessons and smarter hints without rebuilding the core game.',
    galleryCaptions: {
      'Hero Class Selection':
        'Choose your character class (Swordsman, Mage, or Archer) before starting the adventure.',
      'Trial of the Water Rune':
        'Interactive coding puzzle with instant helpful hints that unlocks elemental powers.',
      'Oak Woods & Mentor Arin':
        'Story scenes where mentor Arin introduces coding basics as part of the quest.',
      'Elemental Rune Trails':
        'Adventure levels with collectible elemental powers and on-screen mobile controls.',
      'Quest Log HUD':
        'Clear mission tracker showing your current objective step by step.',
      'Skull Cave Boss Fight':
        'Boss encounter using unlocked elemental abilities in the Skull Cave.',
      'Dungeon Necromancer':
        'Dungeon battle with magic effects and skill timers.',
      'Oak Woods Combat':
        'Action combat along the Oak Woods village trail.',
      'Cavern Stone Golem':
        'Underground level with mobile touch controls and a stone boss encounter.',
    },
    galleryLabels: {
      'Quest Log HUD': 'Mission Tracker',
    },
  },

  haraya: {
    title: 'Haraya: Private Safety & Legal Help App',
    role: 'App & Privacy Builder',
    badge: 'Live App',
    context: 'Discreet phone safety and legal help app for the Philippines',
    shortDesc:
      'A discreet safety app disguised as a simple Quick Notes checklist, with a private on-phone evidence locker, one-tap emergency SOS alerts, verified Philippine hotlines, and a privacy-first legal guide.',
    highlights: ['Notes app disguise', 'Private phone locker', '4 Philippine languages', 'Works offline'],
    problem:
      'Anyone dealing with abuse, stalking, harassment, or online blackmail in the Philippines faces real danger if someone checks their phone. People also worry about sharing sensitive details online, and emergencies often happen where internet signal is unreliable.',
    decisions: [
      {
        call: 'Strips out personal details automatically before asking AI for help',
        reasoning:
          'Typing phone numbers, names, or addresses into an online assistant carries privacy risks. The app automatically removes personal details on the user’s phone first so private info stays off outside servers.',
      },
      {
        call: 'Offline Philippine legal guides ready even without signal',
        reasoning:
          'An online-only helper fails when signal drops. Pairing AI assistance with built-in offline guides on key Philippine protection laws keeps clear guidance available anytime.',
      },
      {
        call: 'Disguised as an everyday Notes app with encrypted backups',
        reasoning:
          'An obvious safety icon can put someone at risk if their phone is inspected. Haraya opens as a plain Notes checklist unlocked by a secret word (plus a decoy screen if forced open), includes a Quick Exit button, locks automatically after 60 seconds, and saves locked evidence backups.',
      },
    ],
    resultMetrics: [
      { value: '4 languages', label: 'English, Tagalog, Cebuano & Ilocano' },
      { value: 'Locked vault', label: 'Password-protected private backups' },
      { value: 'Discreet', label: 'Notes disguise & instant Quick Exit' },
    ],
    result:
      'Live and installable on phones, bringing together one-tap emergency SOS messaging with live location, verified 24/7 Philippine hotlines, an emergency Go-Bag checklist, a private evidence locker, and privacy-focused legal guidance.',
    nextStepLabel: 'What is next',
    nextStep:
      'Add fingerprint or Face ID unlock alongside the secret search word, strengthen on-phone storage locks, and explore fully offline AI guidance that needs zero internet at all.',
    galleryCaptions: {
      'Safety Landing & Quick Exit':
        'Main view with an instant Quick Exit escape button, Notes disguise switch, emergency numbers, and 4-language selector.',
      'AI Legal Triage Chatbot':
        'Guided Philippine law assistant that removes personal details before asking for help and still works offline.',
      'Private Session & SOS':
        'Offline-ready safety dashboard with one-tap SOS location alerts, 911 fallback, locker access, and auto-lock.',
      'Private Evidence Locker':
        'On-phone locker for safely saving photos, voice notes, documents, and incident logs with password-locked backups.',
      'Notes Camouflage Mode':
        'Everyday Quick Notes disguise that hides the safety app and clears active messages when locked.',
      'PH Emergency Hotlines':
        'One-tap directory of verified 24/7 Philippine crisis and free legal aid hotlines (911, 177, 1343, PAO).',
    },
    galleryLabels: {
      'AI Legal Triage Chatbot': 'Private Legal Guide',
      'Notes Camouflage Mode': 'Quick Notes Disguise',
    },
  },

  'slime-dash': {
    title: 'Slime Dash: 2D Arcade Platformer',
    role: 'Solo Game Builder',
    badge: 'Playable Game',
    context: 'Fast-paced 2D pixel-art mobile and browser game',
    shortDesc:
      'A colorful 2D arcade game where players guide a bouncing slime over cavern spikes, collect coins, hit checkpoints, and reach stage portals on Android phones or desktop.',
    highlights: ['Android phone app', 'Responsive touch controls', 'Checkpoints & auto-save', '3-heart arcade loop'],
    problem:
      'Many mobile platform games feel frustrating because jumps fail near ledges, thumb buttons get stuck, or one mistake sends you all the way back to the beginning. Slime Dash was built to nail tight, responsive mobile controls and fair checkpoint flow.',
    decisions: [
      {
        call: 'Reliable jump detection and clean mobile touch buttons',
        reasoning:
          'Sliding a thumb off an on-screen arrow button can freeze a character in place. Tightening edge jump checks and touch-release handling keeps movement snappy and predictable.',
      },
      {
        call: 'Fair 3-heart checkpoints with automatic progress saving',
        reasoning:
          'Restarting an entire stage after one mistake kills the fun. Placing checkpoints mid-level and auto-saving unlocked stages and coins makes retrying quick and rewarding.',
      },
      {
        call: 'Action sounds synced directly to character movement',
        reasoning:
          'Matching jump, bounce, coin, and hazard sound effects straight to each animation keeps audio crisp and properly timed on both phones and computers.',
      },
    ],
    resultMetrics: [
      { value: 'Android & Web', label: 'Playable APK & online page' },
      { value: '12 checks', label: 'Automated gameplay tests built in' },
      { value: 'Auto-saved', label: 'Checkpoints, portals & unlocked stages' },
    ],
    result:
      'Released with a downloadable Android app and online listing, including an interactive tutorial, unlockable cavern stages, saved coin scores, and automated checks to keep gameplay reliable.',
    nextStepLabel: 'What is next',
    nextStep:
      'Fix the browser playback issue on itch.io, add 10+ new stages, introduce background music, and add unlockable slime looks.',
    galleryCaptions: {
      'Title Menu & Cave Setting':
        'Pixel-art cavern start screen with quick entry into the game or tutorial.',
      'Stage Start & HUD':
        'Opening level with the 3-heart counter, coin tracker, pause button, and thumb-friendly mobile controls.',
      'Squash Physics & Hazards':
        'Bouncy slime animations timing jumps past floor spikes to grab coins.',
      'Platforming & Checkpoints':
        'Floating cavern platforms with checkpoint statues that save your spot.',
      'Stage Exit Portal':
        'Reaching the glowing portal at the end of a level to unlock the next stage.',
    },
    galleryLabels: {
      'Stage Start & HUD': 'Opening Stage',
      'Squash Physics & Hazards': 'Spikes & Coin Jumps',
    },
  },

  lactofeedmoo: {
    title: 'LactoFeedMoo: Smart Dairy Farm Platform',
    role: 'Lead System Builder',
    badge: 'Multi-Role System',
    context: 'Farm, Veterinarian, and Admin platform for dairy cattle herds',
    shortDesc:
      'A dairy herd management platform that tracks feed and milk output per cow, flags early health drops automatically, and connects farmers straight to assigned veterinarians.',
    highlights: ['3 separate portals', 'Early health alerts', 'Feed vs. milk tracking', 'PDF & Excel reports'],
    problem:
      'Small and medium dairy farms still track feed and milk yields on paper, while commercial farm sensor suites cost far too much. Without clear daily history for each cow, early warning signs of common dairy illnesses get missed until production drops sharply.',
    decisions: [
      {
        call: 'Tracks feed efficiency per cow instead of blurry herd averages',
        reasoning:
          'Whole-herd averages hide individual problems because cows produce different amounts at each stage of lactation. Matching each cow’s daily feed to her milk output gives farmers a clear picture of feeding efficiency.',
      },
      {
        call: 'Automatic daily health alerts compared to each cow’s own normal',
        reasoning:
          'One fixed target triggers false alarms across different cows. Comparing each cow against her own 7-day normal flags sudden drops in feed or milk early, grouping alerts by urgency so staff act fast.',
      },
      {
        call: 'Structured farmer-to-vet case handoff',
        reasoning:
          'Separating Farmer, Veterinarian, and Admin portals keeps records clean. Only assigned vets can log diagnoses and mark cases under treatment or resolved, while farmers automatically see every update.',
      },
    ],
    resultMetrics: [
      { value: '2 smart checks', label: 'Feed efficiency & health alerts' },
      { value: '3 portals', label: 'Separate views for Admin, Farmer & Vet' },
      { value: '3 exports', label: 'Download CSV, PDF & Excel reports' },
    ],
    result:
      'Built a complete multi-role dairy system covering herd profiles, automatic lactation stage tracking, visual charts, linked veterinarian diagnoses, email account notices, and downloadable farm and audit reports.',
    nextStepLabel: 'What is next',
    nextStep:
      'Add mobile-friendly offline logging for barns with weak signal and SMS notifications for urgent veterinarian alerts.',
    galleryCaptions: {
      'Farmer Overview':
        'Daily dairy summary showing active milking cows, total feed, milk output, and pending health alerts.',
      'Cow Registry':
        'Individual cow directory with health status, lactation stage, and quick access to daily history.',
      'Milk Yield Logs':
        'Easy daily milk tracking with trends and stage comparisons across the herd.',
      'Lactation Phases':
        'Automatic Early, Mid, and Late lactation tracking with dry-off and calving records.',
      'Feed-to-Yield Analytics':
        'Clear charts showing how well daily feed turns into milk output across every stage.',
      'Veterinarian Portal':
        'Dedicated vet workspace linking health alerts directly to diagnoses and treatment updates.',
      'Admin Control & Logs':
        'Admin dashboard for managing user accounts, farm assignments, and activity records.',
    },
    galleryLabels: {
      'Feed-to-Yield Analytics': 'Feed vs. Milk Charts',
    },
  },

  'kerls-music-portfolio': {
    title: 'Kerls: Artist Website & Self-Editable Portal',
    role: 'Website Designer & Builder',
    badge: 'Live Client Site',
    context: 'Custom website, listening room, and self-service editor for CDO artist Kerls',
    shortDesc:
      'A custom website and music listening room for Cagayan de Oro R&B artist Kerls, with a working vinyl player, direct booking calendar, and a private portal so he can update releases and photos himself.',
    highlights: ['Edit your own site', 'Direct show bookings', 'Built-in music player', 'All links in one place'],
    problem:
      'Kerls’s songs, press photos, and streaming links were scattered across apps and Google Drive folders. Every time an event organizer or listener asked for his work, he had to send files manually. Worse, ordinary custom sites force artists to wait on a developer every time they drop a new song or photo.',
    decisions: [
      {
        call: 'Built-in private portal so the artist owns every update',
        reasoning:
          'Instead of charging monthly website-builder fees or making the artist message me for every edit, I built a password-protected portal right into the site. Kerls can upload new tracks or photos, preview changes live, and publish updates with one click.',
      },
      {
        call: 'Smooth interactive vinyl player that works great on phones',
        reasoning:
          'Visitors can spin and scrub through tracks on a visual vinyl turntable smoothly even on budget smartphones, turning casual visitors into real listeners.',
      },
      {
        call: 'Music keeps playing while visitors browse bookings and story',
        reasoning:
          'A clean welcome screen lets visitors enter with sound on or muted, and a slim music bar stays pinned as they read the bio or fill out a booking request so songs never cut off mid-listen.',
      },
    ],
    resultMetrics: [
      { value: 'Live site', label: 'Built for CDO artist Kerls' },
      { value: 'Self-editable', label: 'Artist updates songs & photos solo' },
      { value: 'Direct bookings', label: 'Date picker sends inquiries straight to inbox' },
    ],
    result:
      'Launched live for Cagayan de Oro artist Kerls, bringing his debut album Unrequited Love, singles, visuals, and streaming links into one home where show inquiries land straight in his inbox and he never waits on a developer for updates.',
    nextStepLabel: 'What is next',
    nextStep:
      'Add scheduled release countdowns, drag-and-drop track ordering in the portal, and simple listener and booking stats.',
    galleryCaptions: {
      'Neon Sound Gate':
        'Signature welcome screen letting visitors enter with music on or muted.',
      'Twilight Ocean Hero':
        'Atmospheric opening screen with event booking buttons and a continuous bottom music bar.',
      'Interactive Vinyl Turntable':
        'Hands-on vinyl player for listening to the 8-track album Unrequited Love and singles.',
      'Artist Bio & Liner Note':
        'Story section introducing Kerls and an interactive press-and-hold liner note.',
      'Visuals & Stills Rail':
        'Photo showcase gallery with fullscreen zoom.',
      'Event Booking & Venues':
        'Booking calendar with date picker, event type, budget options, venue search, and direct delivery to the artist.',
      'Artist Journey (/journey)':
        'Dedicated story page sharing Kerls’s musical background while songs keep playing.',
      'Artist Content Portal':
        'Private self-service editor letting Kerls upload new albums, singles, photos, and bio updates himself with live preview and one-click publishing.',
    },
    galleryLabels: {
      'Neon Sound Gate': 'Welcome Screen',
      'Twilight Ocean Hero': 'Home Screen',
      'Artist Journey (/journey)': 'Artist Story Page',
    },
  },

  'hrld-vicada-portfolio': {
    title: 'HRLD VICADA: 3D Artist Hub & Admin Portal',
    role: 'Website Designer & Builder',
    badge: 'Live Client Site',
    context: 'Interactive 3D music hub and self-editable portal for CDO artist HRLD VICADA',
    shortDesc:
      'A bold 3D artist hub for Cagayan de Oro musician HRLD VICADA with a rotating album showcase, music video grid, interactive sticker wall, direct show booking, and a private Admin Portal for solo updates.',
    highlights: ['Edit your own site', 'Interactive 3D intro', 'Direct show bookings', 'Reliable on every phone'],
    problem:
      'HRLD VICADA’s albums, music videos, press photos, and streaming links were spread across different apps and shared drives, slowing down show inquiries and making discovery harder. He needed an unforgettable visual site that still loads smoothly on any phone and lets him post new drops on his own.',
    decisions: [
      {
        call: 'Private Admin Portal for zero-wait release updates',
        reasoning:
          'Waiting on a developer slows down every new song, video clip, or photo drop. A built-in password-protected portal lets him manage albums, music videos, booking settings, and even drag stickers on his sticker wall with live draft preview and one-click publishing.',
      },
      {
        call: 'Eye-catching 3D intro with a built-in safety net for older phones',
        reasoning:
          'Heavy 3D visuals can fail on older or restricted in-app browsers like Messenger. Pairing the real-time 3D sculpted intro with an automatic sharp fallback ensures every fan and promoter sees a clean entrance on any device.',
      },
      {
        call: 'Smooth mobile audio and backup-protected booking inquiries',
        reasoning:
          'Multi-album playback stays smooth even on iPhone Safari, and show or feature inquiries pass through a dual-delivery setup so a booking message never quietly disappears.',
      },
    ],
    resultMetrics: [
      { value: 'Live site', label: 'Built for CDO artist HRLD VICADA' },
      { value: 'Self-editable', label: 'Private portal for songs, videos & stickers' },
      { value: 'Phone-safe 3D', label: 'Interactive visuals with automatic fallback' },
    ],
    result:
      'Live in production for Cagayan de Oro artist HRLD VICADA, putting his albums, video clips, press frames, and sticker archive in one memorable hub with direct booking delivery and full self-service control.',
    nextStepLabel: 'What is next',
    nextStep:
      'Add faster adaptive video streaming, scheduled release countdowns, and simple visitor and booking insights.',
    galleryCaptions: {
      '3D Bust Sound Gate':
        'Interactive 3D artist sculpture opening screen with smooth loading.',
      'Editorial Hero & Top Player':
        'High-contrast homepage with a sticky top music bar, streaming links, and album spotlight.',
      'Album & Catalog Orbit':
        'Rotating cover wheel linked to the tracklist player across all albums, EPs, and singles.',
      'Performance & MVs Grid':
        'Video showcase with Music Video and Live Performance filters and tap-for-sound previews.',
      'CDO 9000 Sticker Wall':
        'Playful sticker board where fans can drag graphics around or double-click stickers to play tracks.',
      'Press & Street Frames':
        'Organized press and street photography gallery with fullscreen view.',
      'Booking & Venues Modal':
        'Show and feature inquiry popup with calendar picker, venue lookup, and backup-protected email delivery.',
      'Admin Content Portal':
        'Private self-service portal for managing albums, tracks, video clips, sticker layout, and booking info with live preview and one-click publish.',
    },
    galleryLabels: {
      '3D Bust Sound Gate': '3D Welcome Screen',
      'Editorial Hero & Top Player': 'Home & Music Bar',
      'Booking & Venues Modal': 'Show Booking Form',
    },
  },
};

export function getProjectForMode(project, isSimple) {
  if (!isSimple) return project;
  const override = SIMPLE_PROJECTS[project.id];
  if (!override) return project;

  const gallery = Array.isArray(project.gallery)
    ? project.gallery.map((slide) => ({
        ...slide,
        label: override.galleryLabels?.[slide.label] || slide.label,
        caption: override.galleryCaptions?.[slide.label] || slide.caption,
      }))
    : project.gallery;

  return {
    ...project,
    title: override.title || project.title,
    role: override.role || project.role,
    badge: override.badge || project.badge,
    context: override.context || project.context,
    shortDesc: override.shortDesc || project.shortDesc,
    problem: override.problem || project.problem,
    decisions: override.decisions || project.decisions,
    resultMetrics: override.resultMetrics || project.resultMetrics,
    result: override.result || project.result,
    nextStepLabel: override.nextStepLabel || project.nextStepLabel,
    nextStep: override.nextStep || project.nextStep,
    highlights: override.highlights || [],
    gallery,
  };
}

export const SIMPLE_EXPERIENCE = [
  {
    role: 'Freelance Web & Software Builder',
    organization: 'Independent Clients · Cagayan de Oro',
    label: 'Client Work',
    summary:
      'Works directly with independent clients to turn scattered files, links, and rough ideas into custom live websites they can update on their own.',
    outcome: '2 Live Client Websites Shipped (Kerls & HRLD VICADA)',
    highlights:
      'Handled everything from planning and design to booking forms, interactive media, and private self-editable portals through live launch.',
  },
  {
    role: 'Product & Project Lead',
    organization: 'USTP Startup Lab & Capstone Project',
    label: 'Product Lead',
    summary:
      'Led a student team from interviewing local farmers in Barangay Balubal through designing, testing in real barns, and 10-week startup training.',
    outcome: '1.00 Top Startup Grade & 60-Farmer Field Test',
    highlights:
      'Guided the team from listening to real farmer pain points through planning, testing on 60 local farms, and launching the live app.',
  },
  {
    role: 'Head of Events & Management',
    organization: 'ISDA Balubal · CEDO City Scholars',
    label: 'Community Leadership',
    summary:
      'Plans events, logistics, and volunteer teams for Cagayan de Oro City scholars and community activities in Balubal.',
    outcome: 'Scholar Assemblies & Community Events Delivered',
    highlights:
      'Coordinated schedules, volunteer committees, and on-site logistics so scholar assemblies and local drives ran on time.',
  },
  {
    role: 'Competition Builder & Presenter',
    organization: 'Google Developer Group USTP · Solution Challenge',
    label: 'Competitions',
    summary:
      'Turns rough ideas into working demos under tight competition deadlines, keeping focus on real problems that hold up in live judging.',
    outcome: '2nd Runner-Up · INNOVATE Solution Challenge',
    highlights:
      'Planned and built the IntelliSwine early-alert app under tight deadlines, leading the live demo and presentation to judges.',
  },
];

export const SIMPLE_TIMELINE = [
  {
    year: '2023',
    shortTitle: 'From high school agriculture to building my first apps from scratch.',
    label: 'Where it started',
    title: 'From high school agriculture to building my first apps from scratch.',
    paragraphs: [
      'I wanted to work with computers ever since I was a kid who loved games. In senior high, budget limits made an IT strand hard to take, so I chose Agri-Fishery Arts at Balubal National High School instead. It was the practical path at the time, and I graduated With Honors while genuinely enjoying hands-on farm work.',
      'In my first year of college, I taught myself how to build software almost every day from scratch using guides, practice drills, and advice from experienced builders. I started by making a simple desktop calculator, then a library tracking system, and then my first websites for school projects. Building those real projects is where clean planning and reliable work habits actually stuck.',
    ],
    highlight: 'Agri-Fishery Honors · USTP Balubal · First Apps Built',
  },
  {
    year: '2024',
    shortTitle: 'Picking up new tools fast and building real projects every day.',
    label: 'Building daily habits',
    title: 'Picking up new tools fast and building real projects every day.',
    paragraphs: [
      'Second year pushed me to expand beyond my first set of tools. When an instructor questioned my first choice of software tools, I did not argue. I taught myself a second major set of tools from scratch too. Because I already understood the core rules of how reliable websites and apps work, learning a new system clicked much faster than I expected.',
      'Around the same time, I built a habit of creating complete small projects on my own outside class and treating every assignment like real client work. Designing full systems from start to finish trained me to think ahead about reliability and ease of use, which carried straight into my grades and certifications.',
    ],
    highlight: '1.08 Peak Honor GPA · 5 Cisco Networking Certificates',
  },
  {
    year: '2025',
    shortTitle: 'Competitions, founder rooms, and testing my farm app in real barns.',
    label: 'Real-world testing',
    title: 'Competitions, founder rooms, and testing my farm app in real barns.',
    paragraphs: [
      'In third year, my instructors pushed me out of the classroom into tech competitions and startup events. Being in those rooms raised my standards. Learning directly from experienced professionals and startup founders gave me a much clearer bar for what helpful, dependable software looks like.',
      'That was also the year I started our capstone project, a farm management app for hog raisers in Barangay Balubal. It brought long nights, setbacks, and real pressure leading a team through farm visits, yet by God’s grace we pushed through and saw my high school agriculture roots meet my software work. On the side, I also built two playable 2D games to sharpen my feel for smooth, enjoyable interfaces.',
    ],
    highlight: 'Balubal Farm App · Competitions · 2 Playable Games',
  },
  {
    year: '2026',
    shortTitle: 'Launching client websites and staying sharp in the AI era.',
    label: 'Client work & today',
    title: 'Launching client websites and staying sharp in the AI era.',
    paragraphs: [
      'By fourth year, I started finding my own clients and solving their everyday bottlenecks with custom websites. That included building sites for local artists and independent clients in Cagayan de Oro, complete with private self-service portals so they can update photos, tracks, and details themselves instead of waiting on a developer.',
      'Alongside client work, our team won 2nd Runner-Up in the GDG USTP Solution Challenge, finished USTP’s 10-Week Trailblazer Startup Lab with a top 1.00 grade, and joined regional Google builder events. I also built a private safety app and a smart dairy platform, led events for ISDA Balubal city scholars, and with God’s guidance I keep learning every day to build better tools in the AI era.',
    ],
    highlight: 'Client Launches · GDG 2nd Runner-Up · 1.00 Startup Lab',
  },
];

export const SIMPLE_PRINCIPLES = [
  {
    lead: 'Solid basics make',
    accent: 'any new project move fast.',
    body: 'Learning how reliable apps fit together from first principles means I can pick up whatever tool fits a client’s budget instead of forcing one rigid template.',
  },
  {
    lead: 'Practice on small things',
    accent: 'even when nobody asks.',
    body: 'Building personal tools and full practice systems outside class trained me to catch issues early long before taking on paying clients.',
  },
  {
    lead: 'Spend time in rooms',
    accent: 'that raise your standards.',
    body: 'Presenting in competitions and startup programs alongside real founders changed how I judge my work: if real people cannot use it easily, it is not done.',
  },
  {
    lead: 'Build around how people',
    accent: 'actually work day to day.',
    body: 'For local hog raisers, that meant working without internet in rural barns. For local artists, it meant giving them a simple portal to edit their own sites.',
  },
  {
    lead: 'Real launches take',
    accent: 'patience and follow-through.',
    body: 'Testing an app with 60 real users brought setbacks and late nights, and working through those real-world bumps taught me more than any classroom exercise.',
  },
  {
    lead: 'Keep learning',
    accent: 'as the tools evolve.',
    body: 'From my very first desktop calculator to building modern websites and AI helpers today, staying curious is how I keep delivering better work.',
  },
];

export const SIMPLE_MILESTONE_REEL = [
  {
    tag: 'Client Work · CDO',
    title: 'Custom Client Websites & Portals',
    role: 'Custom websites for independent clients in Cagayan de Oro, built with interactive showcases, direct booking flows, and private self-editable portals',
  },
  {
    tag: 'Startup Lab · 1.00 Top Grade',
    title: 'SwineFattening Farm App',
    role: 'Led delivery of an offline-ready farm app tested directly with 60 hog raisers in Barangay Balubal',
  },
  {
    tag: 'Innovation Award · 2nd Runner-Up',
    title: 'IntelliSwine & Regional Events',
    role: 'Fast prototype building and live presentations across Northern Mindanao tech competitions',
  },
  {
    tag: 'City Scholarship · CDO',
    title: 'ISDA Balubal Association: Events Head',
    role: 'Organizing scholar assemblies and community programs ("Turning plans into moments that matter")',
  },
];

export const SIMPLE_EDUCATION = [
  {
    degree: 'Bachelor of Science in Information Technology',
    school: 'University of Science and Technology of Southern Philippines · Balubal Campus',
    period: 'Expected 2027',
    summary:
      'Consistent First and Second Honor student since first year, reaching a 1.08 First Honor grade average as a Cagayan de Oro City scholar.',
    highlight: '1.08 Peak GPA · City Scholar',
  },
  {
    degree: 'Senior High School · Agri-Fishery Arts',
    school: 'Balubal National High School · Cagayan de Oro City',
    period: '2022 - 2023',
    summary:
      'Graduated With Honors in Agri-Fishery Arts, building the practical agriculture background that inspired my farm software projects.',
    highlight: 'Graduated With Honors',
  },
];

export const SIMPLE_CREDENTIALS = [
  {
    title: '2nd Runner-Up: "INNOVATE: A Solution Challenge" (IntelliSwine)',
    issuer: 'Google Developer Groups On Campus · USTP',
    date: 'April 2026',
    badge: '2nd Runner-Up',
    detail:
      'Awarded for leading the build of IntelliSwine, a smart farm monitoring app that flags pig growth delays and health risks early.',
  },
  {
    title: '10-Week Trailblazer Startup Lab Incubation (Top Grade: 1.00)',
    issuer: 'USTP Center for Entrepreneurship and Technology',
    date: 'August 2026',
    badge: 'Top Grade: 1.00',
    detail:
      'Finished a 10-week startup bootcamp with the highest possible grade (1.00) for turning the SwineFattening farm app into a real-world product.',
  },
  {
    title: 'DevFest 2026 Buildathon Roadshow: Bukidnon Stop',
    issuer: 'Google Developer Group Cagayan de Oro · Northern Bukidnon State College',
    date: 'November 7, 2026',
    badge: 'Certificate of Participation',
    detail:
      'Joined regional builders in Northern Mindanao to create modern AI-assisted tools during Google Developer Group’s annual build event.',
  },
  {
    title: 'Cisco Networking Academy: Network Technician Path',
    issuer: 'Cisco Networking Academy',
    date: 'January - February 2025',
    badge: '5 Verified Certificates',
    detail:
      'Completed 5 verified Cisco certificates covering business networks, device setup, troubleshooting, and connected devices.',
  },
];
