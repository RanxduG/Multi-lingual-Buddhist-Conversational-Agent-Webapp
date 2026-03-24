import React, { useState, useEffect, useCallback } from 'react';
import './App.css';
import Sidebar from './components/Sidebar/Sidebar';
import ChatArea from './components/ChatArea/ChatArea';
import { api } from './services/api';

function App() {
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [backendError, setBackendError] = useState(false);

  // Fetch all conversations on mount
  const fetchConversations = useCallback(async () => {
    try {
      const data = await api.getConversations();
      setConversations(data);
      setBackendError(false);
    } catch {
      setBackendError(true);
    }
  }, []);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  // Create a new conversation and select it
  const handleNewChat = useCallback(async () => {
    try {
      const newConv = await api.createConversation();
      // New conversation goes to the top (it's the most recent)
      setConversations((prev) => [newConv, ...prev]);
      setActiveConversationId(newConv.id);
      setBackendError(false);
    } catch {
      setBackendError(true);
    }
  }, []);

  const handleSelectConversation = useCallback((id) => {
    setActiveConversationId(id);
  }, []);

  const handleDeleteConversation = useCallback(async (id) => {
    try {
      await api.deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeConversationId === id) {
        setActiveConversationId(null);
      }
    } catch (err) {
      console.error('Failed to delete conversation:', err.message);
    }
  }, [activeConversationId]);

  const handleRenameConversation = useCallback(async (id, newTitle) => {
    try {
      const updated = await api.updateConversation(id, newTitle);
      setConversations((prev) =>
        prev.map((c) => (c.id === id ? { ...c, title: updated.title } : c))
      );
    } catch (err) {
      console.error('Failed to rename conversation:', err.message);
    }
  }, []);

  // Called by ChatArea/useChat after streaming completes to keep sidebar in sync.
  // Moves the updated conversation to the top (most recent).
  const handleConversationUpdate = useCallback((updatedConv) => {
    setConversations((prev) => {
      const without = prev.filter((c) => c.id !== updatedConv.id);
      return [updatedConv, ...without];
    });
  }, []);

  return (
    <div className="app">
      <Sidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        isOpen={sidebarOpen}
        onNewChat={handleNewChat}
        onSelectConversation={handleSelectConversation}
        onDeleteConversation={handleDeleteConversation}
        onRenameConversation={handleRenameConversation}
        onToggleSidebar={() => setSidebarOpen((o) => !o)}
      />

      <ChatArea
        activeConversationId={activeConversationId}
        isOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen(true)}
        onConversationUpdate={handleConversationUpdate}
        backendError={backendError}
        onRetry={fetchConversations}
      />
    </div>
  );
}

export default App;
