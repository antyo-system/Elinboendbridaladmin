import React, { useEffect, useRef, useState } from 'react'
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  Quote,
  List,
  ListOrdered,
  Link as LinkIcon,
  Minus,
  MessageCircle,
  Sparkles,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { WHATSAPP_CONCIERGE_NUMBER } from '@/constants/bridalOptions'
import {
  renderArticleEditorContent,
  safeMarkdownUrl,
  serializeArticleEditorContent,
} from '@/utils/articleMarkdown'

interface RichArticleEditorProps {
  value: string
  onChange: (newValue: string) => void
  placeholder?: string
  readingTimeMinutes?: number
}

const PASTED_ALLOWED_TAGS = new Set([
  'A',
  'B',
  'BLOCKQUOTE',
  'BR',
  'CODE',
  'DIV',
  'EM',
  'H1',
  'H2',
  'H3',
  'H4',
  'HR',
  'I',
  'LI',
  'OL',
  'P',
  'STRONG',
  'UL',
])

function sanitizePastedNode(node: Node): Node[] {
  if (node.nodeType === Node.TEXT_NODE) {
    return [document.createTextNode(node.nodeValue ?? '')]
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return []
  const element = node as HTMLElement
  if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'SVG'].includes(element.tagName)) return []

  if (element.tagName === 'IMG') {
    const src = safeMarkdownUrl(element.getAttribute('src') ?? '', false)
    if (!src) return []
    const image = document.createElement('img')
    image.setAttribute('src', src)
    image.setAttribute('alt', element.getAttribute('alt') ?? '')
    return [image]
  }

  if (!PASTED_ALLOWED_TAGS.has(element.tagName)) {
    return Array.from(element.childNodes).flatMap(sanitizePastedNode)
  }

  const clean = document.createElement(element.tagName.toLowerCase())
  if (element.tagName === 'A') {
    const href = safeMarkdownUrl(element.getAttribute('href') ?? '')
    if (!href) return Array.from(element.childNodes).flatMap(sanitizePastedNode)
    clean.setAttribute('href', href)
  }
  clean.append(...Array.from(element.childNodes).flatMap(sanitizePastedNode))
  return [clean]
}

