"use client";

import { useState } from "react";

export type Conversation = {
  id: string;
  title: string;
  messages: any[];
  updatedAt: number;
};

type SidebarProps = {
  conversations: Conversation[];
  activeId: string;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
  onRenameChat?: (id: string, title: string) => void;
  onDeleteChat?: (id: string) => void;
  isOpen: boolean;
  onClose: () => void;
};

export default function Sidebar({
  conversations,
  activeId,
  onNewChat,
  onSelectChat,
  onRenameChat,
  onDeleteChat,
  isOpen,
  onClose,
}: SidebarProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");

  function startRename(id: string, title: string) {
    setEditingId(id);
    setEditTitle(title);
  }

  function saveRename(id: string) {
    if (!editTitle.trim()) return;

    onRenameChat?.(id, editTitle.trim());
    setEditingId(null);
    setEditTitle("");
  }

  function deleteChat(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this conversation?"
    );

    if (confirmed) {
      onDeleteChat?.(id);
    }
  }

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed md:static inset-y-0 left-0 z-50
          w-72 min-h-screen bg-gray-900
          border-r border-gray-800 text-white
          flex flex-col p-5
          transform transition-transform duration-300
          ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}
      >
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">AI Studio</h1>
            <p className="text-gray-400 text-sm mt-1">
              Your intelligent assistant
            </p>
          </div>

          <button
            onClick={onClose}
            className="md:hidden text-gray-400 text-xl"
            aria-label="Close sidebar"
          >
            ×
          </button>
        </div>

        {/* New Chat */}
        <button
          onClick={() => {
            onNewChat();
            onClose();
          }}
          className="w-full bg-blue-600 hover:bg-blue-700 transition rounded-xl py-3 font-semibold mb-8"
        >
          + New Chat
        </button>

        {/* Conversations */}
        <div className="flex-1 overflow-y-auto">
          <h2 className="text-gray-400 text-xs uppercase tracking-wider mb-4">
            Recent Conversations
          </h2>

          <div className="space-y-3">
            {conversations.length === 0 ? (
              <p className="text-gray-500 text-sm">
                No conversations yet.
              </p>
            ) : (
              conversations.map((chat) => (
                <div
                  key={chat.id}
                  className={`rounded-lg p-2 ${
                    activeId === chat.id
                      ? "bg-gray-700"
                      : "hover:bg-gray-800"
                  }`}
                >
                  {editingId === chat.id ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        saveRename(chat.id);
                      }}
                      className="space-y-2"
                    >
                      <input
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        autoFocus
                        className="w-full bg-gray-950 border border-gray-600 rounded px-2 py-1 text-sm outline-none"
                      />

                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="text-xs text-green-400"
                        >
                          Save
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="text-xs text-gray-400"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <button
                        onClick={() => {
                          onSelectChat(chat.id);
                          onClose();
                        }}
                        className="w-full text-left text-sm truncate"
                      >
                        💬 {chat.title}
                      </button>

                      <div className="flex gap-4 mt-2 text-xs">
                        <button
                          onClick={() =>
                            startRename(chat.id, chat.title)
                          }
                          className="text-blue-400 hover:text-blue-300"
                        >
                          ✏️ Rename
                        </button>

                        <button
                          onClick={() => deleteChat(chat.id)}
                          className="text-red-400 hover:text-red-300"
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-800 pt-5">
          <button className="w-full text-left text-gray-300 hover:text-white py-2">
            ⚙ Settings
          </button>

          <div className="mt-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-bold">
              I
            </div>

            <div>
              <p className="font-semibold text-sm">Inioluwa</p>
              <p className="text-xs text-gray-400">
                Personal Account
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}