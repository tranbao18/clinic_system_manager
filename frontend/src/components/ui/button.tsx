// KẾ THỪA
import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-colors disabled:cursor-not-allowed disabled:border-transparent disabled:bg-gray-200 disabled:text-gray-400 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:[box-shadow:var(--focus-ring)] aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary-700 active:bg-primary-800",
        destructive:
          "bg-destructive text-white hover:bg-red-700 active:bg-red-800",
        outline:
          "border bg-white text-foreground hover:border-primary hover:text-primary-700",
        secondary:
          "bg-primary-50 text-primary-700 hover:bg-primary-100",
        ghost:
          "text-muted-foreground hover:text-foreground",
        link: "text-primary-700 underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-[38px] px-4 py-2 text-base",
        sm: "min-h-[32px] gap-1.5 px-3 py-1.5 text-sm",
        lg: "min-h-[44px] px-6 py-3 text-[15px]",
        icon: "size-[38px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
