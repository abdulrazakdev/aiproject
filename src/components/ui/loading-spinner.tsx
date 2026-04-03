import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoadingSpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Size of the spinner icon in pixels. Defaults to 24. */
  size?: number;
  /** Optional label displayed below the spinner. */
  label?: string;
}

function LoadingSpinner({
  size = 24,
  label,
  className,
  ...props
}: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      aria-label={label ?? "Loading"}
      className={cn("flex flex-col items-center justify-center gap-2", className)}
      {...props}
    >
      <Loader2
        size={size}
        className="animate-spin text-muted-foreground"
      />
      {label && (
        <p className="text-sm text-muted-foreground">{label}</p>
      )}
      <span className="sr-only">{label ?? "Loading"}</span>
    </div>
  );
}

export { LoadingSpinner };
