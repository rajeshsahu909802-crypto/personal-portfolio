import { FaGithub, FaLinkedinIn, FaInstagram } from 'react-icons/fa';
import { Mail } from 'lucide-react';
import { profile } from '../data/profile';

const items = [
  { label: 'GitHub', href: profile.social.github, Icon: FaGithub },
  { label: 'LinkedIn', href: profile.social.linkedin, Icon: FaLinkedinIn },
  { label: 'Instagram', href: profile.social.instagram, Icon: FaInstagram },
  { label: 'Email', href: `mailto:${profile.email}`, Icon: Mail },
];

export default function SocialLinks({ className = '' }) {
  return (
    <ul className={`flex items-center gap-3 ${className}`}>
      {items.map(({ label, href, Icon }) => (
        <li key={label}>
          <a href={href} aria-label={label} title={label}
            {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className="glass grid h-11 w-11 place-items-center rounded-full text-muted transition hover:-translate-y-1 hover:border-violet/60 hover:text-accent">
            <Icon size={18} />
          </a>
        </li>
      ))}
    </ul>
  );
}
