import { cn } from "@/lib/utils";

/*
 * NoR Vault Button — Figma "Button" (Color × Type × State).
 *
 * States use a black overlay on top of the button, exactly like the Figma
 * component, so every variant darkens consistently:
 *
 *                 hover  press   extra on hover
 *   black fill     40%    55%    Elevation 4 shadow
 *   white fill     10%    20%    Elevation 4 shadow
 *   outline/ghost   5%    20%
 */

// Font size lives on the label span (not the root) so tailwind-merge never
// confuses `text-button-*` with the `text-<color>` classes below.
const sizes = {
  display: { root: "h-14 gap-2 px-6", text: "text-button", icon: "size-6" }, // 56
  lg: { root: "h-12 gap-2 px-5", text: "text-button", icon: "size-5" }, // 48
  md: { root: "h-9 gap-1.5 px-4", text: "text-button-sm", icon: "size-[18px]" }, // 36
  sm: { root: "h-8 gap-1 px-3", text: "text-button-sm", icon: "size-4" }, // 32
  xs: { root: "h-6 gap-1 px-2.5", text: "text-button-xs", icon: "size-4" }, // 24
} as const;

type Color = "black" | "white";
type Variant = "fill" | "outline" | "ghost";

// Overlay opacity per state; `data-force` lets docs show a state statically.
const overlay = {
  fill: {
    black:
      "hover:before:opacity-40 active:before:opacity-55 data-[force=hover]:before:opacity-40 data-[force=press]:before:opacity-55 hover:shadow-elevation-4 data-[force=hover]:shadow-elevation-4 active:shadow-none",
    white:
      "hover:before:opacity-10 active:before:opacity-20 data-[force=hover]:before:opacity-10 data-[force=press]:before:opacity-20 hover:shadow-elevation-4 data-[force=hover]:shadow-elevation-4 active:shadow-none",
  },
  soft: "hover:before:opacity-5 active:before:opacity-20 data-[force=hover]:before:opacity-5 data-[force=press]:before:opacity-20",
};

const looks: Record<Variant, Record<Color, { enabled: string; disabled: string }>> = {
  fill: {
    black: {
      enabled: cn("bg-neutral-10 text-neutral-0", overlay.fill.black),
      disabled: "bg-neutral-3 text-neutral-4",
    },
    white: {
      enabled: cn("bg-neutral-0 text-neutral-10", overlay.fill.white),
      disabled: "bg-neutral-3 text-neutral-4",
    },
  },
  outline: {
    black: {
      enabled: cn("border border-neutral-4 text-neutral-10 before:-inset-px", overlay.soft),
      disabled: "border border-neutral-3 text-neutral-3",
    },
    white: {
      enabled: cn("border border-neutral-0 text-neutral-0 before:-inset-px", overlay.soft),
      disabled: "border border-neutral-3 text-neutral-3",
    },
  },
  ghost: {
    black: { enabled: cn("text-neutral-10", overlay.soft), disabled: "text-neutral-3" },
    white: { enabled: cn("text-neutral-0", overlay.soft), disabled: "text-neutral-3" },
  },
};

type Common = {
  /** `black` for light backgrounds, `white` for dark ones. */
  color?: Color;
  variant?: Variant;
  /** display 56 · lg 48 · md 36 · sm 32 · xs 24 (px height) */
  size?: keyof typeof sizes;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  /** Render a state statically (documentation only). */
  forceState?: "hover" | "press";
  className?: string;
  children?: React.ReactNode;
};

export type ButtonProps = Common &
  (
    | (Omit<React.ComponentProps<"button">, keyof Common> & { href?: undefined })
    | (Omit<React.ComponentProps<"a">, keyof Common> & { href: string; disabled?: boolean })
  );

export function buttonClassName({
  color = "black",
  variant = "fill",
  size = "md",
  disabled = false,
}: Pick<Common, "color" | "variant" | "size"> & { disabled?: boolean }) {
  const look = looks[variant][color];
  return cn(
    "relative isolate inline-flex shrink-0 select-none items-center justify-center overflow-clip rounded-full font-semibold whitespace-nowrap",
    "outline-offset-2 focus-visible:outline-2 focus-visible:outline-neutral-10",
    // state overlay
    "before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-black before:opacity-0",
    "transition-[box-shadow,scale] duration-150 ease-fluid-out before:transition-opacity before:duration-150 before:ease-fluid-out",
    sizes[size].root,
    disabled ? cn(look.disabled, "cursor-not-allowed") : cn(look.enabled, "cursor-pointer active:scale-[0.98]"),
  );
}

export function Button(props: ButtonProps) {
  const {
    color,
    variant,
    size = "md",
    leftIcon,
    rightIcon,
    forceState,
    className,
    children,
    ...rest
  } = props;
  const disabled = Boolean(rest.disabled);
  const classes = cn(buttonClassName({ color, variant, size, disabled }), className);
  const iconClass = cn("inline-flex items-center justify-center [&>svg]:size-full", sizes[size].icon);

  const content = (
    <>
      {leftIcon && <span className={iconClass}>{leftIcon}</span>}
      {children != null && <span className={`px-0.5 ${sizes[size].text}`}>{children}</span>}
      {rightIcon && <span className={iconClass}>{rightIcon}</span>}
    </>
  );

  if ("href" in rest && rest.href !== undefined) {
    const { disabled: _d, href, ...anchor } = rest;
    return (
      <a
        {...anchor}
        href={disabled ? undefined : href}
        aria-disabled={disabled || undefined}
        data-force={forceState}
        className={classes}
      >
        {content}
      </a>
    );
  }

  const button = rest as React.ComponentProps<"button">;
  return (
    <button type="button" {...button} data-force={forceState} className={classes}>
      {content}
    </button>
  );
}
