import { useState, useEffect, useRef, useCallback } from 'react';
import { api, BASE_URL } from '../services/api';

export function useChat(conversationId, onConversationUpdate) {
  const [messages, setMessages] = useState([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [loadError, setLoadError] = useState(null);

  const abortControllerRef = useRef(null);
  const streamingContentRef = useRef('');

  // Load messages whenever the conversation changes
  useEffect(() => {
    if (!conversationId) {
      setMessages([]);
      setStreamingContent('');
      streamingContentRef.current = '';
      setIsStreaming(false);
      setLoadError(null);
      return;
    }
    loadMessages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  const loadMessages = useCallback(async () => {
    if (!conversationId) return;
    try {
      const conv = await api.getConversation(conversationId);
      setMessages(conv.messages || []);
      setLoadError(null);
    } catch (err) {
      setLoadError(err.message);
    }
  }, [conversationId]);

  const sendMessage = useCallback(
    async (text) => {
      if (!conversationId || isStreaming || !text.trim()) return;

      // Optimistically add user message to UI
      const tempUserMsg = {
        id: `temp-user-${Date.now()}`,
        role: 'user',
        content: text.trim(),
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, tempUserMsg]);
      setIsStreaming(true);
      setStreamingContent('');
      streamingContentRef.current = '';

      abortControllerRef.current = new AbortController();

      try {
        const response = await fetch(
          `${BASE_URL}/api/chat/${conversationId}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text.trim() }),
            signal: abortControllerRef.current.signal,
          }
        );

        if (!response.ok) {
          throw new Error(`Server error: ${response.status}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          // Keep the last incomplete line in the buffer
          buffer = lines.pop();

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            const raw = line.slice(6).trim();
            if (!raw) continue;
            try {
              const parsed = JSON.parse(raw);
              if (parsed.content) {
                streamingContentRef.current += parsed.content;
                setStreamingContent(streamingContentRef.current);
              }
              // parsed.done signals stream end — handled after loop exits
            } catch {
              // Ignore malformed chunks
            }
          }
        }

        // Stream completed — commit the assistant message
        const finalContent = streamingContentRef.current;
        if (finalContent) {
          const tempAssistantMsg = {
            id: `temp-assistant-${Date.now()}`,
            role: 'assistant',
            content: finalContent,
            timestamp: new Date().toISOString(),
          };
          setMessages((prev) => [...prev, tempAssistantMsg]);
        }
      } catch (err) {
        if (err.name === 'AbortError') {
          // User stopped generation — keep whatever was streamed
          const partial = streamingContentRef.current;
          if (partial) {
            setMessages((prev) => [
              ...prev,
              {
                id: `temp-assistant-stopped-${Date.now()}`,
                role: 'assistant',
                content: partial,
                timestamp: new Date().toISOString(),
              },
            ]);
          }
        } else {
          // Network or server error
          const errorMsg =
            "I'm unable to connect to the language model right now. Please check the server configuration.";
          setMessages((prev) => [
            ...prev,
            {
              id: `error-${Date.now()}`,
              role: 'assistant',
              content: errorMsg,
              timestamp: new Date().toISOString(),
            },
          ]);
        }
      } finally {
        setIsStreaming(false);
        setStreamingContent('');
        streamingContentRef.current = '';

        // Refresh conversation in sidebar (to update title and ordering)
        try {
          const updatedConv = await api.getConversation(conversationId);
          if (onConversationUpdate) {
            onConversationUpdate(updatedConv);
          }
          // Sync messages with what's saved in the DB (proper IDs)
          setMessages(updatedConv.messages || []);
        } catch {
          // Non-critical — UI already shows the messages
        }
      }
    },
    [conversationId, isStreaming, onConversationUpdate]
  );

  const stopGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }, []);

  return {
    messages,
    isStreaming,
    streamingContent,
    loadError,
    sendMessage,
    stopGeneration,
    reloadMessages: loadMessages,
  };
}
