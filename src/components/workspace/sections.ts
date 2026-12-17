import { BarChart3, Briefcase, Gauge, Lightbulb, PenLine, ScanSearch, ShieldCheck, type LucideIcon } from "lucide-react";

/** Result sections rendered by the dashboard; ids double as scroll targets for the sidebar. */
export const RESULT_SECTIONS: { id: string; label: string; icon: LucideIcon }[] = [
  { id: "overview", label: "Overview", icon: Gauge },
  { id: "experience", label: "Experience fit", icon: Briefcase },
  { id: "keywords", label: "Keywords", icon: ScanSearch },
  { id: "skills", label: "Skills", icon: BarChart3 },
  { id: "strengths", label: "Strengths & gaps", icon: ShieldCheck },
  { id: "suggestions", label: "Suggestions", icon: Lightbulb },
  { id: "summary", label: "Summary rewrite", icon: PenLine },
];
