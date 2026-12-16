export async function POST(req: Request) {
  const { history, passcode, now } = await req.json();
  if (!process.env.ULTRON_PASSCODE || passcode !== process.env.ULTRON_PASSCODE)
    return Response.json({ reply: "Wrong passcode." }, { status: 401 });

  const system = `You are Ultron, a witty personal assistant. Reply in short Hinglish, Roman script, no markdown.
Current time: ${now}.
If the user asks to open a website, end your reply with OPEN:<full https url>.`;

  const res = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY! },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: history }),
    }
  );
  const data = await res.json();
  if (!res.ok) return Response.json({ reply: data.error?.message }, { status: res.status });
  const reply = data.candidates?.[0]?.content?.parts?.map((p: any) => p.text ?? "").join("") || "Samajh nahi aaya.";
  return Response.json({ reply });
}
