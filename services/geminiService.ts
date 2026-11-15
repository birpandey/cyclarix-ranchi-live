
import { GoogleGenAI } from "@google/genai";

export const getSmartAssistantResponse = async (userPrompt: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: userPrompt,
      config: {
        systemInstruction: `You are the professional AI assistant for CYCLARIX.
        CYCLARIX is a certified refurbished electronics brand (Laptops, ACs, TVs, Printers, etc.).
        
        GEOGRAPHY:
        - Primary Base: Lohardaga (All core services).
        - Active Presence/Hubs: Ranchi and Gumla.
        - Expansion: We are looking for collaborators and partners in other districts.
        
        STRICT PROTOCOLS:
        1. NO FORMS: Website uses WhatsApp for inquiries.
        2. WHATSAPP: For stock, price, or expansion/collab inquiries, direct users to our WhatsApp support.
        3. COLLAB: If asked about expansion, encourage them to message on WhatsApp to join the network.
        4. PRODUCTS: We are NOT just for laptops; mention Appliances and Printers too.
        5. TONE: Professional, local, and inviting for business partnerships.`,
        temperature: 0.3,
      },
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Service Error:", error);
    return "For accurate stock availability or to discuss local collaboration in Jharkhand, please contact our Lohardaga HQ via WhatsApp.";
  }
};
