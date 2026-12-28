import { cn } from '@/lib/utils';

interface AvatarWithFrameProps {
  avatar: string;
  frame?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP = {
  sm: 'h-9 w-9 text-lg',
  md: 'h-11 w-11 text-xl',
  lg: 'h-16 w-16 text-3xl',
  xl: 'h-24 w-24 text-5xl',
};

const FRAME_MAP: Record<string, string> = {
  default: 'bg-gradient-to-br from-brand-500 to-fuchsia-500 p-[2px]',
  'frame-nebula': 'bg-gradient-to-tr from-violet-600 via-cyan-400 to-fuchsia-500 p-[3px] shadow-glow',
  'frame-solar': 'bg-gradient-to-tr from-amber-400 via-yellow-300 to-orange-500 p-[3px] shadow-gold',
};

export function AvatarWithFrame({
  avatar,
  frame = 'default',
  size = 'md',
  className,
}: AvatarWithFrameProps) {
  return (
    <div
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full',
        FRAME_MAP[frame] || FRAME_MAP.default,
        SIZE_MAP[size],
        className
      )}
    >
      <div className="flex h-full w-full items-center justify-center rounded-full bg-brand-50 select-none">
        {avatar}
      </div>
    </div>
  );
}
