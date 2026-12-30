import { WorkspaceDetailPage } from "@/components/workspace/WorkspaceDetailPage";

export default function MarketplaceListingPage() {
  return (
    <WorkspaceDetailPage
      title="Объявление"
      description="Информация о товаре и связь с продавцом."
      backHref="/marketplace"
      backLabel="Маркетплейс"
    />
  );
}