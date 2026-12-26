/**
 * Every word on the site lives here. Edit this file and rebuild.
 * Empty contact fields are left off the page until you fill them in.
 */
export const site = {
  name: 'Basil S',
  title: 'Basil S',
  description:
    'Portfolio of Basil S, a full-stack developer and computer science student who builds web platforms and mobile apps, from pitch-deck software for an angel network to augmented reality.',
  url: 'https://basils.is-a.dev', // the main address, used for link previews and search engines
  intro:
    'I’m a full-stack developer. I build web platforms and mobile apps, from the screen people touch to the servers behind it.',
  /** Shown on the ID card. For a photo, put photo.jpg in /public and write './photo.jpg'. */
  role: 'Software Engineer',
  team: 'Team Lead, SIAN',
  photo: '',
}

export const contact = {
  github: 'https://github.com/1-basil',
  email: 'workwithbasils@gmail.com',
  linkedin: 'https://www.linkedin.com/in/basils45/',
  x: 'https://x.com/1_basils',
  instagram: 'https://www.instagram.com/basil.s._/',
  resume: '', // put resume.pdf in /public and write './resume.pdf'
}

export type Project = {
  id: string
  name: string
  line: string
  body: string[]
  parts?: { group: string; items: string }[]
  role?: string
  stack: string[]
  /** Address of the running project. Adds a "Live demo" button. */
  live?: string
  link?: { label: string; href: string }
}

export const company = {
  id: 'sian',
  name: 'SIAN',
  line: 'I’m Team Lead and Software Engineer at the South India Angel Network.',
  body: 'SIAN is based in Bengaluru and helps early-stage companies find investment, partners and customers. I joined as an intern in June 2026 and became Team Lead in December. I build its software and lead its interns.',
  link: { label: 'southindiaangelnetwork.in', href: 'https://southindiaangelnetwork.in/' },
}

/** One real problem per layer. Every claim here can be checked in the linked code. */
export const layers = {
  id: 'stack',
  name: 'Every layer of the stack',
  line: 'One real problem I fixed at each layer, with the code to prove it.',
  items: [
    {
      layer: 'Interface',
      problem: 'Filters reached the server as “[object Object]”',
      fix: 'Frappe’s UI library was sending objects as plain text, so the server couldn’t read them. I encoded them as JSON and left dates and strings alone. The Frappe team merged it.',
      before: 'filters=[object Object]',
      after: 'filters={"status":"Open"}',
      tools: 'Next.js, React, Flutter, TypeScript',
      link: { label: 'Merged pull request', href: 'https://github.com/frappe/frappe-ui/pull/1233' },
    },
    {
      layer: 'Network',
      problem: 'Computers on the same network couldn’t reliably find each other',
      fix: 'GoChat first used multicast. I switched it to broadcast on every network card’s own subnet, with five quick packets at the start so new people show up fast.',
      before: 'one multicast group',
      after: 'every subnet’s own broadcast address',
      tools: 'FastAPI, Node.js, Express, Go',
      link: { label: 'Commit 82084bd', href: 'https://github.com/1-basil/go-chat-cli/commit/82084bd' },
    },
    {
      layer: 'Data',
      problem: 'One decimal number could stop a report from being saved',
      fix: 'Live test runs contain decimals, and a strict format check rejected them before anything was written. The record now seals the exact bytes on disk, so formatting can never block a save.',
      before: 'raise ValueError("floats are not allowed")',
      after: 'seal the stored bytes',
      tools: 'Postgres, MongoDB, Firebase, MinIO',
      link: { label: 'Commit 51a61e4', href: 'https://github.com/1-basil/merkleTrust/commit/51a61e4' },
    },
    {
      layer: 'Delivery',
      problem: 'Test results were about to depend on the order they ran in',
      fix: 'A new feature read a history file that every test shared. I gave each test its own empty copy, so a pass means the same thing every time.',
      before: 'one history file for all tests',
      after: 'a fresh one for each test',
      tools: 'Docker, GitHub Actions, automated tests',
      link: { label: 'Commit b7921d1', href: 'https://github.com/1-basil/merkleTrust/commit/b7921d1' },
    },
  ],
}

