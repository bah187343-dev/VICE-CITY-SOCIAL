import { WorkspaceDetailPage } from "@/components/workspace/WorkspaceDetailPage";

export default async function UserProfilePage() {
  return (
    <WorkspaceDetailPage
      title="Профиль пользователя"
      description="Информация и публикации пользователя."
      backHref="/feed"
      backLabel="Лента"
    />
  );
}