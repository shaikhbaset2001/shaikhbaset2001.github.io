import React from 'react';
import {
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  Code2,
  Compass,
  FolderKanban,
  Globe,
  GraduationCap,
  HeartPulse,
  Home,
  Landmark,
  Layers,
  Leaf,
  Shield,
  Target,
  User,
  Users,
  Wallet,
} from 'lucide-react';

export interface WorkspaceIconOption {
  id: string;
  label_bn: string;
  label_en: string;
}

export const WORKSPACE_ICON_OPTIONS: WorkspaceIconOption[] = [
  { id: 'User', label_bn: 'ব্যক্তিগত', label_en: 'Personal' },
  { id: 'Home', label_bn: 'পরিবার', label_en: 'Family' },
  { id: 'Users', label_bn: 'সামাজিক', label_en: 'Social' },
  { id: 'Wallet', label_bn: 'অর্থনীতি', label_en: 'Finance' },
  { id: 'Landmark', label_bn: 'রাজনীতি / সংস্থা', label_en: 'Civic / Org' },
  { id: 'Briefcase', label_bn: 'ব্যবসা', label_en: 'Business' },
  { id: 'FolderKanban', label_bn: 'প্রজেক্ট', label_en: 'Project' },
  { id: 'HeartPulse', label_bn: 'স্বাস্থ্য', label_en: 'Health' },
  { id: 'GraduationCap', label_bn: 'শিক্ষা', label_en: 'Education' },
  { id: 'BookOpen', label_bn: 'জ্ঞান / পড়াশোনা', label_en: 'Learning' },
  { id: 'Code2', label_bn: 'প্রযুক্তি', label_en: 'Tech' },
  { id: 'Target', label_bn: 'লক্ষ্য', label_en: 'Goals' },
  { id: 'Compass', label_bn: 'দিশা / ভ্রমণ', label_en: 'Direction' },
  { id: 'Building2', label_bn: 'প্রতিষ্ঠান', label_en: 'Venture' },
  { id: 'Globe', label_bn: 'বিশ্ব / নেটওয়ার্ক', label_en: 'Global' },
  { id: 'Layers', label_bn: 'সিস্টেম', label_en: 'Systems' },
  { id: 'Shield', label_bn: 'সুরক্ষা / আইনি', label_en: 'Legal' },
  { id: 'Leaf', label_bn: 'আধ্যাত্মিক / প্রকৃতি', label_en: 'Wellness' },
  { id: 'Calendar', label_bn: 'পরিকল্পনা', label_en: 'Planning' },
];

export function WorkspaceIcon({
  name,
  className = 'h-4 w-4 shrink-0',
}: {
  name?: string;
  className?: string;
}) {
  switch (name) {
    case 'User':
      return <User className={className} />;
    case 'Home':
      return <Home className={className} />;
    case 'Users':
      return <Users className={className} />;
    case 'Wallet':
      return <Wallet className={className} />;
    case 'Landmark':
      return <Landmark className={className} />;
    case 'FolderKanban':
      return <FolderKanban className={className} />;
    case 'HeartPulse':
      return <HeartPulse className={className} />;
    case 'GraduationCap':
      return <GraduationCap className={className} />;
    case 'BookOpen':
      return <BookOpen className={className} />;
    case 'Code2':
      return <Code2 className={className} />;
    case 'Target':
      return <Target className={className} />;
    case 'Compass':
      return <Compass className={className} />;
    case 'Building2':
      return <Building2 className={className} />;
    case 'Globe':
      return <Globe className={className} />;
    case 'Layers':
      return <Layers className={className} />;
    case 'Shield':
      return <Shield className={className} />;
    case 'Leaf':
      return <Leaf className={className} />;
    case 'Calendar':
      return <Calendar className={className} />;
    default:
      return <Briefcase className={className} />;
  }
}
