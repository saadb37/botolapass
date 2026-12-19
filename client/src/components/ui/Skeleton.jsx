export function Skeleton({ className = "" }) {
  return <div className={`animate-pulse rounded-xl bg-night-700/60 ${className}`} />;
}

export function MatchCardSkeleton() {
  return (
    <div className="bg-night-800 border border-night-700 rounded-2xl p-5 space-y-4">
      <div className="flex justify-between"><Skeleton className="h-5 w-24" /><Skeleton className="h-5 w-16" /></div>
      <Skeleton className="h-6 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-4 w-2/3" />
      <div className="flex justify-between pt-2"><Skeleton className="h-4 w-20" /><Skeleton className="h-6 w-24" /></div>
    </div>
  );
}
