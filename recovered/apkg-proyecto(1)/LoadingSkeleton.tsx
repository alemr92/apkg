interface SkeletonProps {
  className?: string;
}

function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      className={`rounded-xl animate-pulse ${className}`}
      style={{ background: 'color-mix(in oklch, var(--border) 50%, transparent)' }}
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="flex h-screen" style={{ background: 'var(--background)' }}>
      {/* Sidebar skeleton */}
      <div className="hidden lg:flex w-[280px] flex-col p-4 gap-3 border-r" style={{ borderColor: 'var(--border)' }}>
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-5/6" />
        <Skeleton className="h-9 w-4/6" />
        <Skeleton className="h-9 w-5/6" />
        <Skeleton className="h-9 w-3/6" />
      </div>

      {/* Main skeleton */}
      <div className="flex-1 flex flex-col p-6 gap-6 overflow-hidden">
        {/* Topbar */}
        <div className="flex items-center gap-4 h-10">
          <Skeleton className="h-10 flex-1 max-w-md" />
          <Skeleton className="h-10 w-10 rounded-full" />
          <Skeleton className="h-10 w-10 rounded-full" />
        </div>

        {/* Hero */}
        <Skeleton className="h-32 w-full" />

        {/* KPI row */}
        <div className="grid grid-cols-12 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 col-span-12 md:col-span-6 lg:col-span-4 xl:col-span-2" />
          ))}
        </div>

        {/* Chart area */}
        <div className="grid grid-cols-12 gap-4 flex-1">
          <Skeleton className="col-span-12 lg:col-span-8" />
          <Skeleton className="col-span-12 lg:col-span-4" />
        </div>
      </div>
    </div>
  );
}
