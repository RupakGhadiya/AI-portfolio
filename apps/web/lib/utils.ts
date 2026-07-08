/**
 * Minimal className joiner. Filters out falsy values and joins with a space.
 * Kept dependency-free for now; can be swapped for clsx + tailwind-merge later
 * when we adopt shadcn/ui primitives.
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
