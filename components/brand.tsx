/* eslint-disable @next/next/no-img-element */
import { cn } from '@/lib/format';

/** Round GCCI emblem (gear seal) — use where space is small: sidebar, cards, headers. */
export function Emblem({ className, size }: { className?: string; size?: number }) {
  return <img src="/brand/gcci-emblem.png" alt="GCCI emblem" width={size} height={size} className={cn('shrink-0 object-contain select-none', className)} draggable={false} />;
}

/** Full GCCI lockup (emblem + English and Urdu name) — use on letterheads, certificates and public pages. */
export function Logo({ className }: { className?: string }) {
  return <img src="/brand/gcci-logo.png" alt="The Gujranwala Chamber of Commerce & Industry" className={cn('h-auto object-contain select-none', className)} draggable={false} />;
}
