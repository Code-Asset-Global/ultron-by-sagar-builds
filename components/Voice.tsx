"use client";
import { useState } from "react";

export default function Voice() {
  const [status, setStatus] = useState("🎤 Talk to Ultron");

  function listen() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return setStatus("Chrome use karo");

    let pass = localStorage.getItem("ultron-pass");
    if (!pass) {
      pass = prompt("Passcode?") || "";
      localStorage.setItem("ultron-pass", pass);
    }

    speechSynthesis.cancel();
    const rec = new SR();
    rec.lang = "en-IN";
    rec.onstart = () => setStatus("Sun raha hoon...");
    rec.onerror = (e: any) => setStatus("Mic error: " + e.error);
    rec.onend = () => setStatus((s) => (s === "Sun raha hoon..." ? "🎤 Talk to Ultron" : s));
    rec.onresult = async (e: any) => {
      setStatus("Soch raha hoon...");
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          body: JSON.stringify({ text: e.results[0][0].transcript, passcode: pass }),
        });
        if (res.status === 401) localStorage.removeItem("ultron-pass");
        const { reply } = await res.json();
        const u = new SpeechSynthesisUtterance(reply);
        u.lang = "en-IN";
        speechSynthesis.speak(u);
      } catch {
        alert("Server se jawab nahi aaya.");
      }
      setStatus("🎤 Talk to Ultron");
    };
    rec.start();
  }

  return (
    <button onClick={listen} style={{ position: "fixed", bottom: 80, left: "50%",
      transform: "translateX(-50%)", zIndex: 1000, padding: "12px 24px", borderRadius: 30,
      background: "#111", color: "#fff", border: "1px solid #f55" }}>
      {status}
    </button>
  );
}
