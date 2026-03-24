import React, { useState, useEffect, useRef } from 'react';
import { ChevronRightIcon, RetryIcon } from '../Icons/Icons';
import MessageBubble from '../MessageBubble/MessageBubble';
import InputBar from '../InputBar/InputBar';
import { useChat } from '../../hooks/useChat';
import './ChatArea.css';

const APP_NAME = process.env.REACT_APP_APP_NAME || 'Sinhala Buddhist Conversational Agent';

function ChatArea({
  activeConversationId,
  isOpen,
  onToggleSidebar,
  onConversationUpdate,
  backendError,
  onRetry,
}) {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);

  const {
    messages,
    isStreaming,
    streamingContent,
    loadError,
    sendMessage,
    stopGeneration,
  } = useChat(activeConversationId, onConversationUpdate);

  // Scroll to bottom when messages or streaming content changes
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, streamingContent]);

  // Clear input after send (done here so the hook stays pure)
  async function handleSend() {
    if (!inputText.trim() || isStreaming) return;
    const text = inputText;
    setInputText('');
    await sendMessage(text);
  }

  const hasConversation = !!activeConversationId;
  const hasMessages = messages.length > 0;

  return (
    <div className="chat-area">
      {/* Sidebar expand button (visible only when sidebar is collapsed) */}
      {!isOpen && (
        <button
          className="chat-area__expand-btn"
          onClick={onToggleSidebar}
          title="Open sidebar"
          aria-label="Open sidebar"
        >
          <ChevronRightIcon size={18} />
        </button>
      )}

      {/* Backend error banner */}
      {backendError && (
        <div className="chat-area__error-banner" role="alert">
          <span>Unable to connect to the server</span>
          <button
            className="chat-area__retry-btn"
            onClick={onRetry}
            aria-label="Retry connection"
            title="Retry"
          >
            <RetryIcon size={14} />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Load error for specific conversation */}
      {loadError && hasConversation && (
        <div className="chat-area__error-banner" role="alert">
          <span>Failed to load conversation</span>
        </div>
      )}

      {/* Empty state (no conversation selected) */}
      {!hasConversation && (
        <div className="chat-area__empty-state">
          <div className="chat-area__empty-content">
            <h1 className="chat-area__empty-title">{APP_NAME}</h1>
            <p className="chat-area__empty-subtitle">
              Ask questions about Buddhist teachings and philosophy
            </p>
          </div>
        </div>
      )}

      {/* Conversation view */}
      {hasConversation && (
        <>
          {/* Messages scroll area */}
          <div
            className="chat-area__messages"
            ref={messagesContainerRef}
            aria-live="polite"
            aria-label="Conversation messages"
          >
            <div className="chat-area__messages-inner">
              {!hasMessages && !isStreaming && (
                <div className="chat-area__conversation-empty">
                  <p>Start the conversation by sending a message below.</p>
                </div>
              )}

              {/* Confirmed messages */}
              {messages.map((msg) => (
                <MessageBubble
                  key={msg.id}
                  message={msg}
                  isStreaming={false}
                />
              ))}

              {/* Streaming assistant message */}
              {isStreaming && (
                <MessageBubble
                  key="streaming"
                  message={{
                    id: 'streaming',
                    role: 'assistant',
                    content: streamingContent,
                    timestamp: new Date().toISOString(),
                  }}
                  isStreaming={true}
                />
              )}

              {/* Scroll anchor */}
              <div ref={messagesEndRef} className="chat-area__scroll-anchor" />
            </div>
          </div>

          {/* Input bar */}
          <InputBar
            value={inputText}
            onChange={setInputText}
            onSend={handleSend}
            onStop={stopGeneration}
            isStreaming={isStreaming}
            disabled={!hasConversation}
          />
        </>
      )}
    </div>
  );
}

export default ChatArea;