export const projects: Record<string, Project> = {
  bfs: {
    id: 'build-for-south',
    name: 'Build for South',
    line: 'One place for startups, students and entrepreneurs to learn, pitch and talk.',
    body: ['Built for the South India Angel Network (SIAN), in three parts:'],
    parts: [
      { group: 'Pitches', items: 'Founders upload a deck, AI pulls out the details, and SIAN reviews it in a dashboard.' },
      { group: 'Courses', items: 'College students learn on Moodle and earn certificates.' },
      { group: 'Forum', items: 'A Reddit-style space where founders, investors and students talk.' },
    ],
    role: 'Part of my work at SIAN. It’s still in development.',
    stack: ['Next.js', 'FastAPI', 'Postgres', 'Moodle', 'MinIO', 'Docker', 'Gemini'],
    link: { label: 'buildforsouth.com', href: 'https://buildforsouth.com/' },
  },
  arsenal: {
    id: 'arsenal',
    name: 'ARsenal',
    line: 'Point your phone at a laptop and see how to repair it.',
    body: [
      'The camera finds the RAM, then the app walks you through the job with 3D guidance. The detection model was trained on 3,000 photos the team collected.',
    ],
    role: 'Hackathon team of four. I worked on the app’s sign-in and device picker, connected the detection model, and added the 3D rendering.',
    stack: ['Flutter', 'YOLO', 'Firebase', 'Android'],
    link: { label: 'ARsenal on GitHub', href: 'https://github.com/1-basil/WinterHackathon-We_tried.exe' },
  },
  arify: {
    id: 'arify',
    name: 'ARify',
    line: 'Try a product in your own room before you buy it.',
    body: [
      'An online shop with a catalogue, cart and product uploads. Open an item on your phone and it stands on your floor at a realistic size, on both Android and iPhone.',
    ],
    role: 'Team project.',
    stack: ['React', 'Node.js', 'Express', 'MongoDB', 'WebXR', 'Model Viewer'],
    live: 'https://arify-three.vercel.app/product-explore',
    link: { label: 'ARify on GitHub', href: 'https://github.com/1-basil/ARify' },
  },
}

/** Two projects on one screen: the second extends the first. */
export const checks = {
  id: 'merkletrust',
  first: {
    name: 'APKsherlock',
    body: 'Upload an Android app and see what’s inside it, from its permissions to its network traffic.',
    link: { label: 'APKsherlock on GitHub', href: 'https://github.com/1-basil/APKsherlock' },
  },
  then: {
    name: 'MerkleTrust',
    line: 'The extended version.',
    body: 'It also compares an app with an approved copy, shows exactly which files changed, and keeps a signed record of every result.',
    role: 'Team of four. I built the tamper-evident ledger and the tree that spans every sealed report.',
    live: 'https://merkletrust.vercel.app',
    liveNote: 'No account needed. Choose “Continue as guest”.',
    link: { label: 'MerkleTrust on GitHub', href: 'https://github.com/1-basil/merkleTrust' },
  },
  stack: ['Python', 'FastAPI', 'Next.js', 'React', 'SQLite'],
}

export const offline = {
  id: 'offline',
  name: 'No internet needed',
  items: [
    {
      name: 'GoChat',
      body: 'Chat and send files between computers on the same network, with no server and no accounts. It finds people automatically and checks that every file arrived intact. Runs on Windows, macOS and Linux.',
      stack: ['Go'],
      links: [
        { label: 'Download GoChat', href: 'https://github.com/1-basil/go-chat-cli/releases/latest' },
        { label: 'GoChat on GitHub', href: 'https://github.com/1-basil/go-chat-cli' },
      ],
    },
    {
      name: 'CrisisNet',
      body: 'An Android app that shows earthquakes, floods and cyclones near you and sounds an alarm for close ones. The map works offline, and it’s built to pass alerts from phone to phone when the network is down. Team project.',
      stack: ['Flutter', 'Nearby Connections', 'Firebase'],
      links: [
        { label: 'Download CrisisNet', href: 'https://github.com/1-basil/crisisNet/releases/latest' },
        { label: 'CrisisNet on GitHub', href: 'https://github.com/1-basil/crisisNet' },
      ],
    },
  ],
}

export const more: {
  id: string
  name: string
  items: { name: string; body: string; command?: string; href: string; label: string }[]
} = {
  id: 'open-source',
  name: 'Open source',
  items: [
    {
      name: 'frappe-ui',
      body: 'Merged fix: lists and objects now survive the trip through a GET request.',
      href: 'https://github.com/frappe/frappe-ui/pull/1233',
      label: 'Pull request 1233',
    },
    {
      name: 'reframe',
      body: 'Merged redesign of the editor’s surfaces in a browser-based video editor.',
      href: 'https://github.com/reframe-oss/reframe/pull/1825',
      label: 'Pull request 1825',
    },
    {
      name: 'askput',
      body: 'My small Python library for safe, validated console input. One line asks for a number, email, password or menu choice and repeats until the answer is valid, so you don’t have to write the try/except loop yourself.',
      command: 'pip install askput',
      href: 'https://github.com/1-basil/askput',
      label: 'askput on GitHub',
    },
  ],
}

export const about = {
  id: 'about',
  name: 'Three years, going up',
  body: 'I’m in my final year of a B.E. in Computer Science at St Joseph Engineering College, Karnataka.',
  years: [
    { year: '2024', text: 'An empty app with a login screen' },
    { year: '2025', text: 'ARify, a full online shop with AR, built with a team' },
    { year: '2026', text: 'Intern to Team Lead at SIAN, and first fixes merged into other people’s projects' },
    { year: '2027', text: 'Graduation' },
  ],
}

export const outro = {
  id: 'contact',
  name: 'Get in touch',
  body: 'Want to talk about a project or a role? I’d like to hear from you.',
}
