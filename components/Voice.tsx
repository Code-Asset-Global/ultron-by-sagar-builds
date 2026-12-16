"use client";
import { useRef, useState } from "react";

export default function Voice() {
  const [status, setStatus] = useState("▶ Start Ultron");
  const on = useRef(false);
  const silent = useRef(0);
  const recRef = useRef<any>(null);

  function stop() {
    on.current = false;
    recRef.current?.abort();
    speechSynthesis.cancel();
    setStatus("▶ Start Ultron");
  }

  function say(text: string, then: () => void) {
    setStatus("⏹ Bol raha hoon (stop)");
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-IN";
    u.onend = () => { if (on.current) then(); };
    speechSynthesis.speak(u);
  }

  function listen() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const rec = new SR();
    recRef.current = rec;
    rec.lang = "en-IN";
    let heard = "";
    let blocked = false;
    rec.onresult = (e: any) => { heard = e.results[0][0].transcript; };
    rec.onerror = (e: any) => { blocked = !["no-speech", "aborted"].includes(e.error); };
    rec.onend = () => {
      if (!on.current) return;
      if (blocked) return stop();
      if (heard) { silent.current = 0; return ask(heard); }
      silent.current++;
      if (silent.current === 3) return say("Kya soch rahe ho? Main sun raha hoon.", listen);
      if (silent.current >= 8) return stop();
      listen();
    };
    setStatus("⏹ Sun raha hoon (stop)");
    rec.start();
  }

  async function ask(text: string) {
    setStatus("⏹ Soch raha hoon (stop)");
    try {
      const old = JSON.parse(localStorage.getItem("ultron-memory") || "[]");
      const history = [...old, { role: "user", parts: [{ text }] }];
      const res = await fetch("/api/chat", {
        method: "POST",
        body: JSON.stringify({ history, passcode: localStorage.getItem("ultron-pass"), now: new Date().toString() }),
      });
      const { reply } = await res.json();
      if (!on.current) return;
      if (!res.ok) {
        if (res.status === 401) localStorage.removeItem("ultron-pass");
        alert(reply);
        return stop();
      }
      localStorage.setItem("ultron-memory",
        JSON.stringify([...history, { role: "model", parts: [{ text: reply }] }].slice(-20)));
      const url = reply.match(/OPEN:\s*(https:\/\/\S+)/)?.[1];
      if (url) window.open(url, "_blank");
      say(reply.replace(/OPEN:.*/, ""), listen);
    } catch {
      stop();
    }
  }

  function toggle() {
    if (on.current) return stop();
    if (!localStorage.getItem("ultron-pass"))
      localStorage.setItem("ultron-pass", prompt("Passcode?") || "");
    on.current = true;
    silent.current = 0;
    say("Hello boss, Ultron online. Bolo kya karna hai?", listen);
  }

  return (
    <button onClick={toggle} style={{ position: "fixed", bottom: 80, left: "50%",
      transform: "translateX(-50%)", zIndex: 1000, padding: "12px 24px", borderRadius: 30,
      background: "#111", color: "#fff", border: "1px solid #f55" }}>
      {status}
    </button>
  );
}
