export const instant = false;

import { WorkspacePage } from "@/components/workspace/WorkspacePage";

export default async function DynamicWorkspacePage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  return <WorkspacePage slug={slug} />;
}
