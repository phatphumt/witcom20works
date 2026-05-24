import { cn } from '@/lib/utils'

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string
}

export function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      className={cn(
        'rounded-md animate-shimmer motion-reduce:animate-pulse motion-reduce:bg-secondary',
        className,
      )}
      {...props}
    />
  )
}
