def truncate_title(text: str, max_length: int = 50) -> str:
    """Truncate text to max_length characters for use as a conversation title."""
    text = text.strip()
    if not text:
        return "New Chat"
    if len(text) <= max_length:
        return text
    # Truncate and add ellipsis, avoiding cutting mid-word where possible
    truncated = text[:max_length - 3].rstrip()
    return truncated + "..."
