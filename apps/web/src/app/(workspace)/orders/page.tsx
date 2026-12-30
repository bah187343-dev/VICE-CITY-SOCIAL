import { WorkspaceDetailPage } from "@/components/workspace/WorkspaceDetailPage";

export default function OrdersPage() {
  return (
    <WorkspaceDetailPage
      title="Мои покупки"
      description="История покупок и цифровых товаров CITY."
      backHref="/store"
      backLabel="Магазин"
    />
  );
}