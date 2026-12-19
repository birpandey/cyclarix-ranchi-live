
import { GoogleGenAI } from "@google/genai";

function getLocalRepairAnswer(prompt: string): string {
  const q = prompt.toLowerCase();
  if (q.includes('price') || q.includes('rate') || q.includes('cost') || q.includes('fee') || q.includes('charge') || q.includes('token')) {
    return "Base visit rates in Ranchi: Electrician ₹199 (₹49 token), Microwave ₹249 (₹49 token), Fridge ₹299 (₹49 token), RO ₹349 (₹79 token), Washer/TV ₹399 (₹79 token), Installation ₹449 (₹99 token), AC Repair ₹499 (₹99 token). Your booking token is 100% deducted from the final repair bill.";
  }
  if (q.includes('warranty') || q.includes('guarantee')) {
    return "Every repair logged and settled on Cyclarix includes a 30-day service warranty on the work done, plus our 60-minute doorstep arrival target in Ranchi.";
  }
  if (q.includes('area') || q.includes('ranchi') || q.includes('where') || q.includes('zone') || q.includes('location')) {
    return "We provide 60-minute doorstep technician dispatch across Ranchi including Lalpur, Bariatu, Morabadi, Kanke Road, Doranda, Harmu, Kokar, Hatia, and Pandra.";
  }
  if (q.includes('book') || q.includes('how') || q.includes('tech') || q.includes('ac') || q.includes('fridge') || q.includes('ro')) {
    return "Go to Book Service, select your appliance, enter your Ranchi address and time slot, and pay the ₹49–₹99 booking token to unlock instant WhatsApp dispatch within 60 minutes.";
  }
  return "We offer 60-minute verified technician visits in Ranchi (₹199–₹499 base rates with ₹49–₹99 tokens adjusted in your final bill and a 30-day service warranty). Use Book Service on this page or message +91 83404 83779 on WhatsApp for quick help.";
}

export const getSmartAssistantResponse = async (userPrompt: string) => {
  const apiKey = process.env.API_KEY;
  if (!apiKey || apiKey === 'undefined') {
    return getLocalRepairAnswer(userPrompt);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: userPrompt,
      config: {
        systemInstruction: `You are the customer support assistant for CYCLARIX in Ranchi, Jharkhand.
        Cyclarix provides 60-minute doorstep appliance repair & electrician services with a 30-day service warranty.

        SERVICE RATES & BOOKING TOKENS (100% deducted from final bill):
        - Electrician ₹199, Microwave ₹249, Refrigerator ₹299 -> ₹49 booking token
        - RO Service ₹349, Washing Machine ₹399, TV ₹399 -> ₹79 booking token
        - Appliance Installation ₹449, AC Repair ₹499 -> ₹99 booking token

        COVERAGE: Lalpur, Bariatu, Morabadi, Kanke Road, Doranda, Harmu, Kokar, Hatia, and Pandra in Ranchi.
        HOW TO BOOK: Customers use the Book Service tab, pay the ₹49–₹99 token, and confirm on WhatsApp (+91 83404 83779). 30-day service warranty activates when the final bill is logged on Cyclarix.
        Refurbished Store, E-Waste Pickup, and AMC are currently marked Coming Soon. Keep answers short, helpful, and direct.`,
        temperature: 0.3,
      },
    });
    return response.text || getLocalRepairAnswer(userPrompt);
  } catch (error) {
    console.error("Gemini Service Error:", error);
    return getLocalRepairAnswer(userPrompt);
  }
};
