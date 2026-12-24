import Image from 'next/image'
import { Fragment } from 'react'

import type { BlogImage, BlogPost } from '@/types/blog'

function PostImage({
  image,
  eager = false,
}: {
  image: BlogImage
  eager?: boolean
}) {
  return (
    <figure className="my-4 flex flex-col gap-3">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md bg-paper-deep">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="(max-width: 640px) calc(100vw - 2rem), 672px"
          className="object-contain"
          loading={eager ? 'eager' : 'lazy'}
        />
      </div>
      {image.caption && (
        <figcaption className="text-sm leading-relaxed text-ink-soft">
          {image.caption}
        </figcaption>
      )}
    </figure>
  )
}

// Splitting on a capture group leaves the bold phrases at the odd indexes.
function withBold(text: string) {
  return text
    .split(/\*\*([^*\n]+)\*\*/)
    .map((part, index) =>
      index % 2 === 1 ? <strong key={index}>{part}</strong> : part,
    )
}

export function PostBody({ post }: { post: BlogPost }) {
  const paragraphs = post.content.split(/\n{2,}/).filter(Boolean)
  const imagesByParagraph = new Map<number, BlogImage[]>()

  post.images.forEach((image, index) => {
    const paragraph = Math.max(
      1,
      Math.round(((index + 1) * paragraphs.length) / (post.images.length + 1)),
    )
    imagesByParagraph.set(paragraph, [
      ...(imagesByParagraph.get(paragraph) ?? []),
      image,
    ])
  })

  return (
    <div className="flex flex-col gap-[1.1em] text-xl leading-[1.65]">
      {paragraphs.map((paragraph, index) => (
        <Fragment key={index}>
          <p className="break-words whitespace-pre-line">
            {withBold(paragraph)}
          </p>
          {(imagesByParagraph.get(index + 1) ?? []).map((image, imageIndex) => (
            <PostImage
              key={`${image.src}-${imageIndex}`}
              image={image}
              eager={image === post.images[0]}
            />
          ))}
        </Fragment>
      ))}
    </div>
  )
}
