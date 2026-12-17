"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useState } from "react";
import Sidebar, { type Conversation } from "@/components/Sidebar";

const STORAGE_KEY = "ai-studio-conversations";

export default function Home() {
  const [input, setInput] = useState("");
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editedText, setEditedText] = useState("");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const {
    messages,
    setMessages,
    sendMessage,
    status,
    stop,
    regenerate,
    error,
  } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
    }),
  });

  // Load saved conversations when the app opens
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        setConversations(JSON.parse(saved));
      }
    } catch (error) {
      console.error("Could not load conversations:", error);
    }

    setHydrated(true);
  }, []);

  // Load and apply saved theme
  useEffect(() => {
    const savedTheme = localStorage.getItem("ai-chat-theme");

    if (savedTheme === "light" || savedTheme === "dark") {
      setTheme(savedTheme);
      document.documentElement.setAttribute("data-theme", savedTheme);
    } else {
      document.documentElement.setAttribute("data-theme", "dark");
    }
  }, []);

  // Save conversations whenever messages change
  useEffect(() => {
    if (!hydrated || !activeId || messages.length === 0) return;

    const firstUserMessage = messages.find(
      (message) => message.role === "user"
    );

    const firstText = firstUserMessage?.parts.find(
      (part) => part.type === "text"
    );

    const generatedTitle =
      firstText?.type === "text"
        ? firstText.text.slice(0, 35)
        : "New Conversation";

    setConversations((previous) => {
      const existing = previous.find((chat) => chat.id === activeId);

      const updatedChat: Conversation = {
        id: activeId,
        title: existing?.title ?? generatedTitle,
        messages: messages,
        updatedAt: Date.now(),
      };

      const updated = existing
        ? previous.map((chat) =>
            chat.id === activeId ? updatedChat : chat
          )
        : [updatedChat, ...previous];

      const sorted = updated.sort(
        (a, b) => b.updatedAt - a.updatedAt
      );

      localStorage.setItem(STORAGE_KEY, JSON.stringify(sorted));

      return sorted;
    });
  }, [messages, activeId, hydrated]);

  // Submit a message
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!input.trim() || status !== "ready") return;

    if (!activeId) {
      setActiveId(crypto.randomUUID());
    }

    sendMessage({ text: input });
    setInput("");
  }

  // Create a new chat
  function handleNewChat() {
    stop();
    setActiveId("");
    setMessages([]);
    setInput("");
  }

  // Edit a previous message
  function handleEditMessage(messageId: string, newText: string) {
    if (!newText.trim()) return;

    const messageIndex = messages.findIndex(
      (message) => message.id === messageId
    );

    if (messageIndex === -1) return;

    const updatedMessages = messages.slice(0, messageIndex);

    setMessages(updatedMessages);
    setEditingMessageId(null);
    setEditedText("");

    sendMessage({ text: newText.trim() });
  }

  // Switch theme
  function toggleTheme() {
    const newTheme = theme === "dark" ? "light" : "dark";

    setTheme(newTheme);
    localStorage.setItem("ai-chat-theme", newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
  }

  // Export conversation
  function handleExportChat() {
    if (messages.length === 0) {
      alert("There is no conversation to export.");
      return;
    }

    const chatText = messages
      .map((message) => {
        const role = message.role === "user" ? "You" : "AI Assistant";

        const content = message.parts
          .map((part) => (part.type === "text" ? part.text : ""))
          .join("\n");

        return `${role}:\n${content}`;
      })
      .join("\n\n----------------------\n\n");

    const blob = new Blob([chatText], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "my-ai-conversation.txt";
    link.click();

    URL.revokeObjectURL(url);
  }

  // Select a saved conversation
  function handleSelectChat(id: string) {
    const selected = conversations.find((chat) => chat.id === id);

    if (!selected) return;

    stop();
    setActiveId(id);
    setMessages(selected.messages);
    setInput("");
  }

  // Rename a conversation
  function handleRenameChat(id: string, newTitle: string) {
    setConversations((previous) => {
      const updated = previous.map((chat) =>
        chat.id === id
          ? { ...chat, title: newTitle }
          : chat
      );

      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

      return updated;
    });
  }

  // Delete a conversation
  function handleDeleteChat(id: string) {
    setConversations((previous) => {
      const updated = previous.filter((chat) => chat.id !== id);

      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

      return updated;
    });

    // Clear the chat if it is currently open
    if (activeId === id) {
      stop();
      setMessages([]);
      setActiveId("");
    }
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-gray-950 text-white">

      <Sidebar
        conversations={conversations}
        activeId={activeId}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onRenameChat={handleRenameChat}
        onDeleteChat={handleDeleteChat}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden">

        {/* Header */}
        <header className="shrink-0 px-3 py-4 md:p-5 border-b border-gray-800 flex items-center justify-between gap-2 md:justify-center relative">

          {/* Mobile sidebar button */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="shrink-0 md:hidden text-2xl"
            aria-label="Open sidebar"
          >
            ☰
          </button>

          {/* App title */}
          <div className="flex-1 min-w-0 text-center">
            <h1 className="text-base sm:text-xl md:text-2xl font-bold"> 
              AI Chat Assistant
            </h1>

            <p className="text-gray-400 text-xs md:text-sm">
  Your personal AI assistant
</p>
          </div>

          {/* Theme toggle and Export button */}
          <div className="shrink-0 flex items-center gap-2 md:absolute md:right-5 md:gap-3">

            <button
              onClick={toggleTheme}
              className="text-xl hover:scale-110 transition"
              title="Switch theme"
              aria-label="Switch theme"
            >
              {theme === "dark" ? "☀️" : "🌙"}
            </button>

            <button
              onClick={handleExportChat}
              className="text-sm bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded-lg transition"
            >
              ↓ Export
            </button>

          </div>

        </header>

        {/* Chat messages */}
        <section
          aria-label="Chat conversation"
          aria-live="polite"
          aria-relevant="additions text"
          className="flex-1 min-h-0 overflow-y-auto w-full max-w-3xl mx-auto p-5 space-y-5"
        >

          {messages.length === 0 && (
            <div className="text-center mt-32">
              <h2 className="text-3xl font-bold mb-3">
                How can I help you?
              </h2>

              <p className="text-gray-400">
                Start a conversation with your AI assistant.
              </p>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`p-4 rounded-xl max-w-[85%] ${
                message.role === "user"
                  ? "bg-blue-600 ml-auto"
                  : "bg-gray-800 mr-auto"
              }`}
            >

              <p className="text-xs font-semibold mb-2 opacity-70">
                {message.role === "user" ? "You" : "AI Assistant"}
              </p>

              {/* Edit message */}
              {editingMessageId === message.id ? (
                <div className="mt-3">

                  <textarea
                    value={editedText}
                    onChange={(e) => setEditedText(e.target.value)}
                    className="w-full p-3 rounded-lg bg-gray-900 border border-gray-700 text-white outline-none focus:border-blue-500"
                    rows={4}
                    aria-label="Edit your message"
                  />

                  <div className="flex gap-3 mt-3">

                    <button
                      onClick={() =>
                        handleEditMessage(message.id, editedText)
                      }
                      className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm"
                    >
                      Save & Send
                    </button>

                    <button
                      onClick={() => {
                        setEditingMessageId(null);
                        setEditedText("");
                      }}
                      className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg text-sm"
                    >
                      Cancel
                    </button>

                  </div>
                </div>
              ) : (

                /* Markdown message rendering */
                message.parts.map((part, index) => {
  // Display normal text and Markdown
  if (part.type === "text") {
    return (
      <div
  key={index}
  className="prose prose-invert max-w-none"
>
  <div className="ai-response">
  <ReactMarkdown remarkPlugins={[remarkGfm]}>
    {part.text}
  </ReactMarkdown>
</div>
</div>
    );
  }

  // Display calculator tool activity
  if (part.type === "tool-calculator") {
  const isPending =
    part.state === "input-streaming" ||
    part.state === "input-available";

  const output =
    part.state === "output-available"
      ? part.output as {
          success: boolean;
          result?: number;
          error?: string;
        }
      : null;

  const isFailed =
    part.state === "output-error" ||
    (output !== null && output.success === false);

  const isSuccessful =
    output !== null && output.success === true;

  return (
    <div
      key={index}
      className="mt-4 p-4 rounded-xl border border-gray-700 bg-gray-900 max-w-md"
    >
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xl">🧮</span>
        <h3 className="font-semibold">Calculator</h3>
      </div>

      {isPending && (
        <p className="text-yellow-400">
          ⏳ Calculating...
        </p>
      )}

      {isSuccessful && (
        <div>
          <p className="text-green-400 font-semibold">
            ✅ Calculation successful
          </p>

          <p className="text-white text-xl font-bold mt-2">
            Result: {output.result}
          </p>
        </div>
      )}

      {isFailed && (
        <p className="text-red-400">
          ❌ Calculation failed.
          {output?.error || "Please try again."}
        </p>
      )}
    </div>
  );
}

  return null;
})
              )}

              {/* Edit button for user messages */}
              {message.role === "user" && (
                <button
                  onClick={() => {
                    const text = message.parts
                      .map((part) =>
                        part.type === "text" ? part.text : ""
                      )
                      .join("\n");

                    setEditingMessageId(message.id);
                    setEditedText(text);
                  }}
                  className="mt-3 text-sm text-gray-300 hover:text-white transition"
                >
                  ✏️ Edit
                </button>
              )}

              {/* Copy button for assistant messages */}
              {message.role === "assistant" && (
                <button
                  onClick={async () => {
                    const textToCopy = message.parts
                      .map((part) =>
                        part.type === "text" ? part.text : ""
                      )
                      .join("\n");

                    try {
                      await navigator.clipboard.writeText(textToCopy);
                      setCopiedMessageId(message.id);

                      setTimeout(() => {
                        setCopiedMessageId(null);
                      }, 2000);
                    } catch (error) {
                      console.error("Could not copy message:", error);
                    }
                  }}
                  className="mt-3 text-sm text-gray-400 hover:text-white transition"
                >
                  {copiedMessageId === message.id ? "✓ Copied!" : "📋 Copy"}
                </button>
              )}

              {/* Regenerate response */}
              {message.role === "assistant" &&
                message.id === messages[messages.length - 1]?.id &&
                status === "ready" && (
                  <button
                    onClick={() => regenerate()}
                    className="mt-4 text-sm text-blue-400 hover:text-blue-300 transition"
                  >
                    ↻ Regenerate response
                  </button>
                )}

            </div>
          ))}

          {/* Screen-reader announcement */}
          <p className="sr-only" role="status" aria-live="polite">
            {status === "submitted"
              ? "Preparing response."
              : status === "streaming"
                ? "AI is responding."
                : ""}
          </p>

          {status === "submitted" && (
            <p className="text-gray-400" aria-hidden="true">
              Preparing response...
            </p>
          )}

          {status === "streaming" && (
            <p className="text-gray-400" aria-hidden="true">
              AI is responding...
            </p>
          )}

          {/* Error message and retry button */}
          {error && (
            <div
              role="alert"
              className="bg-red-900/40 border border-red-700 p-4 rounded-lg mt-4"
            >
              <p className="text-red-300 font-medium">
                Something went wrong.
              </p>

              <p className="text-sm text-red-200 mt-1">
                {error.message ||
                  "Please check your connection and try again."}
              </p>

              <button
                onClick={() => regenerate()}
                className="mt-3 bg-red-700 hover:bg-red-600 px-4 py-2 rounded-lg text-sm transition"
              >
                ↻ Try again
              </button>
            </div>
          )}

        </section>

        {/* Message input */}
        <footer className="shrink-0 p-5 border-t border-gray-800">

          <form
            onSubmit={handleSubmit}
            className="max-w-3xl mx-auto flex gap-3"
          >

            <input
  id="chat-input"
  name="message"
  value={input}
  onChange={(e) => setInput(e.target.value)}
  placeholder="Ask me anything..."
  aria-label="Type your message"
  className="flex-1 min-w-0 bg-gray-800 rounded-xl px-4 py-3 outline-none"
/>

            {status === "streaming" || status === "submitted" ? (
              <button
                type="button"
                onClick={stop}
                className="bg-red-600 px-5 rounded-xl"
              >
                Stop
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim() || status !== "ready"}
                className="bg-blue-600 px-5 rounded-xl disabled:opacity-50"
              >
                Send
              </button>
            )}

          </form>

        </footer>

      </main>
    </div>
  );
}