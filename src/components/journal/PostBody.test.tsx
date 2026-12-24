import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'

import { posts } from '@/content/blog/publication'
import { PostBody } from './PostBody'

function render(content: string) {
  return renderToStaticMarkup(
    <PostBody post={{ ...posts[0], content, images: [] }} />,
  )
}

describe('Post body', () => {
  test('renders **bold** as strong text and keeps the line breaks', () => {
    expect(render('**One**\nand **two** more\n\nNext')).toMatch(
      /<p[^>]*><strong>One<\/strong>\nand <strong>two<\/strong> more<\/p><p[^>]*>Next<\/p>/,
    )
  })

  test('leaves single and unpaired asterisks as written', () => {
    const html = render('*The Guide* and 2 ** 3')

    expect(html).toContain('*The Guide* and 2 ** 3')
    expect(html).not.toContain('<strong>')
  })

  test('shows no bold markers in any published entry', () => {
    const raw = posts.filter((post) => render(post.content).includes('**'))

    expect(raw.map((post) => post.url)).toEqual([])
  })
})
