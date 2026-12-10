
"use client";

import React, { useState } from "react";
import { Bot, X, Send, Sparkles, User } from "lucide-react";

interface AIChatModalProps {
    open: boolean;
    onClose: () => void;
    requestTitle: string;
    requestAmount: number;
    requestId: string;
}

interface ChatMessage {
    id: number;
    role: "user" | "assistant";
    content: string;
}

export default function AIChatModal({
    open,
    onClose,
    requestTitle,
    requestAmount,
    requestId,
}: AIChatModalProps) {
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: 1,
            role: "assistant",
            content:
                `Halo! Saya EXIT AI Assistant. Saya siap membantu Anda melakukan analisis dan strategi negosiasi untuk "${requestTitle}". Apa yang ingin Anda diskusikan?`,
        },
    ]);

    const [sending, setSending] = useState(false);

    if (!open) return null;

    const handleSend = () => {
        if (!message.trim() || sending) return;

        const newMessage: ChatMessage = {
            id: Date.now(),
            role: "user",
            content: message.trim(),
        };

        setMessages((prev) => [...prev, newMessage]);
        setMessage("");

        // Backend AI akan dihubungkan pada tahap berikutnya.
    };

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-navy/60 backdrop-blur-sm p-3 sm:p-5"
            onClick={onClose}
        >
            <div
                className="w-full max-w-2xl h-[85vh] max-h-[720px] bg-exit-white rounded-2xl shadow-2xl border border-border flex flex-col overflow-hidden"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby="ai-chat-title"
            >
                {/* HEADER */}
                <div className="bg-navy text-white p-4 sm:p-5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-gold flex items-center justify-center">
                            <Bot className="w-6 h-6 text-navy" />
                        </div>

                        <div>
                            <h2 id="ai-chat-title" className="font-bold text-base">
                                EXIT AI Assistant
                            </h2>
                            <p className="text-[11px] text-white/70">
                                Asisten Negosiasi Cerdas
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-white/10"
                        aria-label="Tutup chat"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* REQUEST INFORMATION */}
                <div className="px-4 py-3 bg-surface-soft border-b border-border">
                    <p className="text-[10px] uppercase tracking-wider text-text-secondary font-semibold">
                        Negosiasi yang sedang dibahas
                    </p>

                    <p className="text-sm font-bold text-navy mt-1">
                        {requestTitle}
                    </p>

                    <p className="text-xs text-text-secondary mt-1">
                        Nominal: Rp{requestAmount.toLocaleString("id-ID")}
                    </p>
                </div>

                {/* CHAT MESSAGES */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    <div className="flex justify-center">
                        <span className="text-[10px] text-text-secondary bg-surface-soft px-3 py-1 rounded-full">
                            Percakapan Request #{requestId}
                        </span>
                    </div>

                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex gap-2 ${msg.role === "user"
                                    ? "justify-end"
                                    : "justify-start"
                                }`}
                        >
                            {msg.role === "assistant" && (
                                <div className="w-8 h-8 rounded-full bg-navy text-white flex items-center justify-center shrink-0">
                                    <Bot className="w-4 h-4" />
                                </div>
                            )}

                            <div
                                className={`max-w-[82%] rounded-2xl p-3 text-sm leading-relaxed ${msg.role === "user"
                                        ? "bg-navy text-white rounded-br-sm"
                                        : "bg-surface-soft text-navy border border-border rounded-bl-sm"
                                    }`}
                            >
                                {msg.content}
                            </div>

                            {msg.role === "user" && (
                                <div className="w-8 h-8 rounded-full bg-gold/20 text-navy flex items-center justify-center shrink-0">
                                    <User className="w-4 h-4" />
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* INPUT MESSAGE */}
                <div className="p-4 border-t border-border bg-exit-white">
                    <div className="flex items-center gap-2 mb-3">
                        <Sparkles className="w-4 h-4 text-gold" />
                        <p className="text-[11px] text-text-secondary">
                            EXIT AI siap membantu strategi negosiasi Anda.
                        </p>
                    </div>

                    <div className="flex items-end gap-2">
                        <textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            onKeyDown={(e) => {
                                if (
                                    e.key === "Enter" &&
                                    !e.shiftKey &&
                                    !e.nativeEvent.isComposing
                                ) {
                                    e.preventDefault();
                                    handleSend();
                                }
                            }}
                            placeholder="Tulis pesan negosiasi Anda..."
                            rows={2}
                            className="flex-1 resize-none rounded-xl border border-border bg-surface-soft p-3 text-sm text-navy outline-none focus:border-gold"
                        />

                        <button
                            type="button"
                            onClick={handleSend}
                            disabled={!message.trim() || sending}
                            className="w-11 h-11 rounded-xl bg-navy text-white flex items-center justify-center hover:bg-navy/90 disabled:opacity-40"
                            aria-label="Kirim pesan"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
