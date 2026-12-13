export function DashboardSkeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-7 w-44 rounded-full bg-[var(--border-warm)]/70" />
          <div className="h-4 w-56 rounded-full bg-[var(--border-warm)]/50" />
        </div>
        <div className="h-11 w-11 rounded-[16px] bg-[var(--pastel-peach)]" />
      </div>

      <div className="h-56 w-full rounded-[28px] bg-[#1F6FD1]/25" />

      <div className="grid grid-cols-4 gap-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex flex-col items-center gap-2">
            <div className="h-14 w-14 rounded-[16px] bg-[var(--border-warm)]/60" />
            <div className="h-3 w-12 rounded-full bg-[var(--border-warm)]/50" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="h-24 rounded-[20px] bg-[var(--pastel-peach)]/60" />
        <div className="h-24 rounded-[20px] bg-[var(--pastel-lavender)]/60" />
        <div className="h-24 rounded-[20px] bg-[var(--pastel-mint)]/60" />
      </div>
    </div>
  );
}

export function TaskListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-3 animate-pulse">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex items-center gap-4 rounded-[24px] border border-[var(--border-warm)] bg-[var(--surface-card)] p-4"
        >
          <div className="h-12 w-1.5 rounded-full bg-[var(--border-warm)]" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-3/4 rounded-full bg-[var(--border-warm)]/70" />
            <div className="h-3 w-1/2 rounded-full bg-[var(--border-warm)]/50" />
          </div>
          <div className="h-11 w-11 rounded-full bg-[var(--border-warm)]/60" />
        </div>
      ))}
    </div>
  );
}