export const RichArticleEditor: React.FC<RichArticleEditorProps> = ({
  value,
  onChange,
  placeholder = 'Start writing your article here. Select text and use the toolbar to format it.',
  readingTimeMinutes = 4,
}) => {
  const editorRef = useRef<HTMLDivElement>(null)
  const savedRangeRef = useRef<Range | null>(null)
  const [isWaModalOpen, setIsWaModalOpen] = useState(false)
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false)
  const [linkUrl, setLinkUrl] = useState('https://elinboendbridal.com')
  const [linkLabel, setLinkLabel] = useState('')
  const [waProductName, setWaProductName] = useState('The Aurelia French Lace Ballgown')
  const [waButtonLabel, setWaButtonLabel] = useState('Book Private Fitting via WhatsApp')
  const [waCustomMessage, setWaCustomMessage] = useState(
    'Hello Elinboend Bridal, I read your bridal journal and would like to inquire about'
  )

  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0
  const charCount = value.length

  useEffect(() => {
    const editor = editorRef.current
    if (!editor || serializeArticleEditorContent(editor) === value) return
    renderArticleEditorContent(editor, value)
  }, [value])

  const updateEditorValue = () => {
    const editor = editorRef.current
    if (!editor) return
    editor.dataset.empty = String(!editor.textContent?.trim() && !editor.querySelector('img, hr'))
    onChange(serializeArticleEditorContent(editor))
  }

  const saveEditorSelection = () => {
    const editor = editorRef.current
    const selection = window.getSelection()
    if (!editor || !selection?.rangeCount) return

    const range = selection.getRangeAt(0)
    if (editor.contains(range.commonAncestorContainer)) {
      savedRangeRef.current = range.cloneRange()
    }
  }

  const preserveEditorSelection = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    saveEditorSelection()
  }

  const restoreEditorSelection = (editor: HTMLDivElement): Range => {
    const selection = window.getSelection()
    const savedRange = savedRangeRef.current
    if (savedRange && editor.contains(savedRange.commonAncestorContainer)) {
      selection?.removeAllRanges()
      selection?.addRange(savedRange)
      return savedRange
    }

    const range = document.createRange()
    range.selectNodeContents(editor)
    range.collapse(false)
    selection?.removeAllRanges()
    selection?.addRange(range)
    return range
  }

  const runEditorCommand = (command: string, argument?: string) => {
    const editor = editorRef.current
    if (!editor) return
    editor.focus()
    restoreEditorSelection(editor)
    document.execCommand(command, false, argument)
    updateEditorValue()
    saveEditorSelection()
  }

  const insertNodeAtSelection = (node: Node) => {
    const editor = editorRef.current
    if (!editor) return

    editor.focus()
    const range = restoreEditorSelection(editor)
    range.deleteContents()
    const lastInsertedNode =
      node.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? node.lastChild : node
    range.insertNode(node)

    const selection = window.getSelection()
    const caret = document.createRange()
    if (lastInsertedNode?.parentNode) {
      caret.setStartAfter(lastInsertedNode)
    } else {
      caret.selectNodeContents(editor)
      caret.collapse(false)
    }
    caret.collapse(true)
    selection?.removeAllRanges()
    selection?.addRange(caret)
    savedRangeRef.current = caret.cloneRange()
    updateEditorValue()
  }

  const insertLink = (label: string, href: string, replaceSelection = false) => {
    const safeHref = safeMarkdownUrl(href)
    if (!safeHref) return

    const editor = editorRef.current
    if (!editor) return

    editor.focus()
    const range = restoreEditorSelection(editor)

    if (!range.collapsed && !replaceSelection) {
      document.execCommand('createLink', false, safeHref)
      saveEditorSelection()
    } else {
      range.deleteContents()
      const link = document.createElement('a')
      link.setAttribute('href', safeHref)
      link.textContent = label
      range.insertNode(link)

      const caret = document.createRange()
      caret.setStartAfter(link)
      caret.collapse(true)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(caret)
      savedRangeRef.current = caret.cloneRange()
    }

    updateEditorValue()
  }

  const handleInsertWhatsAppCTA = () => {
    const encodedMessage = encodeURIComponent(`${waCustomMessage}: ${waProductName}`)
    const waUrl = `https://wa.me/${WHATSAPP_CONCIERGE_NUMBER}?text=${encodedMessage}`
    insertLink(waButtonLabel.trim() || 'Book a private fitting', waUrl, true)
    setIsWaModalOpen(false)
  }

  const handleInsertLink = () => {
    const selectedText = savedRangeRef.current?.toString().trim() ?? ''
    const label = linkLabel.trim() || selectedText || 'Explore Gown Collection'
    insertLink(label, linkUrl, Boolean(selectedText && label !== selectedText))
    setIsLinkModalOpen(false)
  }

  const openLinkModal = () => {
    setLinkLabel(savedRangeRef.current?.toString().trim() ?? '')
    setLinkUrl('https://elinboendbridal.com')
    setIsLinkModalOpen(true)
  }

  const handlePaste = (event: React.ClipboardEvent<HTMLDivElement>) => {
    const html = event.clipboardData.getData('text/html')
    if (!html) return

    event.preventDefault()
    const parsed = new DOMParser().parseFromString(html, 'text/html')
    const fragment = document.createDocumentFragment()
    fragment.append(...Array.from(parsed.body.childNodes).flatMap(sanitizePastedNode))
    if (fragment.childNodes.length) insertNodeAtSelection(fragment)
  }

  const toolbarButtonProps = {
    type: 'button' as const,
    variant: 'ghost' as const,
    size: 'sm' as const,
    onMouseDown: preserveEditorSelection,
    className: 'h-9 min-w-9 px-2 text-stone-700 hover:bg-stone-200 hover:text-stone-900',
  }

  return (
    <div className="overflow-hidden rounded-xl border border-stone-300 bg-white shadow-xs">
      <div className="flex flex-wrap items-center gap-1 border-b border-stone-200 bg-stone-50 p-2">
        <Button
          {...toolbarButtonProps}
          onClick={() => runEditorCommand('bold')}
          aria-label="Bold"
          title="Bold"
        >
          <Bold className="h-4 w-4" />
        </Button>
        <Button
          {...toolbarButtonProps}
          onClick={() => runEditorCommand('italic')}
          aria-label="Italic"
          title="Italic"
        >
          <Italic className="h-4 w-4" />
        </Button>

        <div className="mx-1 h-5 w-px bg-stone-300" />

        <Button
          {...toolbarButtonProps}
          onClick={() => runEditorCommand('formatBlock', 'H2')}
          aria-label="Heading 2"
          title="Heading 2"
        >
          <Heading2 className="h-4 w-4" />
        </Button>
        <Button
          {...toolbarButtonProps}
          onClick={() => runEditorCommand('formatBlock', 'H3')}
          aria-label="Heading 3"
          title="Heading 3"
        >
          <Heading3 className="h-4 w-4" />
        </Button>
        <Button
          {...toolbarButtonProps}
          onClick={() => runEditorCommand('formatBlock', 'BLOCKQUOTE')}
          aria-label="Quote"
          title="Quote"
        >
          <Quote className="h-4 w-4" />
        </Button>
        <Button
          {...toolbarButtonProps}
          onClick={() => runEditorCommand('insertUnorderedList')}
          aria-label="Bulleted list"
          title="Bulleted list"
        >
          <List className="h-4 w-4" />
        </Button>
        <Button
          {...toolbarButtonProps}
          onClick={() => runEditorCommand('insertOrderedList')}
          aria-label="Numbered list"
          title="Numbered list"
        >
          <ListOrdered className="h-4 w-4" />
        </Button>
        <Button
          {...toolbarButtonProps}
          onClick={openLinkModal}
          aria-label="Insert website link"
          title="Insert website link"
        >
          <LinkIcon className="h-4 w-4" />
        </Button>
        <Button
          {...toolbarButtonProps}
          onClick={() => runEditorCommand('insertHorizontalRule')}
          aria-label="Section divider"
          title="Section divider"
        >
          <Minus className="h-4 w-4" />
        </Button>

        <div className="mx-1 h-5 w-px bg-stone-300" />

        <Button
          type="button"
          size="sm"
          onMouseDown={preserveEditorSelection}
          onClick={() => setIsWaModalOpen(true)}
          className="h-9 gap-1.5 rounded-lg bg-emerald-700 px-3 text-xs font-semibold text-white shadow-xs hover:bg-emerald-800"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          <span>WhatsApp CTA</span>
        </Button>
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-label="Article content"
        aria-multiline="true"
        data-empty="true"
        data-placeholder={placeholder}
        className="article-editor-content"
        onInput={updateEditorValue}
        onPaste={handlePaste}
        onMouseUp={saveEditorSelection}
        onKeyUp={saveEditorSelection}
      />

      <div className="flex items-center justify-between border-t border-stone-200 bg-stone-50 px-4 py-2 text-xs font-mono text-stone-500">
        <div className="flex items-center gap-4">
          <span>
            Words: <strong>{wordCount}</strong>
          </span>
          <span>
            Characters: <strong>{charCount}</strong>
          </span>
        </div>
        <div className="flex items-center gap-1 font-semibold text-pink-600">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Visual editor - ~{readingTimeMinutes} min read</span>
        </div>
      </div>

      <Dialog open={isLinkModalOpen} onOpenChange={setIsLinkModalOpen}>
        <DialogContent className="bg-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-stone-900">Insert Article Link</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            <div className="space-y-1.5">
              <Label className="font-bold text-stone-700">Link text</Label>
              <Input
                value={linkLabel}
                onChange={(event) => setLinkLabel(event.target.value)}
                placeholder="Select text first, or enter a link label"
                className="border-stone-300 bg-white text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="font-bold text-stone-700">Destination URL</Label>
              <Input
                value={linkUrl}
                onChange={(event) => setLinkUrl(event.target.value)}
                placeholder="https://example.com"
                className="border-stone-300 bg-white text-xs"
              />
              <p className="text-[11px] text-stone-500">
                Use an HTTPS URL, email link, or a page on this website.
              </p>
            </div>
          </div>

          <DialogFooter className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsLinkModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={!safeMarkdownUrl(linkUrl)}
              onClick={handleInsertLink}
              className="bg-primary-700 text-white hover:bg-primary-800"
            >
              Insert Link
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isWaModalOpen} onOpenChange={setIsWaModalOpen}>
        <DialogContent className="bg-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-stone-900">
              <MessageCircle className="h-5 w-5 text-emerald-600" />
              Insert WhatsApp Concierge Button
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            <div className="space-y-1.5">
              <Label className="font-bold text-stone-700">Button label</Label>
              <Input
                value={waButtonLabel}
                onChange={(event) => setWaButtonLabel(event.target.value)}
                placeholder="Book Private Fitting via WhatsApp"
                className="border-stone-300 bg-white text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="font-bold text-stone-700">Gown or service</Label>
              <Input
                value={waProductName}
                onChange={(event) => setWaProductName(event.target.value)}
                placeholder="The Aurelia French Lace Ballgown"
                className="border-stone-300 bg-white text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="font-bold text-stone-700">Pre-filled message</Label>
              <Input
                value={waCustomMessage}
                onChange={(event) => setWaCustomMessage(event.target.value)}
                placeholder="Hello Elinboend Bridal, I would like to book a fitting for..."
                className="border-stone-300 bg-white text-xs"
              />
            </div>
            <div className="space-y-1 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                Button preview
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white">
                <MessageCircle className="h-3.5 w-3.5" />
                {waButtonLabel || 'Book a private fitting'}
              </span>
            </div>
          </div>

          <DialogFooter className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsWaModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleInsertWhatsAppCTA}
              className="bg-emerald-700 text-white hover:bg-emerald-800"
            >
              Insert into Article
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
