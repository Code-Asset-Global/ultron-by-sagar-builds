export async function POST(req: Request) {
  const { text, passcode } = await req.json();
  if (!process.env.ULTRON_PASSCODE || passcode !== process.env.ULTRON_PASSCODE)
    return Response.json({ reply: "Wrong passcode." }, { status: 401 });

  const res = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY!,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: "You are Ultron, my assistant. Reply in short Hinglish in Roman script." }],
        },
        contents: [{ role: "user", parts: [{ text }] }],
      }),
    }
  );
  const data = await res.json();
  const reply =
    data.candidates?.[0]?.content?.parts?.map((p: any) => p.text ?? "").join("") ||
    data.error?.message ||
    "Jawab nahi mila.";
  return Response.json({ reply });
}
