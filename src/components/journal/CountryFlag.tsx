import type { ComponentPropsWithoutRef } from 'react'

import { getCountryCode } from '@/lib/countries'

type CountryFlagProps = Omit<ComponentPropsWithoutRef<'span'>, 'children'> & {
  country: string
}

export function CountryFlag({
  country,
  className,
  ...props
}: CountryFlagProps) {
  const code = getCountryCode(country)
  if (!code) return null

  // Nepal's flag is not a rectangle, so a box around it looks wrong.
  const shape = code === 'NP' ? '' : 'rounded-xs outline outline-black/20'
  return (
    <span
      {...props}
      aria-hidden="true"
      className={`fi shrink-0 ${shape} fi-${code.toLowerCase()} ${className ?? ''}`}
    />
  )
}
