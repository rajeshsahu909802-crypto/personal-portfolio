// ✏️  EDIT ME: EventMate and WorkSphere are real. The remaining entries marked sample: true are PLACEHOLDERS, so delete them or replace them with your real work. Remove `sample: true`, then add `github` and `live` URLs.
// Leave `github`/`live` empty ('') and the matching button is shown as disabled.
export const projectCategories = ['All', 'MERN Stack', 'AI-Based', 'Cybersecurity', 'Web Development'];

export const projects = [
  {
    id: 'eventmate',
    category: 'AI-Based',
    title: 'EventMate',
    description: 'An AI event assistant that answers questions about schedules, speakers, venues, registrations and workshops.',
    details:
      'EventMate is a conversational AI assistant for events. Attendees can ask in plain language about the schedule, who is speaking, where sessions are held, how to register and which workshops are running, instead of digging through agendas and PDFs.',
    features: ['Ask about schedules and agendas', 'Speaker, venue and workshop information', 'Registration questions answered instantly'],
    stack: ['Generative AI', 'Google AI Studio', 'AI Assistant'],
    hue: ['#8b5cf6', '#22d3ee'],
    github: 'https://github.com/rajeshsahu909802-crypto/eventmate',
    live: 'https://eventmate-ai-event-assistant.ai.studio',
  },
  {
    id: 'worksphere',
    category: 'Web Development',
    title: 'WorkSphere',
    description: 'A cooperative-owned service marketplace connecting skilled Labour Cooperative workers with households.',
    details:
      'WorkSphere is a digital marketplace for Labour Cooperative Federations and Societies. Households and institutions book verified electricians, plumbers, carpenters, painters, cleaners, drivers and caregivers, with fair wages and worker welfare built in. It has separate customer, worker and federation-admin views.',
    features: [
      'Four-step booking flow with emergency booking and nearby worker matching',
      'Worker registration, profiles, ratings and certifications',
      'Worker welfare: insurance, provident fund and skill courses',
      'Multilingual interface (English, Hindi and more)',
      'Federation admin panel with AI demand forecasting',
    ],
    stack: ['HTML5', 'CSS3', 'JavaScript'],
    hue: ['#3b82f6', '#22d3ee'],
    github: '', // demo only
    live: 'https://worksphe.netlify.app/',
  },
  {
    id: 'p1',
    sample: true,
    category: 'MERN Stack',
    title: 'Sample: Full-Stack Task Manager',
    description: 'Placeholder for a MERN app with JWT login, CRUD tasks and a React dashboard.',
    details:
      'Replace this text with a real write-up: the problem you solved, your role, key features, challenges and what you learned. Mention the architecture (React front end, Express REST API, MongoDB models) and any deployment details.',
    features: ['User authentication with JWT', 'CRUD with MongoDB', 'Responsive React UI'],
    stack: ['React', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS'],
    hue: ['#3b82f6', '#22d3ee'],
    github: '',
    live: '',
  },
  {
    id: 'p2',
    sample: true,
    category: 'AI-Based',
    title: 'Sample: AI Study Assistant',
    description: 'Placeholder for an app that calls a generative AI API to summarise notes.',
    details:
      'Replace with your real AI project: which model or API you used, how prompts are structured, how you handle errors and rate limits, and what the user experience looks like.',
    features: ['Prompted summaries', 'API key kept server-side', 'Chat-style interface'],
    stack: ['React', 'Node.js', 'AI API', 'Python'],
    hue: ['#8b5cf6', '#22d3ee'],
    github: '',
    live: '',
  },
  {
    id: 'p3',
    sample: true,
    category: 'Cybersecurity',
    title: 'Sample: Secure Login Hardening Lab',
    description: 'Placeholder for a security project: password hashing, rate limiting and input validation.',
    details:
      'Replace with a real security project: threats considered (e.g. brute force, injection, XSS), the defences you implemented and how you tested them. Keep it to systems you own or have permission to test.',
    features: ['Hashed passwords', 'Rate limiting', 'Input validation and sanitisation'],
    stack: ['Node.js', 'Express', 'MongoDB', 'JWT'],
    hue: ['#3b82f6', '#8b5cf6'],
    github: '',
    live: '',
  },
  {
    id: 'p4',
    sample: true,
    category: 'Web Development',
    title: 'Sample: Responsive Landing Page',
    description: 'Placeholder for a pixel-perfect, fully responsive marketing page.',
    details:
      'Replace with a real front-end project: the design source, responsive breakpoints, accessibility and performance work (Lighthouse scores, image optimisation, and so on).',
    features: ['Mobile-first layout', 'Accessible markup', 'Smooth animations'],
    stack: ['HTML5', 'CSS3', 'JavaScript', 'Tailwind CSS'],
    hue: ['#22d3ee', '#3b82f6'],
    github: '',
    live: '',
  },
  {
    id: 'p5',
    sample: true,
    category: 'MERN Stack',
    title: 'Sample: Booking & Queue Platform',
    description: 'Placeholder for a slot-booking app with real-time queue updates.',
    details:
      'Replace with your real project: user roles, slot booking flow, notifications and how state stays in sync between users.',
    features: ['Role-based access', 'Slot booking', 'Status tracking'],
    stack: ['React', 'Express', 'MongoDB', 'Socket.io'],
    hue: ['#8b5cf6', '#3b82f6'],
    github: '',
    live: '',
  },
  {
    id: 'p6',
    sample: true,
    category: 'AI-Based',
    title: 'Sample: ML Prediction Demo',
    description: 'Placeholder for a small machine-learning model served through a web UI.',
    details:
      'Replace with your real ML project: dataset, model choice, evaluation results and how the model is exposed to the front end.',
    features: ['Trained model', 'REST endpoint', 'Interactive form UI'],
    stack: ['Python', 'scikit-learn', 'React'],
    hue: ['#22d3ee', '#8b5cf6'],
    github: '',
    live: '',
  },
];
