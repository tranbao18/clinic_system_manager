// KẾ THỪA
import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-semibold transition-colors disabled:cursor-not-allowed disabled:border-transparent disabled:bg-gray-200 disabled:text-gray-400 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:[box-shadow:var(--focus-ring)] aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary-700 active:bg-primary-800",
        destructive:
          "bg-destructive text-white hover:bg-red-700 active:bg-red-800",
        outline:
          "border-[1.5px] border-primary bg-white text-primary hover:bg-primary-50 active:bg-primary-100",
        secondary:
          "bg-primary-50 text-primary-700 hover:bg-primary-100",
        ghost:
          "text-primary hover:bg-primary-50 active:bg-primary-100",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-[44px] px-6 py-2.5 text-[15px]",
        sm: "min-h-[36px] gap-1.5 px-4 py-2 text-[13px]",
        lg: "min-h-[52px] px-8 py-3.5 text-base",
        icon: "size-11",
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
