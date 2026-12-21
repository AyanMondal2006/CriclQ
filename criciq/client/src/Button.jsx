import { Slot } from '@radix-ui/react-slot'
import { cva } from 'class-variance-authority'
const variants = cva('btn inline-flex items-center justify-center', {
  variants: { variant: { default: 'primary', secondary: '' } },
  defaultVariants: { variant: 'default' },
})
export function Button({ asChild = false, variant, className = '', ...props }) {
  const Component = asChild ? Slot : 'button'
  return <Component className={variants({ variant, className })} {...props} />
}
