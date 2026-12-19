
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

const GEMINI_URL =
  `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

async function generateNote({ customerName, items, total }) {
  try {
    if (!GEMINI_API_KEY) {
      throw new Error("Gemini API key missing");
    }

    if (!Array.isArray(items) || items.length === 0) {
      throw new Error("No invoice items received");
    }

    // Normalize item fields
    const itemDetails = items.map((item, index) => ({
      name:
        item.name ||
        item.itemName ||
        item.productName ||
        item.description ||
        "Unnamed Item",

      quantity: item.quantity ?? item.qty ?? 1,

      price:
        item.price ??
        item.unitPrice ??
        item.rate ??
        0,

      subtotal:
        item.subtotal ??
        item.amount ??
        item.total ??
        null,
    }));

    const itemList = itemDetails
      .map(
        (item, index) =>
          `${index + 1}. ${item.name} | Quantity: ${item.quantity} | Price: ${item.price} | Amount: ${item.subtotal ?? "Not provided"}`
      )
      .join("\n");

    const prompt = `
You are a professional invoice assistant.

Generate a professional invoice summary for the customer.

Customer Name: ${customerName || "Valued Customer"}

IMPORTANT: Include EVERY item listed below. Do not skip, rename,
or invent any item.and in simple and professnal way.
and also mention total bill and also tell the costomer to visit again 

Invoice Items:
${itemList}

Total Invoice Amount: ${total}

Your response MUST:
1. List every item with its exact name.
2. Mention its quantity and price.
3. Mention the total invoice amount.
4. Thank the customer professionally.
5. Never invent missing item details.
6. Return the complete response in a readable format.
7.Mention A greeting in the last in professional way By Nirbhay Mishra
`;

    const response = await fetch(GEMINI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": GEMINI_API_KEY,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          maxOutputTokens: 1024,
          thinkingConfig: {
            thinkingLevel: "LOW",
          },
        },
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error?.message || "Gemini API failed"
      );
    }

    const generatedText = data.candidates?.[0]?.content?.parts
      ?.filter((part) => typeof part.text === "string")
      .map((part) => part.text)
      .join("")
      .trim();

    if (!generatedText) {
      throw new Error("Gemini did not return text");
    }

    return generatedText;
  } catch (error) {
    console.error("AI Note Error:", error.message);
    throw error;
  }
}

module.exports = { generateNote };
