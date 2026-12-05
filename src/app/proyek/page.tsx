import type { Metadata } from "next";
import ProjectsCanvas from "@/components/ProjectsCanvas";

export const metadata: Metadata = {
  title: "Proyek — Rizky Mema",
  description: "Semua proyek Rizky Mema: aplikasi web, AI, dan computer vision, disusun di papan yang bisa digeser.",
};

export default function ProyekPage() {
  return <ProjectsCanvas />;
}
