import React, { useRef, useEffect, useState } from 'react';
import {
  PlusIcon,
  ChatBubbleIcon,
  TrashIcon,
  EditIcon,
  ChevronLeftIcon,
  CheckIcon,
} from '../Icons/Icons';
import { truncateText } from '../../utils/helpers';
import './Sidebar.css';

const SIDEBAR_WIDTH = 280;
const ANIM_DURATION = 300;

function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

// ---- Single conversation item ----
function ConvItem({
  conversation,
  isActive,
  onSelect,
  onDelete,
  onRename,
}) {
  const [hovered, setHovered] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(conversation.title);
  const inputRef = useRef(null);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  // Reset delete confirm when un-hovered
  useEffect(() => {
    if (!hovered) setConfirmDelete(false);
  }, [hovered]);

  function handleRenameSubmit() {
    const trimmed = editValue.trim();
    if (trimmed && trimmed !== conversation.title) {
      onRename(conversation.id, trimmed);
    }
    setEditing(false);
  }

  function handleRenameKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleRenameSubmit();
    }
    if (e.key === 'Escape') {
      setEditValue(conversation.title);
      setEditing(false);
    }
  }

  function handleDeleteClick(e) {
    e.stopPropagation();
    if (confirmDelete) {
      onDelete(conversation.id);
    } else {
      setConfirmDelete(true);
    }
  }

  function handleEditClick(e) {
    e.stopPropagation();
    setEditValue(conversation.title);
    setEditing(true);
  }

  return (
    <li
      className={`conv-item ${isActive ? 'conv-item--active' : ''} ${confirmDelete ? 'conv-item--confirm' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => !editing && onSelect(conversation.id)}
      aria-current={isActive ? 'page' : undefined}
    >
      {confirmDelete ? (
        // Inline delete confirmation
        <div className="conv-item__confirm">
          <span className="conv-item__confirm-text">Delete?</span>
          <button
            className="conv-item__confirm-btn conv-item__confirm-btn--yes"
            onClick={handleDeleteClick}
            title="Confirm delete"
            aria-label="Confirm delete"
          >
            <TrashIcon size={14} />
          </button>
          <button
            className="conv-item__confirm-btn conv-item__confirm-btn--no"
            onClick={(e) => { e.stopPropagation(); setConfirmDelete(false); }}
            title="Cancel"
            aria-label="Cancel delete"
          >
            <CheckIcon size={14} />
          </button>
        </div>
      ) : editing ? (
        // Inline rename input
        <div className="conv-item__edit" onClick={(e) => e.stopPropagation()}>
          <input
            ref={inputRef}
            className="conv-item__edit-input"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onKeyDown={handleRenameKeyDown}
            onBlur={handleRenameSubmit}
            maxLength={80}
            aria-label="Rename conversation"
          />
        </div>
      ) : (
        // Normal state
        <>
          <ChatBubbleIcon size={14} className="conv-item__icon" />
          <span className="conv-item__title" title={conversation.title}>
            {truncateText(conversation.title, 32)}
          </span>
          <div className={`conv-item__actions ${hovered || isActive ? 'conv-item__actions--visible' : ''}`}>
            <button
              className="conv-item__action-btn"
              onClick={handleEditClick}
              title="Rename"
              aria-label="Rename conversation"
            >
              <EditIcon size={14} />
            </button>
            <button
              className="conv-item__action-btn conv-item__action-btn--danger"
              onClick={handleDeleteClick}
              title="Delete"
              aria-label="Delete conversation"
            >
              <TrashIcon size={14} />
            </button>
          </div>
        </>
      )}
    </li>
  );
}

// ---- Sidebar ----
function Sidebar({
  conversations,
  activeConversationId,
  isOpen,
  onNewChat,
  onSelectConversation,
  onDeleteConversation,
  onRenameConversation,
  onToggleSidebar,
}) {
  const sidebarRef = useRef(null);
  const animFrameRef = useRef(null);
  const currentWidthRef = useRef(isOpen ? SIDEBAR_WIDTH : 0);

  // Animate sidebar width on isOpen change
  useEffect(() => {
    const targetWidth = isOpen ? SIDEBAR_WIDTH : 0;
    const startWidth = currentWidthRef.current;

    if (startWidth === targetWidth) return;

    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);

    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / ANIM_DURATION, 1);
      const eased = easeInOut(t);
      const width = startWidth + (targetWidth - startWidth) * eased;
      currentWidthRef.current = width;

      if (sidebarRef.current) {
        sidebarRef.current.style.width = `${width}px`;
        sidebarRef.current.style.minWidth = `${width}px`;
        // Hide overflow during collapse
        sidebarRef.current.style.overflow = t < 1 ? 'hidden' : '';
      }

      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      } else {
        currentWidthRef.current = targetWidth;
        if (sidebarRef.current) {
          sidebarRef.current.style.overflow = '';
        }
      }
    }

    animFrameRef.current = requestAnimationFrame(step);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isOpen]);

  // Set initial width without animation
  useEffect(() => {
    if (sidebarRef.current) {
      const w = isOpen ? SIDEBAR_WIDTH : 0;
      sidebarRef.current.style.width = `${w}px`;
      sidebarRef.current.style.minWidth = `${w}px`;
      currentWidthRef.current = w;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <aside
      ref={sidebarRef}
      className="sidebar"
      aria-label="Conversation sidebar"
    >
      <div className="sidebar__inner">
        {/* Header */}
        <div className="sidebar__header">
          <span className="sidebar__logo">
            Sinhala Buddhist<br />Conversational Agent
          </span>
          <button
            className="sidebar__collapse-btn"
            onClick={onToggleSidebar}
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
          >
            <ChevronLeftIcon size={18} />
          </button>
        </div>

        {/* New Chat Button */}
        <div className="sidebar__new-chat">
          <button
            className="new-chat-btn"
            onClick={onNewChat}
            aria-label="Start a new conversation"
          >
            <PlusIcon size={16} />
            <span>New Chat</span>
          </button>
        </div>

        {/* Conversation List */}
        <nav className="sidebar__nav" aria-label="Conversations">
          {conversations.length === 0 ? (
            <p className="sidebar__empty">No conversations yet</p>
          ) : (
            <ul className="conv-list">
              {conversations.map((conv) => (
                <ConvItem
                  key={conv.id}
                  conversation={conv}
                  isActive={conv.id === activeConversationId}
                  onSelect={onSelectConversation}
                  onDelete={onDeleteConversation}
                  onRename={onRenameConversation}
                />
              ))}
            </ul>
          )}
        </nav>
      </div>
    </aside>
  );
}

export default Sidebar;
