import {
  Brain,
  CircleDot,
  Droplet,
  Droplets,
  Eye,
  Gauge,
  Glasses,
  ScanEye,
  type LucideIcon,
} from "lucide-react";

/** The icon names services use in the database. */
const icons: Record<string, LucideIcon> = {
  Brain,
  CircleDot,
  Droplet,
  Droplets,
  Eye,
  Gauge,
  Glasses,
  ScanEye,
};

export const serviceIcon = (name: string) => icons[name] ?? Eye;
