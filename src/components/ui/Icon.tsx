import {
  LayoutGrid,
  SlidersHorizontal,
  BarChart3,
  Server,
  Users,
  Activity,
  BookOpen,
  Settings,
  Search,
  Plus,
  ArrowRight,
  ChevronDown,
  TriangleAlert,
  Undo2,
  Copy,
  Play,
  GitBranch,
  FileText,
  FileCode,
  Database,
  Briefcase,
  PieChart,
  UserCheck,
  Check,
  Headphones,
  AlertTriangle,
  Flag,
  MessageSquare,
  MessageCircle,
  CheckCircle,
  Shield,
  ShieldCheck,
  Zap,
  DollarSign,
  GitMerge,
  FlaskConical,
  Terminal,
  Network,
  ScrollText,
  Plug,
  ClipboardCheck,
  Sparkles,
  GraduationCap,
  Route,
  type LucideIcon,
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  LayoutGrid,
  SlidersHorizontal,
  BarChart3,
  Server,
  Users,
  Activity,
  BookOpen,
  Settings,
  Search,
  Plus,
  ArrowRight,
  ChevronDown,
  TriangleAlert,
  Undo2,
  Copy,
  Play,
  GitBranch,
  FileText,
  FileCode,
  Database,
  Briefcase,
  PieChart,
  UserCheck,
  Check,
  Headphones,
  AlertTriangle,
  Flag,
  MessageSquare,
  MessageCircle,
  CheckCircle,
  Shield,
  ShieldCheck,
  Zap,
  DollarSign,
  GitMerge,
  FlaskConical,
  Terminal,
  Network,
  ScrollText,
  Plug,
  ClipboardCheck,
  Sparkles,
  GraduationCap,
  Route,
};

interface IconProps {
  name: string;
  size?: number;
  className?: string;
}

export function Icon({ name, size = 18, className = "" }: IconProps) {
  const IconComponent = iconMap[name];
  if (!IconComponent) {
    console.warn(`Icon "${name}" not found`);
    return null;
  }
  return <IconComponent size={size} strokeWidth={1.75} className={className} />;
}

export { iconMap };
