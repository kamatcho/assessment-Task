import {
  Field as ChakraField,
  Input as ChakraInput,
  NativeSelectField,
  NativeSelectIndicator,
  NativeSelectRoot,
  Textarea as ChakraTextarea,
} from '@chakra-ui/react'
import type { ComponentProps, ReactNode } from 'react'

// Field pairs a control with its label, hint and error text. Chakra wires
// aria-describedby / aria-invalid between them for us via context.
export interface FieldProps {
  label: string
  htmlFor: string
  error?: string
  hint?: string
  required?: boolean
  children: ReactNode
  className?: string
}

export function Field({ label, htmlFor, error, hint, required, children, className }: FieldProps) {
  return (
    <ChakraField.Root invalid={Boolean(error)} className={className}>
      <ChakraField.Label htmlFor={htmlFor}>
        {label}
        {required && <ChakraField.RequiredIndicator />}
      </ChakraField.Label>
      {children}
      {hint && !error && <ChakraField.HelperText>{hint}</ChakraField.HelperText>}
      {error && <ChakraField.ErrorText>{error}</ChakraField.ErrorText>}
    </ChakraField.Root>
  )
}

export type InputProps = ComponentProps<typeof ChakraInput>

export function Input(props: InputProps) {
  return <ChakraInput {...props} />
}

export type TextareaProps = ComponentProps<typeof ChakraTextarea>

export function Textarea(props: TextareaProps) {
  return <ChakraTextarea {...props} />
}

export interface SelectProps extends ComponentProps<'select'> {
  invalid?: boolean
}

/** Styled native select (Chakra's NativeSelect composition). */
export function Select({ invalid, children, ...rest }: SelectProps) {
  return (
    <NativeSelectRoot>
      <NativeSelectField aria-invalid={invalid || undefined} {...rest}>
        {children}
      </NativeSelectField>
      <NativeSelectIndicator />
    </NativeSelectRoot>
  )
}
