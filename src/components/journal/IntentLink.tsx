'use client'

import Link from 'next/link'
import { useState, type ComponentProps } from 'react'

type IntentLinkProps = Omit<
  ComponentProps<typeof Link>,
  'prefetch' | 'onMouseEnter' | 'onFocus' | 'onTouchStart'
>

/** For long lists of links: prefetches on hover, focus, or touch, not on scroll. */
export function IntentLink(props: IntentLinkProps) {
  const [intended, setIntended] = useState(false)
  const showIntent = () => setIntended(true)

  return (
    <Link
      {...props}
      prefetch={intended ? null : false}
      onMouseEnter={showIntent}
      onFocus={showIntent}
      onTouchStart={showIntent}
    />
  )
}
