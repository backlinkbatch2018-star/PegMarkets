import { AnalysisLoading } from "@/components/analysis/AnalysisLoading";
import { Shell } from "@/components/layout/Shell";

export default function Loading() {
  return (
    <Shell footer={false}>
      <AnalysisLoading />
    </Shell>
  );
}
