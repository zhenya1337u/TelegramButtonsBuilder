import type { ParseMode } from "@shared/schema";
import DOMPurify from "dompurify";

// Configure DOMPurify with Telegram-specific allowlist
const TELEGRAM_HTML_CONFIG = {
  ALLOWED_TAGS: ['b', 'strong', 'i', 'em', 'u', 'ins', 's', 'strike', 'del', 'code', 'pre', 'a'],
  ALLOWED_ATTR: ['href', 'class'], // class only for our preview styling
  ALLOWED_URI_REGEXP: /^https?:\/\//,
  KEEP_CONTENT: true,
};

/**
 * Format message text for preview display
 * Converts Telegram formatting to HTML for rendering with proper sanitization
 */
export function formatMessageText(text: string, parseMode: ParseMode): string {
  if (!text) return "";

  let formatted = text;

  if (parseMode === "HTML") {
    // HTML mode - sanitize with Telegram-specific allowlist
    formatted = DOMPurify.sanitize(formatted, TELEGRAM_HTML_CONFIG);
    
    // Add preview-specific styling classes (safe because we control these)
    formatted = formatted
      .replace(/<code>/g, '<code class="bg-[#0e1621] px-1 rounded">')
      .replace(/<pre>/g, '<pre class="bg-[#0e1621] p-2 rounded my-1">')
      .replace(/<a /g, '<a class="text-[#2aabee] underline" ');
  } else {
    // MarkdownV2 mode - convert to HTML then sanitize
    formatted = escapeHtml(formatted);
    
    // Bold: *text* or **text**
    formatted = formatted.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
    formatted = formatted.replace(/\*([^*]+)\*/g, "<b>$1</b>");
    
    // Italic: _text_ or __text__
    formatted = formatted.replace(/__([^_]+)__/g, "<i>$1</i>");
    formatted = formatted.replace(/_([^_]+)_/g, "<i>$1</i>");
    
    // Underline: (using ~~ for preview, though Telegram uses different syntax)
    formatted = formatted.replace(/~~([^~]+)~~/g, "<u>$1</u>");
    
    // Strikethrough: ~text~
    formatted = formatted.replace(/~([^~]+)~/g, "<s>$1</s>");
    
    // Code: `text`
    formatted = formatted.replace(/`([^`]+)`/g, '<code class="bg-[#0e1621] px-1 rounded">$1</code>');
    
    // Code block: ```text```
    formatted = formatted.replace(/```([^`]+)```/g, '<pre class="bg-[#0e1621] p-2 rounded my-1">$1</pre>');
    
    // Links: [text](url)
    formatted = formatted.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-[#2aabee] underline">$1</a>');
    
    // Final sanitization pass to ensure no malicious content
    formatted = DOMPurify.sanitize(formatted, TELEGRAM_HTML_CONFIG);
  }

  return formatted;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
