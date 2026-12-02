import { cn } from "@/lib/utils";
import { bodies, FALLBACK, resolved, SIZE, type PhosphorName } from "@/lib/icons/generated";

export type IconName = `ph:${PhosphorName}` | `brand:${string}`;

export type IconProps = Omit<React.ComponentProps<"svg">, "children"> & {
  /**
   * Phosphor name as used in Figma, e.g. "ph:arrow-right" (rendered as Solar
   * Outline), or a brand logo, e.g. "brand:github" (Simple Icons).
   */
  name: IconName;
  /** px. Figma sizes: 24 (default), 20, 18, 16. */
  size?: number;
  /** Accessible label. Omit for decorative icons. */
  label?: string;
};

/**
 * Design files use Phosphor; production renders Solar Outline.
 * If a Phosphor icon has no Solar equivalent, the warning icon is shown
 * (and flagged with data-unmapped) so it is easy to spot and fix.
 */
export function Icon({ name, size = 24, label, className, ...props }: IconProps) {
  const isBrand = name.startsWith("brand:");
  const ph = isBrand ? name : name.slice(3);
  const solar = isBrand ? (bodies[name] ? name : null) : resolved[ph];
  const key = solar ?? FALLBACK;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      width={size}
      height={size}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-icon={ph}
      data-unmapped={solar ? undefined : ""}
      className={cn("shrink-0", className)}
      dangerouslySetInnerHTML={{
        __html: (solar ? "" : `<title>Unmapped icon: ${ph}</title>`) + (bodies[key] ?? ""),
      }}
      {...props}
    />
  );
}
