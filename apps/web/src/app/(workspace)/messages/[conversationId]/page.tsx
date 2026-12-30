import { WorkspaceDetailPage } from "@/components/workspace/WorkspaceDetailPage";

export default function ConversationPage() {
  return (
    <WorkspaceDetailPage
      title="Сообщение"
      description="Личная переписка."
      backHref="/messages"
      backLabel="Сообщения"
    />
  );
}