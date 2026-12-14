import React from "react";

export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="animate-pulse space-y-3">
          <div className="aspect-[3/4] w-full bg-[#E8E0D5]" />
          <div className="h-4 w-3/4 bg-[#E8E0D5]" />
          <div className="h-3 w-1/3 bg-[#E8E0D5]" />
        </div>
      ))}
    </div>
  );
}
