import DOMPurify from 'dompurify'

/**
 * 对 HTML 内容进行 XSS 过滤
 * 移除所有 <script>、on* 事件属性、javascript: 协议等危险内容
 */
export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'p', 'br', 'hr',
      'strong', 'em', 'del', 'u', 's', 'mark', 'sub', 'sup',
      'a', 'img',
      'ul', 'ol', 'li',
      'blockquote', 'pre', 'code',
      'table', 'thead', 'tbody', 'tr', 'th', 'td',
      'div', 'span',
      'details', 'summary',
      'input', // for task lists
    ],
    ALLOWED_ATTR: [
      'href', 'target', 'rel',
      'src', 'alt', 'title', 'width', 'height',
      'class', 'id',
      'align', 'valign',
      'colspan', 'rowspan',
      'type', 'checked', 'disabled',
      'open',
    ],
    ALLOW_DATA_ATTR: false,
  })
}
