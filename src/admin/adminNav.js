import {
  LayoutDashboard, FolderKanban, Award, Wrench, GraduationCap, Briefcase, Trophy, UserRound, FileText,
  MessageSquareHeart, Mail, BarChart3, Bot, Database, ShieldCheck,
} from 'lucide-react';
import { ADMIN_PATH } from './adminConfig';

export function buildAdminNav(basePath = ADMIN_PATH) {
  const b = basePath.replace(/\/+$/, '');
  return [
    { to: b || '/', end: true, label: 'Dashboard Overview', icon: LayoutDashboard },
    { to: `${b}/projects`, label: 'Manage Projects', icon: FolderKanban },
    { to: `${b}/messages`, label: 'Contact Messages', icon: Mail },
    { to: `${b}/profile`, label: 'Admin Profile', icon: ShieldCheck },
    { to: `${b}/certificates`, label: 'Manage Certificates', icon: Award, phase: 4 },
    { to: `${b}/skills`, label: 'Manage Skills', icon: Wrench, phase: 5 },
    { to: `${b}/education`, label: 'Manage Education', icon: GraduationCap, phase: 5 },
    { to: `${b}/experience`, label: 'Manage Experience', icon: Briefcase, phase: 5 },
    { to: `${b}/achievements`, label: 'Manage Achievements', icon: Trophy, phase: 5 },
    { to: `${b}/personal-info`, label: 'Manage Personal Information', icon: UserRound, phase: 5 },
    { to: `${b}/resume`, label: 'Resume Manager', icon: FileText, phase: 8 },
    { to: `${b}/feedback`, label: 'User Feedback', icon: MessageSquareHeart, phase: 6 },
    { to: `${b}/analytics`, label: 'Visitor Analytics', icon: BarChart3, phase: 7 },
    { to: `${b}/ai-settings`, label: 'AI Assistant Settings', icon: Bot, phase: 'later' },
    { to: `${b}/database`, label: 'Database Management', icon: Database, phase: 9 },
  ];
}

export const adminNav = buildAdminNav(ADMIN_PATH);
