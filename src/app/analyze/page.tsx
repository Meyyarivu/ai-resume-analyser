import type { Metadata } from "next";
import { Workspace } from "@/components/workspace/workspace";

export const metadata: Metadata = {
  title: "Analyze your resume — ATS Pulse",
  description: "Upload a PDF resume, add a job description, and get an estimated ATS compatibility score with keyword gaps and suggestions.",
};

export default function AnalyzePage() {
  return <Workspace />;
}
