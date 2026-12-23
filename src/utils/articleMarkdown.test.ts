import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  escapeMarkdownText,
  parseMarkdown,
  parseMarkdownInline,
  safeMarkdownUrl,
} from './articleMarkdown.ts'

describe('article markdown parser', () => {
  it('parses headings, paragraphs, dividers, quotes, and lists as blocks', () => {
    const blocks = parseMarkdown(
      '## The Modern Gown\r\n\r\nA **beautiful** dress.\r\n\r\n> Stylist note\r\n\r\n- Lace detail\r\n- Long train\r\n\r\n---'
    )

    assert.deepEqual(
      blocks.map((block) => block.type),
      ['heading', 'paragraph', 'blockquote', 'list', 'divider']
    )
    assert.equal(blocks[0].type === 'heading' ? blocks[0].level : 0, 2)
    assert.equal(blocks[3].type === 'list' ? blocks[3].items.length : 0, 2)
  })

  it('parses inline emphasis, links, and images without treating raw HTML as markup', () => {
    const blocks = parseMarkdown(
      'Read **this** and *that*. [Book a fitting](https://wa.me/6287880111169) ![Gown](https://example.com/gown.jpg) <script>alert(1)</script>'
    )
    const content = blocks[0].type === 'paragraph' ? blocks[0].content : []

    assert.ok(content.some((token) => token.type === 'strong' && token.text === 'this'))
    assert.ok(content.some((token) => token.type === 'emphasis' && token.text === 'that'))
    assert.ok(content.some((token) => token.type === 'link' && token.url.startsWith('https:')))
    assert.ok(content.some((token) => token.type === 'image'))
    assert.ok(content.some((token) => token.type === 'text' && token.text.includes('<script>')))
  })

  it('rejects unsafe link protocols', () => {
    assert.equal(safeMarkdownUrl('javascript:alert(1)'), null)
    assert.equal(safeMarkdownUrl('//example.com/image.jpg', false), null)
    assert.equal(safeMarkdownUrl('https://example.com/article'), 'https://example.com/article')
  })

  it('round-trips literal Markdown characters as plain text', () => {
    const plainText = '## not a heading: *not italic* and 1. not a list'
    const markdown = escapeMarkdownText(plainText)
    const blocks = parseMarkdown(markdown)

    assert.equal(blocks.length, 1)
    assert.equal(blocks[0].type === 'paragraph' ? blocks[0].content[0]?.text : '', plainText)
  })

  it('keeps escaped Markdown characters readable inside formatted text', () => {
    const blocks = parseMarkdown(`**${escapeMarkdownText('price * detail')}**`)
    const content = blocks[0].type === 'paragraph' ? blocks[0].content : []

    assert.ok(content.some((token) => token.type === 'strong' && token.text === 'price * detail'))
  })

  it('preserves nested bold and italic formatting', () => {
    const tokens = parseMarkdownInline('**bold _and italic_**')

    assert.equal(tokens[0].type, 'strong')
    assert.ok(
      tokens[0].type === 'strong' &&
        tokens[0].children.some((token) => token.type === 'emphasis' && token.text === 'and italic')
    )
  })
})
