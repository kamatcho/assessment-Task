import { Button as ChakraButton, type ButtonProps as ChakraButtonProps } from '@chakra-ui/react'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
type ButtonSize = 'sm' | 'md'

export interface ButtonProps extends Omit<ChakraButtonProps, 'variant' | 'colorPalette'> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
}

// One button for the whole app. Each app-level variant maps to a Chakra
// variant + colorPalette pair so the look stays consistent.
export function Button({ variant = 'primary', size = 'md', loading = false, type = 'button', ...rest }: ButtonProps) {
  const chakraVariant =
    variant === 'primary'
      ? ({ variant: 'solid', colorPalette: 'indigo' } as const)
      : variant === 'secondary'
        ? ({ variant: 'outline', colorPalette: 'gray' } as const)
        : variant === 'ghost'
          ? ({ variant: 'ghost', colorPalette: 'gray' } as const)
          : ({ variant: 'solid', colorPalette: 'red' } as const)

  return (
    <ChakraButton
      type={type}
      size={size}
      loading={loading}
      aria-busy={loading || undefined}
      {...chakraVariant}
      {...rest}
    />
  )
}
