/**
 * Copies text to the clipboard, falling back safely if Clipboard API is unavailable.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback
  }

  try {
    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'fixed';
    temp.style.top = '-9999px';
    temp.style.left = '-9999px';
    temp.style.fontSize = '16px';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.focus({ preventScroll: true });
    temp.setSelectionRange(0, temp.value.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(temp);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Focuses a textarea without jumping scroll position and selects all of its text.
 */
export function selectAllInTextarea(el: HTMLTextAreaElement | null): boolean {
  if (!el) return false;
  el.focus({ preventScroll: true });
  el.setSelectionRange(0, el.value.length);
  return true;
}

/**
 * Highlights all rendered content inside an element (used for rich block selection).
 */
export function selectAllInElement(container: HTMLElement | null): boolean {
  if (!container || typeof window === 'undefined') return false;
  const sel = window.getSelection();
  if (!sel) return false;
  const range = document.createRange();
  range.selectNodeContents(container);
  sel.removeAllRanges();
  sel.addRange(range);
  return true;
}
