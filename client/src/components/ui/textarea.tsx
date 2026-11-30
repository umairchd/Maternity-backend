import * as React from "react";
import { cn } from "@/lib/utils";
import { fieldClass } from "./input";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, rows = 3, ...props }, ref) => (
  <textarea
    ref={ref}
    rows={rows}
    className={cn(fieldClass, "min-h-[70px] py-3 leading-[1.45]", className)}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export { Textarea };
