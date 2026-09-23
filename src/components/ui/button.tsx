import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center whitespace-nowrap font-medium transition-all duration-300 cursor-pointer outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        default:
          "bg-[#111827] text-white shadow-sm hover:shadow-lg hover:brightness-[1.03] rounded-full",
        secondary:
          "bg-white border border-gray-300 text-[#111827] shadow-sm hover:border-gray-400 hover:shadow-md rounded-full",
        outline:
          "bg-transparent border border-[#111827] text-[#111827] hover:border-gray-900 hover:shadow-sm rounded-full",
        ghost:
          "hover:bg-gray-50 text-[#111827] rounded-full",
        link: "text-[#111827] underline-offset-4 hover:underline",
        destructive:
          "bg-red-500 text-white shadow-sm hover:shadow-lg hover:brightness-[1.03] rounded-full",
      },
      size: {
        default: "h-[48px] px-5 md:px-7 text-[15px]",
        sm: "h-9 px-4 text-[14px]",
        lg: "h-14 px-8 text-[16px]",
        icon: "h-[48px] w-[48px] rounded-full",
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
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
