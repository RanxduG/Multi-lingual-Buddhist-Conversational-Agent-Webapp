import React, { useState, useEffect, useRef } from 'react';
import { BotIcon, UserIcon, CopyIcon, CheckIcon } from '../Icons/Icons';
import './MessageBubble.css';

function MessageBubble({ message, isStreaming = false }) {
  const { role, content } = message;
  const isAssistant = role === 'assistant';

  const [copied, setCopied] = useState(false);
  const [visible, setVisible] = useState(false);
  const bubbleRef = useRef(null);
  const copyTimerRef = useRef(null);

  // Mount animation — trigger on first render
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setVisible(true);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  // JS-powered mount animation (fade + slide up)
  useEffect(() => {
    if (!visible || !bubbleRef.current) return;
    const el = bubbleRef.current;
    const startTime = performance.now();
    const duration = 200;

    function frame(now) {
      const t = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 2);
      el.style.opacity = eased;
      el.style.transform = `translateY(${(1 - eased) * 8}px)`;
      if (t < 1) requestAnimationFrame(frame);
      else {
        el.style.opacity = '';
        el.style.transform = '';
      }
    }

    requestAnimationFrame(frame);
  }, [visible]);

  function handleCopy() {
    if (!content) return;
    navigator.clipboard.writeText(content).then(() => {
      setCopied(true);
      clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    });
  }

  useEffect(() => {
    return () => clearTimeout(copyTimerRef.current);
  }, []);

  return (
    <div
      ref={bubbleRef}
      className={`message-row ${isAssistant ? 'message-row--assistant' : 'message-row--user'}`}
      style={{ opacity: 0 }}
    >
      {isAssistant && (
        <div className="message-avatar message-avatar--bot" aria-label="Assistant">
          <BotIcon size={16} />
        </div>
      )}

      <div className="message-bubble-wrap">
        <div className={`message-bubble ${isAssistant ? 'message-bubble--assistant' : 'message-bubble--user'}`}>
          <p className="message-text">
            {content}
            {isStreaming && <span className="streaming-cursor" aria-hidden="true">&#x258A;</span>}
          </p>
        </div>

        <button
          className={`copy-btn ${copied ? 'copy-btn--copied' : ''}`}
          onClick={handleCopy}
          title={copied ? 'Copied!' : 'Copy'}
          aria-label={copied ? 'Copied to clipboard' : 'Copy message'}
        >
          {copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
        </button>
      </div>

      {!isAssistant && (
        <div className="message-avatar message-avatar--user" aria-label="You">
          <UserIcon size={16} />
        </div>
      )}
    </div>
  );
}

export default MessageBubble;
