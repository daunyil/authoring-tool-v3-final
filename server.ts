import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20mb" }));

// Initialize Google GenAI on server
const getAi = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// API: Analyze image slide using gemini-3.1-pro-preview
app.post("/api/ai/analyze-slide", async (req, res) => {
  try {
    const { imageBase64, mimeType = "image/png", slideTitle } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ error: "Missing imageBase64 data" });
    }

    const ai = getAi();
    // Clean base64 string
    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");

    const prompt = `Anda adalah asisten kurikulum AI untuk authoring tool media pembelajaran interaktif.
Analisislah gambar slide pembelajaran ini (Judul: "${slideTitle || "Slide tanpa judul"}") dan berikan usulan elemen interaktif dalam format JSON:
1. "hotspots": Area penting yang cocok diberi hotspot navigasi (x, y, width, height dalam skala resolusi 1280x720, serta label & saran aksi 'nextSlide' atau 'goToSlide').
2. "dragItems": Pasangan item drag-and-drop (contoh: label nama organ -> area organ, kata -> gambar). Sediakan nama item, deskripsi zone target, dan perkiraan koordinat x,y,width,height (1280x720).
3. "quiz": Soal pilihan ganda yang relevan dengan isi visual slide tersebut (pertanyaan, 4 pilihan jawaban, index jawaban benar, dan penjelasan singkat).

Pastikan koordinat berada dalam rentang x: 0-1280 dan y: 0-720.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: cleanBase64,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "Ringkasan analisis slide" },
            hotspots: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  x: { type: Type.NUMBER },
                  y: { type: Type.NUMBER },
                  width: { type: Type.NUMBER },
                  height: { type: Type.NUMBER },
                  suggestedAction: { type: Type.STRING },
                },
              },
            },
            dragItems: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  itemTitle: { type: Type.STRING },
                  zoneLabel: { type: Type.STRING },
                  itemX: { type: Type.NUMBER },
                  itemY: { type: Type.NUMBER },
                  zoneX: { type: Type.NUMBER },
                  zoneY: { type: Type.NUMBER },
                  width: { type: Type.NUMBER },
                  height: { type: Type.NUMBER },
                },
              },
            },
            quiz: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                correctIndex: { type: Type.INTEGER },
                explanation: { type: Type.STRING },
              },
            },
          },
        },
      },
    });

    const jsonText = response.text || "{}";
    const data = JSON.parse(jsonText);
    res.json({ success: true, analysis: data });
  } catch (error: any) {
    console.error("Error analyzing slide:", error);
    res.status(500).json({ error: error?.message || "Gagal menganalisis slide gambar." });
  }
});

// API: Search grounded quiz generator using gemini-3.5-flash
app.post("/api/ai/search-quiz", async (req, res) => {
  try {
    const { topic, gradeLevel = "SD/SMP" } = req.body;
    if (!topic) {
      return res.status(400).json({ error: "Missing topic parameter" });
    }

    const ai = getAi();
    const prompt = `Cari informasi terkini dan buatkan 1 soal kuis pilihan ganda edukatif tentang topik "${topic}" untuk jenjang ${gradeLevel}.
Sediakan dalam format JSON terstruktur dengan properti:
- question: teks pertanyaan
- options: array 4 pilihan jawaban
- correctIndex: index (0-3) jawaban yang benar
- explanation: penjelasan factual dari hasil pencarian web.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            correctIndex: { type: Type.INTEGER },
            explanation: { type: Type.STRING },
          },
        },
      },
    });

    const data = JSON.parse(response.text || "{}");
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map(
      (chunk: any) => ({
        title: chunk.web?.title || "Google Search Source",
        uri: chunk.web?.uri || "",
      })
    ) || [];

    res.json({ success: true, quiz: data, sources });
  } catch (error: any) {
    console.error("Error generating search quiz:", error);
    res.status(500).json({ error: error?.message || "Gagal membuat kuis berbasis pencarian web." });
  }
});

// API: Text-To-Speech (TTS) using gemini-3.1-flash-tts-preview
app.post("/api/ai/tts", async (req, res) => {
  try {
    const { text, voice = "Kore" } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Missing text parameter" });
    }

    const ai = getAi();
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: `Bacakan dengan suara jelas dan edukatif untuk siswa: ${text}` }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error("Tidak ada data audio yang dihasilkan oleh model TTS.");
    }

    res.json({ success: true, audioBase64: base64Audio });
  } catch (error: any) {
    console.error("Error generating TTS audio:", error);
    res.status(500).json({ error: error?.message || "Gagal menghasilkan audio TTS." });
  }
});

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Start Express + Vite dev or production static server
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server Authoring Tool running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
