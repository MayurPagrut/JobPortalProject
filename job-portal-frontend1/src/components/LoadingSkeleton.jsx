import React from 'react';

const Line = ({ w = 'w-full', h = 'h-4', className = '' }) => (
  <div className={`bg-gray-200 rounded animate-pulse ${w} ${h} ${className}`} />
);

export const JobCardSkeleton = () => (
  <div className="card p-5 space-y-3">
    <div className="flex items-center gap-3">
      <div className="w-12 h-12 bg-gray-200 rounded-xl animate-pulse" />
      <div className="flex-1 space-y-2">
        <Line w="w-3/4" />
        <Line w="w-1/2" h="h-3" />
      </div>
    </div>
    <Line />
    <Line w="w-2/3" h="h-3" />
    <div className="flex gap-2">
      <Line w="w-16" h="h-6" />
      <Line w="w-20" h="h-6" />
      <Line w="w-14" h="h-6" />
    </div>
  </div>
);

export const ApplicationRowSkeleton = () => (
  <div className="card p-4 flex items-center gap-4">
    <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse" />
    <div className="flex-1 space-y-2">
      <Line w="w-48" />
      <Line w="w-32" h="h-3" />
    </div>
    <Line w="w-20" h="h-6" />
  </div>
);

export const ProfileSkeleton = () => (
  <div className="space-y-6">
    <div className="card p-6 flex items-center gap-6">
      <div className="w-24 h-24 bg-gray-200 rounded-full animate-pulse" />
      <div className="flex-1 space-y-3">
        <Line w="w-48" h="h-6" />
        <Line w="w-32" h="h-4" />
        <Line w="w-56" h="h-3" />
      </div>
    </div>
    <div className="card p-6 space-y-4">
      <Line w="w-32" h="h-5" />
      <Line />
      <Line />
      <Line w="w-3/4" />
    </div>
  </div>
);

const LoadingSkeleton = ({ type = 'job', count = 3 }) => {
  const Component = type === 'job' ? JobCardSkeleton
    : type === 'application' ? ApplicationRowSkeleton
    : type === 'profile' ? ProfileSkeleton
    : JobCardSkeleton;

  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <Component key={i} />
      ))}
    </div>
  );
};

export default LoadingSkeleton;
