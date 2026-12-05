"use client";
import { useState, useEffect } from "react";

export default function Home() {
  const [messages, setMessages] = useState([
    { role: "bot", text: "Hello! I am your AI Assistant. How can I help you today?" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("chat_history");
    if (saved) setMessages(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("chat_history", JSON.stringify(messages));
  }, [messages]);

  const clearChat = () => {
    const reset = [{ role: "bot", text: "Chat cleared! Ask me anything." }];
    setMessages(reset);
    localStorage.setItem("chat_history", JSON.stringify(reset));
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const currentInput = input;
    setMessages((prev) => [...prev, { role: "user", text: currentInput }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: currentInput }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: data.reply || "Sorry, I couldn't generate a response." },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: "Network error. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex flex-col transition-colors ${darkMode ? "bg-gray-950 text-white" : "bg-gray-100 text-gray-900"}`}>
      <header className={`p-4 border-b ${darkMode ? "border-gray-800 bg-gray-900" : "border-gray-300 bg-white"}`}>
        <div className="max-w-3xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-green-500"></span>
            <h1 className="text-lg font-bold">AI Chat Bot</h1>
          </div>
          <div className="flex gap-2">
            <button
              onClick={clearChat}
              className="px-3 py-1.5 rounded-lg bg-red-600/20 text-red-400 hover:bg-red-600/30 text-sm font-medium"
            >
              Clear History
            </button>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
            >
              {darkMode ? "☀️ Light" : "🌙 Dark"}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 space-y-4 max-w-3xl w-full mx-auto">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[80%] px-4 py-3 rounded-2xl whitespace-pre-wrap text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-blue-600 text-white rounded-br-none"
                  : darkMode
                  ? "bg-gray-800 text-gray-100 rounded-bl-none"
                  : "bg-white text-gray-800 shadow rounded-bl-none"
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className={`px-4 py-2 rounded-2xl text-sm animate-pulse ${darkMode ? "bg-gray-800 text-gray-400" : "bg-white text-gray-500 shadow"}`}>
              AI is thinking...
            </div>
          </div>
        )}
      </main>

      <form
        onSubmit={sendMessage}
        className={`p-4 border-t ${darkMode ? "border-gray-800 bg-gray-900" : "border-gray-300 bg-white"}`}
      >
        <div className="max-w-3xl mx-auto flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me anything..."
            className={`flex-1 px-4 py-3 rounded-xl border outline-none text-sm ${
              darkMode
                ? "bg-gray-800 border-gray-700 text-white focus:border-blue-500"
                : "bg-gray-50 border-gray-300 text-black focus:border-blue-500"
            }`}
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-sm font-semibold transition"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  );
}