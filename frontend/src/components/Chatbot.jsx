import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Check, Plus, Send, Trash2, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { decideReply, OFFERS_RE } from "../lib/chatbotEngine";
import { money, pizzaSizeLabel } from "../lib/format";
import { api } from "../lib/api";
import "../styles/chatbot.css";

const AVATAR = "/images/chatbot/cravely-ai-avatar.jpg";

export default function Chatbot() {
  const { cart, addItem, setDrawerOpen } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [addedKey, setAddedKey] = useState(null);
  const [addingKey, setAddingKey] = useState(null);
  const [messages, setMessages] = useState(() => {
    try {
      const raw = localStorage.getItem("cravely_chat_messages_v2");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) {
          return parsed.slice(-50);
        }
      }
    } catch {
      // ignore
    }
    return [{ id: `welcome-${crypto.randomUUID()}`, role: "bot", ...decideReply("hello", {}) }];
  });

  const addedTimerRef = useRef(null);
  const messagesRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const node = messagesRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, typing, open]);

  useEffect(() => {
    try {
      localStorage.setItem("cravely_chat_messages_v2", JSON.stringify(messages.slice(-50)));
    } catch {
      // ignore
    }
  }, [messages]);

  useEffect(() => {
    if (!open) return;
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 120);
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(
    () => () => {
      clearTimeout(addedTimerRef.current);
    },
    []
  );

  function nextId(prefix) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  function sendMessage(rawText) {
    const text = String(rawText || "").trim();
    if (!text || typing) return;

    const userMessage = { id: nextId("user"), role: "user", text };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setTyping(true);

    const context = {
      signedIn: Boolean(user),
      userName: user?.name || "",
      cartCount: cart?.itemCount || 0,
      cartSubtotal: cart?.subtotal || 0,
    };

    const history = messages
      .slice(-50)
      .map((m) => ({ role: m.role === "user" ? "user" : "assistant", content: m.text }))
      .filter((m) => m.content);

    (async () => {
      let aiReply = null;
      try {
        const response = await api.post("/api/chat", { message: text, context, history });
        if (response?.success && response.reply) aiReply = response.reply;
      } catch {
        aiReply = null;
      }

      const localReply = decideReply(text, context);
      const isOfferQuery = OFFERS_RE.test(
        String(text || "")
          .toLowerCase()
          .replace(/[^a-z0-9\s]/g, " ")
          .replace(/\s+/g, " ")
          .trim()
      );

      if (aiReply && !isOfferQuery) {
        setMessages((prev) => [
          ...prev,
          {
            id: nextId("bot"),
            role: "bot",
            text: aiReply,
            items: localReply.items,
            chips: localReply.chips || ["Popular picks", "Delivery info", "Track my order", "Contact info"],
          },
        ]);
        setTyping(false);
        return;
      }

      const reply = localReply;
      setMessages((prev) => [
        ...prev,
        { id: nextId("bot"), role: "bot", ...reply },
      ]);
      setTyping(false);
    })();
  }

  function clearChat() {
    setMessages([{ id: nextId("welcome"), role: "bot", ...decideReply("hello", {}) }]);
  }

  async function handleAdd(item, key) {
    if (addingKey) return;
    setAddingKey(key);
    try {
      await addItem(item, { quantity: 1 });
      setAddedKey(key);
      clearTimeout(addedTimerRef.current);
      addedTimerRef.current = setTimeout(() => {
        setAddedKey((current) => (current === key ? null : current));
      }, 1600);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: nextId("bot"),
          role: "bot",
          text: "Sorry, item cart mein add nahi hua. Dobara try karo.",
          chips: ["Popular picks", "Contact info"],
        },
      ]);
    } finally {
      setAddingKey(null);
    }
  }

  function handleAction(action) {
    if (action.to) {
      setOpen(false);
      navigate(action.to);
      return;
    }
    if (action.action === "cart") {
      setOpen(false);
      setDrawerOpen(true);
      return;
    }
    if (action.action === "menu") {
      setOpen(false);
      if (location.pathname === "/") {
        requestAnimationFrame(() => {
          document
            .querySelector(".menu-preview")
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      } else {
        navigate("/");
        setTimeout(() => {
          document
            .querySelector(".menu-preview")
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 350);
      }
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage(input);
  }

  return (
    <div className="crv-chat-root">
      {open ? (
        <section
          className="crv-chat-panel"
          id="cravely-chat-panel"
          role="dialog"
          aria-modal="false"
          aria-label="CRAVELY Assistant chat"
        >
          <header className="crv-chat-head">
            <img className="crv-chat-head-avatar" src={AVATAR} alt="" />
            <div className="crv-chat-head-info">
              <strong>CRAVELY Assistant</strong>
              <span className="crv-chat-head-status">
                <i /> Online · Menu helper
              </span>
            </div>
            <button
              type="button"
              className="crv-chat-close"
              onClick={clearChat}
              aria-label="Clear chat"
              title="Clear chat"
            >
              <Trash2 size={14} />
            </button>
            <button
              type="button"
              className="crv-chat-close"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
            >
              <X size={16} />
            </button>
          </header>

          <div className="crv-chat-messages" ref={messagesRef}>
            {messages.map((message) => (
              <div key={message.id} className={`crv-msg ${message.role}`}>
                {message.role === "bot" ? (
                  <img className="crv-msg-avatar" src={AVATAR} alt="" />
                ) : null}
                <div className="crv-msg-body">
                  <div className="crv-bubble">{message.text}</div>

                  {message.items?.length ? (
                    <div className="crv-chat-items">
                      {message.items.map((item) => {
                        const key = `${message.id}-${item.id}`;
                        const isAdded = addedKey === key;
                        return (
                          <div className="crv-chat-item" key={item.id}>
                            <img src={item.image} alt={item.name} loading="lazy" />
                            <div className="crv-chat-item-info">
                              <Link
                                to={`/product/${item.id}`}
                                onClick={() => setOpen(false)}
                              >
                                {item.name}
                              </Link>
                              <span>
                                {money(item.price)} · {item.category}
                              </span>
                              {item.category === "Pizza" ? (
                                <div className="crv-chat-item-sizes">
                                  {pizzaSizeLabel(item.price)}
                                </div>
                              ) : null}
                            </div>
                            <button
                              type="button"
                              className={`crv-chat-add ${isAdded ? "is-added" : ""}`}
                              onClick={() => handleAdd(item, key)}
                              disabled={addingKey === key}
                              aria-label={`Add ${item.name} to cart`}
                            >
                              {isAdded ? (
                                <>
                                  <Check size={12} /> Added
                                </>
                              ) : (
                                <>
                                  <Plus size={12} /> Add
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  ) : null}

                  {message.actions?.length ? (
                    <div className="crv-chat-actions">
                      {message.actions.map((action) =>
                        action.href ? (
                          <a
                            key={action.label}
                            className="crv-chat-action"
                            href={action.href}
                          >
                            {action.label}
                          </a>
                        ) : action.to ? (
                          <Link
                            key={action.label}
                            className="crv-chat-action"
                            to={action.to}
                            onClick={() => setOpen(false)}
                          >
                            {action.label}
                          </Link>
                        ) : (
                          <button
                            key={action.label}
                            type="button"
                            className="crv-chat-action"
                            onClick={() => handleAction(action)}
                          >
                            {action.label}
                          </button>
                        )
                      )}
                    </div>
                  ) : null}

                  {message.chips?.length ? (
                    <div className="crv-chat-chips">
                      {message.chips.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          className="crv-chat-chip"
                          onClick={() => sendMessage(chip)}
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            ))}

            {typing ? (
              <div className="crv-msg bot">
                <img className="crv-msg-avatar" src={AVATAR} alt="" />
                <div className="crv-chat-typing" role="status" aria-label="Assistant is typing">
                  <i />
                  <i />
                  <i />
                </div>
              </div>
            ) : null}
          </div>

          <form className="crv-chat-form" onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              className="crv-chat-input"
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about menu, delivery, offers..."
              aria-label="Type your message"
              maxLength={300}
              autoComplete="off"
            />
            <button
              type="submit"
              className="crv-chat-send"
              disabled={!input.trim() || typing}
              aria-label="Send message"
            >
              <Send size={16} />
            </button>
          </form>
          <p className="crv-chat-footnote">CRAVELY Assistant may make mistakes. Confirm details before ordering.</p>
        </section>
      ) : null}

      <button
        type="button"
        className="crv-chat-launcher"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close CRAVELY Assistant" : "Open CRAVELY Assistant chat"}
        aria-expanded={open}
        aria-controls="cravely-chat-panel"
      >
        {open ? (
          <X size={24} />
        ) : (
          <img src={AVATAR} alt="" />
        )}
      </button>
    </div>
  );
}
