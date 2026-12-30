import { WorkspaceDetailPage } from "@/components/workspace/WorkspaceDetailPage";

export default function EventDetailPage() {
  return (
    <WorkspaceDetailPage
      title="Мероприятие"
      description="Информация о мероприятии и участниках."
      backHref="/events"
      backLabel="Мероприятия"
    />
  );
}