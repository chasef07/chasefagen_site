import Image from 'next/image'
import { Fragment } from 'react'

import { photoSize } from '@/lib/photo-size'
import type { BlogImage, BlogPost } from '@/types/blog'

/** Photos that belong to one paragraph share a row at one height, uncropped. */
function PhotoRow({
  images,
  eager,
}: {
  images: BlogImage[]
  eager?: BlogImage
}) {
  const isAlone = images.length === 1
  return (
    <div className="my-4 flex flex-wrap gap-3">
      {images.map((image) => {
        const [width, height] = photoSize(image.src)
        const ratio = width / height
        const isUpright = ratio < 1
        const phoneWidth = isUpright && !isAlone ? '50vw' : '100vw'
        const laptopWidth = isAlone ? (isUpright ? 480 : 672) : 380
        return (
          <figure
            key={image.src}
            className={`flex min-w-0 flex-col gap-3 ${isUpright ? 'max-w-[30rem]' : ''}`}
            // Growing by more than 1 lets a photo fill a row of its own.
            style={{ flex: `${ratio * 10} 1 ${ratio * 11}rem` }}
          >
            <Image
              src={image.src}
              alt={image.alt}
              width={width}
              height={height}
              sizes={`(max-width: 640px) ${phoneWidth}, ${laptopWidth}px`}
              className="h-auto w-full rounded-md bg-paper-deep"
              loading={image === eager ? 'eager' : 'lazy'}
            />
            {image.caption && (
              <figcaption className="text-sm leading-relaxed text-ink-soft">
                {image.caption}
              </figcaption>
            )}
          </figure>
        )
      })}
    </div>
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
          {imagesByParagraph.has(index + 1) && (
            <PhotoRow
              images={imagesByParagraph.get(index + 1)!}
              eager={post.images[0]}
            />
          )}
        </Fragment>
      ))}
    </div>
  )
}
