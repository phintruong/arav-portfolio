import type { Metadata } from "next";
import { MechanismCms } from "@/components/MechanismCms";

export const metadata: Metadata = {
  title: "Rack / Pinion CMS - Arav Patel",
  description: "Private geometry tuner for the portfolio rack-and-pinion mechanism.",
  robots: { index: false, follow: false },
};

export default function MechanismCmsPage() {
  return <MechanismCms />;
}
