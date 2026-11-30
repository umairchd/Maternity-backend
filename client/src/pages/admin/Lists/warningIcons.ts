import {
  Activity,
  Droplet,
  Eye,
  Frown,
  Milk,
  Moon,
  Thermometer,
  Timer,
  TriangleAlert,
  Wind,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { WarningIcon } from "@shared/constants";

export const WARNING_ICON_GLYPHS: Record<WarningIcon, LucideIcon> = {
  bleeding: Droplet,
  vision: Eye,
  movement: Activity,
  fever: Thermometer,
  pain: Zap,
  breathing: Wind,
  timer: Timer,
  feeding: Milk,
  sleep: Moon,
  mood: Frown,
  alert: TriangleAlert,
};
