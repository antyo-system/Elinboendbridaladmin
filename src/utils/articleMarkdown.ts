export type MarkdownInline =
  | { type: 'text' | 'code'; text: string }
  | { type: 'strong' | 'emphasis'; text: string; children: MarkdownInline[] }
  | { type: 'link'; text: string; url: string; children: MarkdownInline[] }
  | { type: 'image'; text: string; url: string }

export type MarkdownBlock =
  | { type: 'heading'; level: number; content: MarkdownInline[] }
  | { type: 'paragraph'; content: MarkdownInline[] }
  | { type: 'blockquote'; lines: MarkdownInline[][] }
  | { type: 'list'; ordered: boolean; items: MarkdownInline[][] }
  | { type: 'divider' }

export function escapeMarkdownText(value: string): string {
  return value.replace(/([\\`*_{}\[\]()#+.!|>~-])/g, '\\$1')
}

function unescapeMarkdownText(value: string): string {
  return value.replace(/\\([\\`*_{}\[\]()#+.!|>~-])/g, '$1')
}

export function safeMarkdownUrl(value: string, allowMailto = true): string | null {
  const url = value.trim()
  if (/^https?:\/\/[^\s]+$/i.test(url)) return url
  if (allowMailto && /^mailto:[^\s]+$/i.test(url)) return url
  if (/^(?:\/(?!\/)|#)[^\s]*$/.test(url)) return url
  return null
}

const BLOCK_START =
  /^\s{0,3}(?:#{1,6}\s+|(?:-{3,}|\*{3,}|_{3,})\s*$|>\s?|(?:[-+*]\s+|\d+[.)]\s+))/
const EDITOR_BLOCK_TAGS = new Set([
  'BLOCKQUOTE',
  'DIV',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'OL',
  'P',
  'UL',
])

export function parseMarkdownInline(value: string): MarkdownInline[] {
  const pattern =
    /\\([\\`*_{}\[\]()#+.!|>~-])|(!?)\[([^\]]+)\]\(([^)\s]+)\)|\*\*(.+?)\*\*|__(.+?)__|\*([^*]+)\*|_([^_]+)_|`([^`]+)`/g
  const tokens: MarkdownInline[] = []
  let lastIndex = 0
  let match: RegExpExecArray | null
  const pushText = (text: string) => {
    const lastToken = tokens[tokens.length - 1]
    if (lastToken?.type === 'text') {
      lastToken.text += text
    } else {
      tokens.push({ type: 'text', text })
    }
  }

  while ((match = pattern.exec(value)) !== null) {
    if (match.index > lastIndex) {
      pushText(value.slice(lastIndex, match.index))
    }

    if (match[1] !== undefined) {
      pushText(match[1])
    } else if (match[3] !== undefined && match[4] !== undefined) {
      const text = unescapeMarkdownText(match[3])
      tokens.push(
        match[2]
          ? { type: 'image', text, url: match[4] }
          : { type: 'link', text, url: match[4], children: parseMarkdownInline(match[3]) }
      )
    } else if (match[5] !== undefined || match[6] !== undefined) {
      const rawText = match[5] ?? match[6]
      tokens.push({
        type: 'strong',
        text: unescapeMarkdownText(rawText),
        children: parseMarkdownInline(rawText),
      })
    } else if (match[7] !== undefined || match[8] !== undefined) {
      const rawText = match[7] ?? match[8]
      tokens.push({
        type: 'emphasis',
        text: unescapeMarkdownText(rawText),
        children: parseMarkdownInline(rawText),
      })
    } else if (match[9] !== undefined) {
      tokens.push({ type: 'code', text: unescapeMarkdownText(match[9]) })
    }

    lastIndex = pattern.lastIndex
  }

  if (lastIndex < value.length) {
    pushText(value.slice(lastIndex))
  }

  return tokens
}

export function parseMarkdown(source: string): MarkdownBlock[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n')
  const blocks: MarkdownBlock[] = []
  let index = 0

  while (index < lines.length) {
    const line = lines[index]
    const trimmed = line.trim()

    if (!trimmed) {
      index += 1
      continue
    }

    if (/^ {0,3}(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      blocks.push({ type: 'divider' })
      index += 1
      continue
    }

    const heading = line.match(/^ {0,3}(#{1,6})\s+(.+?)\s*#*\s*$/)
    if (heading) {
      blocks.push({
        type: 'heading',
        level: heading[1].length,
        content: parseMarkdownInline(heading[2]),
      })
      index += 1
      continue
    }

    if (/^ {0,3}>\s?/.test(line)) {
      const quoteLines: MarkdownInline[][] = []
      while (index < lines.length && /^ {0,3}>\s?/.test(lines[index])) {
        quoteLines.push(parseMarkdownInline(lines[index].replace(/^ {0,3}>\s?/, '')))
        index += 1
      }
      blocks.push({ type: 'blockquote', lines: quoteLines })
      continue
    }

    const firstListItem = line.match(/^ {0,3}([-+*])\s+(.*)|^ {0,3}(\d+)[.)]\s+(.*)$/)
    if (firstListItem) {
      const ordered = firstListItem[3] !== undefined
      const items: MarkdownInline[][] = []
      while (index < lines.length) {
        const item = lines[index].match(/^ {0,3}([-+*])\s+(.*)|^ {0,3}(\d+)[.)]\s+(.*)$/)
        if (!item || (item[3] !== undefined) !== ordered) break
        items.push(parseMarkdownInline(item[2] ?? item[4]))
        index += 1
      }
      blocks.push({ type: 'list', ordered, items })
      continue
    }

    const paragraphLines = [line]
    index += 1
    while (
      index < lines.length &&
      lines[index].trim() &&
      !BLOCK_START.test(lines[index])
    ) {
      paragraphLines.push(lines[index])
      index += 1
    }
    blocks.push({
      type: 'paragraph',
      content: parseMarkdownInline(paragraphLines.join(' ')),
    })
  }

  return blocks
}

function appendInlineNodes(parent: Node, tokens: MarkdownInline[]): void {
  for (const token of tokens) {
    if (token.type === 'text') {
      parent.appendChild(document.createTextNode(token.text))
      continue
    }

    if (token.type === 'strong' || token.type === 'emphasis' || token.type === 'code') {
      const tag = token.type === 'strong' ? 'strong' : token.type === 'emphasis' ? 'em' : 'code'
      const element = document.createElement(tag)
      if (token.type === 'code') {
        element.textContent = token.text
      } else if (token.type === 'strong' || token.type === 'emphasis') {
        appendInlineNodes(element, token.children)
      }
      parent.appendChild(element)
      continue
    }

    if (token.type !== 'link' && token.type !== 'image') continue
    const url = safeMarkdownUrl(token.url, token.type === 'link')
    if (!url) {
      parent.appendChild(document.createTextNode(token.text))
      continue
    }

    if (token.type === 'link') {
      const link = document.createElement('a')
      link.setAttribute('href', url)
      appendInlineNodes(link, token.children)
      parent.appendChild(link)
    } else {
      const image = document.createElement('img')
      image.setAttribute('src', url)
      image.setAttribute('alt', token.text)
      parent.appendChild(image)
    }
  }
}

export function renderArticleEditorContent(root: HTMLElement, source: string): void {
  root.replaceChildren()

  for (const block of parseMarkdown(source)) {
    if (block.type === 'divider') {
      root.appendChild(document.createElement('hr'))
      continue
    }

    if (block.type === 'heading') {
      const tag = block.level <= 2 ? 'h2' : block.level === 3 ? 'h3' : 'h4'
      const heading = document.createElement(tag)
      appendInlineNodes(heading, block.content)
      root.appendChild(heading)
      continue
    }

    if (block.type === 'paragraph') {
      const paragraph = document.createElement('p')
      appendInlineNodes(paragraph, block.content)
      root.appendChild(paragraph)
      continue
    }

    if (block.type === 'blockquote') {
      const quote = document.createElement('blockquote')
      block.lines.forEach((line, index) => {
        if (index > 0) quote.appendChild(document.createElement('br'))
        appendInlineNodes(quote, line)
      })
      root.appendChild(quote)
      continue
    }

    const list = document.createElement(block.ordered ? 'ol' : 'ul')
    for (const item of block.items) {
      const listItem = document.createElement('li')
      appendInlineNodes(listItem, item)
      list.appendChild(listItem)
    }
    root.appendChild(list)
  }

  root.dataset.empty = String(!root.textContent?.trim() && !root.querySelector('img, hr'))
}

function serializeInlineNode(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return escapeMarkdownText(node.nodeValue ?? '')
  }
  if (!(node instanceof HTMLElement)) return ''

  const children = Array.from(node.childNodes).map(serializeInlineNode).join('')
  switch (node.tagName) {
    case 'BR':
      return '  \n'
    case 'STRONG':
    case 'B':
      return `**${children}**`
    case 'EM':
    case 'I':
      return `*${children}*`
    case 'CODE':
      return `\`${children}\``
    case 'A': {
      const href = safeMarkdownUrl(node.getAttribute('href') ?? '')
      return href ? `[${children}](${href})` : children
    }
    case 'IMG': {
      const src = safeMarkdownUrl(node.getAttribute('src') ?? '', false)
      const alt = escapeMarkdownText(node.getAttribute('alt') ?? '')
      return src ? `![${alt}](${src})` : alt
    }
    default:
      return children
  }
}

function serializeBlock(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return escapeMarkdownText(node.nodeValue ?? '').trim()
  }
  if (!(node instanceof HTMLElement)) return ''

  const content = () =>
    Array.from(node.childNodes).map(serializeInlineNode).join('').trim()

  switch (node.tagName) {
    case 'H1':
    case 'H2':
      return `## ${content()}`
    case 'H3':
      return `### ${content()}`
    case 'H4':
    case 'H5':
    case 'H6':
      return `#### ${content()}`
    case 'P':
      return content()
    case 'DIV': {
      const children = Array.from(node.childNodes)
      if (children.some((child) => child instanceof HTMLElement && EDITOR_BLOCK_TAGS.has(child.tagName))) {
        return children.map(serializeBlock).filter(Boolean).join('\n\n')
      }
      return content()
    }
    case 'BLOCKQUOTE': {
      const lines = Array.from(node.childNodes)
        .map((child) => contentFromBlockquoteLine(child))
        .filter(Boolean)
      return lines.map((line) => `> ${line}`).join('\n')
    }
    case 'UL':
    case 'OL': {
      const items = Array.from(node.children)
        .filter((child) => child.tagName === 'LI')
        .map((child) => serializeInlineNode(child).trim())
        .filter(Boolean)
      return items
        .map((item, index) => `${node.tagName === 'OL' ? `${index + 1}.` : '-'} ${item}`)
        .join('\n')
    }
    case 'HR':
      return '---'
    case 'IMG':
      return serializeInlineNode(node)
    default:
      return content()
  }
}

function contentFromBlockquoteLine(node: Node): string {
  if (node instanceof HTMLElement && ['P', 'DIV'].includes(node.tagName)) {
    return Array.from(node.childNodes).map(serializeInlineNode).join('').trim()
  }
  return serializeInlineNode(node).trim()
}

export function serializeArticleEditorContent(root: HTMLElement): string {
  return Array.from(root.childNodes)
    .map(serializeBlock)
    .filter(Boolean)
    .join('\n\n')
    .trim()
}
