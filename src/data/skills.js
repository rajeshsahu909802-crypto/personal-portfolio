import {
  SiHtml5, SiCss, SiJavascript, SiReact, SiTailwindcss, SiNodedotjs, SiExpress, SiMongodb, SiMysql,
  SiC, SiCplusplus, SiPython, SiOpenjdk, SiJsonwebtokens, SiTensorflow,
} from 'react-icons/si';
import {
  Smartphone, Network, Lock, ShieldCheck, Database, Server, Brain, Sparkles, Cpu, Plug, Bug, KeyRound, Bot,
} from 'lucide-react';

// ✏️  EDIT ME. No proficiency percentages are invented here.
// If you ever want a real progress bar on a category, add `level: 0-100` and it will render.
export const skillCategories = [
  {
    id: 'frontend',
    title: 'Frontend Development',
    blurb: 'Fast, accessible and responsive interfaces.',
    gradient: 'from-electric to-cyan',
    skills: [
      { name: 'HTML5', icon: SiHtml5 },
      { name: 'CSS3', icon: SiCss },
      { name: 'JavaScript', icon: SiJavascript },
      { name: 'React.js', icon: SiReact },
      { name: 'Responsive Web Design', icon: Smartphone },
      { name: 'Tailwind CSS', icon: SiTailwindcss },
    ],
  },
  {
    id: 'backend',
    title: 'Backend Development',
    blurb: 'APIs and server logic built to be extended.',
    gradient: 'from-violet to-electric',
    skills: [
      { name: 'Node.js', icon: SiNodedotjs },
      { name: 'Express.js', icon: SiExpress },
      { name: 'REST APIs', icon: Plug },
      { name: 'Authentication and Authorization', icon: SiJsonwebtokens },
    ],
  },
  {
    id: 'database',
    title: 'Database',
    blurb: 'Modelling and managing application data.',
    gradient: 'from-cyan to-violet',
    skills: [
      { name: 'MongoDB', icon: SiMongodb },
      { name: 'MySQL', icon: SiMysql },
      { name: 'Database Management', icon: Database },
    ],
  },
  {
    id: 'cyber',
    title: 'Cybersecurity',
    blurb: 'Thinking about how things break, and how to protect them.',
    gradient: 'from-electric to-violet',
    skills: [
      { name: 'Cybersecurity Fundamentals', icon: ShieldCheck },
      { name: 'Network Security Basics', icon: Network },
      { name: 'Web Application Security', icon: Bug },
      { name: 'Authentication and Data Protection', icon: KeyRound },
    ],
  },
  {
    id: 'ai',
    title: 'Artificial Intelligence',
    blurb: 'Exploring how AI can power real products.',
    gradient: 'from-violet to-cyan',
    skills: [
      { name: 'AI Fundamentals', icon: Brain },
      { name: 'Generative AI', icon: Sparkles },
      { name: 'Machine Learning Basics', icon: SiTensorflow },
      { name: 'AI Tools and API Integration', icon: Bot },
    ],
  },
  {
    id: 'languages',
    title: 'Programming Languages',
    blurb: 'Strong fundamentals across multiple languages.',
    gradient: 'from-cyan to-electric',
    skills: [
      { name: 'C', icon: SiC },
      { name: 'C++', icon: SiCplusplus },
      { name: 'Python', icon: SiPython },
      { name: 'Java', icon: SiOpenjdk },
      { name: 'JavaScript', icon: SiJavascript },
    ],
  },
];

export const categoryIcons = { frontend: Smartphone, backend: Server, database: Database, cyber: Lock, ai: Brain, languages: Cpu };
