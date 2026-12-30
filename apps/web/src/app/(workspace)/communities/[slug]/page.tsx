import { WorkspaceDetailPage } from "@/components/workspace/WorkspaceDetailPage";

export default function CommunityDetailPage() {
  return (
    <WorkspaceDetailPage
      title="Сообщество"
      description="Информация и публикации сообщества."
      backHref="/communities"
      backLabel="Сообщества"
    />
  );
}