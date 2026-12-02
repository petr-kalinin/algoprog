type DotPosition = {node: Text, offset: number}

function hasFollowingText(node: Text, offset: number): boolean {
    if (/\S/.test(node.data.slice(offset + 1))) return true

    for (let sibling = node.nextSibling; sibling; sibling = sibling.nextSibling) {
        if ((sibling.nodeType === Node.ELEMENT_NODE || sibling.nodeType === Node.TEXT_NODE) &&
            /\S/.test(sibling.textContent ?? '')) return true
    }
    return false
}

export default function insertHoneypots(root: Element, honeypots: [string, string]): void {
    const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    const dots: DotPosition[] = []
    let node: Node | null

    while ((node = walker.nextNode())) {
        const text = node as Text
        if (text.parentElement?.closest('pre')) continue
        for (let offset = 0; offset < text.data.length; offset++) {
            if (text.data[offset] === '.' && /\s/.test(text.data[offset + 1] ?? '') &&
                hasFollowingText(text, offset)) {
                dots.push({node: text, offset})
                if (dots.length === 3) break
            }
        }
        if (dots.length === 3) break
    }

    for (const index of [1, 0]) {
        const dot = dots[index + 1]
        if (!dot) continue

        const span = root.ownerDocument.createElement('span')
        span.style.cssText = 'width: 1px; overflow: hidden; display: inline-block; height: 1px;'
        span.appendChild(root.ownerDocument.createTextNode(' ' + honeypots[index]))
        const tail = dot.node.splitText(dot.offset + 1)
        tail.parentNode!.insertBefore(span, tail)
    }
}
