import React, { useRef, useEffect, useCallback } from 'react';
import { SendIcon, StopIcon } from '../Icons/Icons';
import './InputBar.css';

const MIN_ROWS_HEIGHT = 24; // approx 1 row in px
const MAX_HEIGHT = 144;      // approx 6 rows

function InputBar({ value, onChange, onSend, onStop, isStreaming, disabled }) {
  const textareaRef = useRef(null);

  // Auto-resize textarea
  const resize = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, MAX_HEIGHT) + 'px';
  }, []);

  useEffect(() => {
    resize();
  }, [value, resize]);

  // Focus textarea on mount
  useEffect(() => {
    if (textareaRef.current && !disabled) {
      textareaRef.current.focus();
    }
  }, [disabled]);

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isStreaming && value.trim()) {
        onSend();
      }
    }
  }

  function handleChange(e) {
    onChange(e.target.value);
  }

  const canSend = !isStreaming && value.trim().length > 0;

  return (
    <div className="input-bar-wrapper">
      <div className={`input-bar ${isStreaming ? 'input-bar--streaming' : ''}`}>
        <textarea
          ref={textareaRef}
          className="input-bar__textarea"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Ask about Buddhist teachings..."
          rows={1}
          disabled={disabled && !isStreaming}
          aria-label="Message input"
          aria-multiline="true"
        />

        <button
          className={`input-bar__send-btn ${isStreaming ? 'input-bar__send-btn--stop' : ''} ${canSend && !isStreaming ? 'input-bar__send-btn--active' : ''}`}
          onClick={isStreaming ? onStop : onSend}
          disabled={!isStreaming && !canSend}
          aria-label={isStreaming ? 'Stop generation' : 'Send message'}
          title={isStreaming ? 'Stop generation' : 'Send message'}
        >
          {isStreaming ? <StopIcon size={16} /> : <SendIcon size={16} />}
        </button>
      </div>
      <p className="input-bar__hint">
        Press Enter to send &middot; Shift+Enter for a new line
      </p>
    </div>
  );
}

export default InputBar;
