import Card from "../ui/Card";
import { Skeleton } from "../ui/Skeleton";

export default function PageSkeleton({ title = "Chargement...", rows = 3 }) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12" aria-busy="true" aria-label={title}>
      <Skeleton className="h-3 w-32 mb-3" />
      <Skeleton className="h-9 w-2/3 max-w-md mb-8" />
      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-6 items-start">
        <div className="space-y-5">
          <Card className="p-6 space-y-4">
            <Skeleton className="h-6 w-1/2" />
            {Array.from({ length: rows }).map((_, i) => (
              <Skeleton key={i} className="h-4 w-full" />
            ))}
          </Card>
          <Card className="p-6 space-y-4">
            <Skeleton className="h-5 w-2/5" />
            <Skeleton className="h-24 w-full" />
          </Card>
        </div>
        <Card className="p-6 space-y-4">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-12 w-full" />
        </Card>
      </div>
    </div>
  );
}
