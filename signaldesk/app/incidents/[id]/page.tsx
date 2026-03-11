import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { IncidentDetailView } from "@/components/incident-detail-view";
import { getBaseIncidentById } from "@/lib/data";

type IncidentDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export async function generateMetadata({
  params,
}: IncidentDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const incident = getBaseIncidentById(id);

  return {
    title: incident ? incident.id : "Incident",
  };
}

export default async function IncidentDetailPage({
  params,
}: IncidentDetailPageProps) {
  const { id } = await params;

  if (!getBaseIncidentById(id)) {
    notFound();
  }

  return <IncidentDetailView incidentId={id} />;
}
