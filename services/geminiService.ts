import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Recipe, GenerateRecipeParams } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const recipeSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    dishName: { type: Type.STRING, description: "Creative name of the dish" },
    description: { type: Type.STRING, description: "A tempting short description" },
    cuisineType: { type: Type.STRING, description: "e.g. Italian, Asian Fusion, Healthy" },
    prepTimeMinutes: { type: Type.INTEGER },
    cookTimeMinutes: { type: Type.INTEGER },
    difficulty: { 
      type: Type.STRING, 
      enum: ["Easy", "Medium", "Hard"] 
    },
    servings: { type: Type.INTEGER },
    caloriesPerServing: { type: Type.INTEGER },
    ingredients: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          quantity: { type: Type.STRING },
          type: { 
            type: Type.STRING, 
            enum: ["protein", "grain", "vegetable", "fruit", "dairy", "spice", "other"]
          }
        },
        required: ["name", "quantity", "type"]
      }
    },
    steps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Detailed step-by-step cooking instructions"
    },
    healthAnalysis: {
      type: Type.OBJECT,
      properties: {
        score: { type: Type.INTEGER, description: "Health score from 1 to 10" },
        summary: { type: Type.STRING },
        pros: { type: Type.ARRAY, items: { type: Type.STRING } },
        cons: { type: Type.ARRAY, items: { type: Type.STRING } }
      },
      required: ["score", "summary", "pros", "cons"]
    },
    substitutions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          original: { type: Type.STRING },
          substitute: { type: Type.STRING },
          reason: { type: Type.STRING }
        },
        required: ["original", "substitute", "reason"]
      },
      description: "Suggestions based on allergies or healthier alternatives"
    }
  },
  required: ["dishName", "description", "cuisineType", "prepTimeMinutes", "cookTimeMinutes", "difficulty", "servings", "caloriesPerServing", "ingredients", "steps", "healthAnalysis"]
};

const generateWithRetry = async (model: string, prompt: string, config: any, retries = 3) => {
  for (let i = 0; i <= retries; i++) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config
      });
      return response;
    } catch (error: any) {
      const msg = error.message || JSON.stringify(error);
      const isOverloaded = msg.includes("503") || msg.includes("overloaded") || msg.includes("UNAVAILABLE");
      
      if (i < retries && isOverloaded) {
         const waitTime = 1000 * Math.pow(2, i); // Exponential backoff: 1s, 2s, 4s...
         console.log(`Model overloaded (503), retrying attempt ${i + 1} in ${waitTime}ms...`);
         await new Promise(resolve => setTimeout(resolve, waitTime)); 
         continue;
      }
      throw error;
    }
  }
};

export const generateRecipe = async (params: GenerateRecipeParams): Promise<Recipe> => {
  const { ingredients, servings, allergies } = params;

  const prompt = `
    You are an expert chef and nutritionist. Create a recipe PRIMARILY using these available ingredients: ${ingredients.join(", ")}.
    
    Constraints:
    1. STRICTLY prioritize using the provided ingredients as the core of the dish. 
    2. You may include basic pantry staples (water, oil, salt, pepper, common spices, vinegar, sugar) without asking.
    3. Avoid adding significant main ingredients (like meats, heavy vegetables, or specialized sauces) that are NOT in the list, unless absolutely necessary to make the dish edible.
    4. Servings: ${servings}.
    5. ${allergies && allergies.length > 0 ? `STRICTLY AVOID these allergens: ${allergies.join(", ")}.` : ""}
    
    Task:
    - Create a coherent, delicious meal using the available items.
    - If the list is random (e.g., apple, onion, milk), create a creative fusion dish or a multi-course suggestion (e.g. a salad + a drink) rather than forcing them into one pot if it doesn't make sense.
    - Provide specific quantities suitable for ${servings} people.
    - Analyze the healthiness honestly (High sugar/fat = lower score).
  `;

  try {
    // Use the helper to handle 503s automatically with retries
    const response = await generateWithRetry(
      "gemini-2.5-flash",
      prompt,
      {
        responseMimeType: "application/json",
        responseSchema: recipeSchema,
        temperature: 0.4,
      }
    );

    if (response && response.text) {
      return JSON.parse(response.text) as Recipe;
    }
    
    throw new Error("No content generated");
  } catch (error) {
    console.error("Recipe generation error:", error);
    throw error;
  }
};

export const generateDishImage = async (dishDescription: string): Promise<string> => {
  // Using Imagen for high-quality food rendering
  try {
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: `Professional food photography of ${dishDescription}, high resolution, studio lighting, appetizing, 4k, shallow depth of field`,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '4:3',
        },
    });
    
    const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
    return `data:image/jpeg;base64,${base64ImageBytes}`;
  } catch (error) {
    console.error("Image generation failed", error);
    // Fallback placeholder
    return "https://picsum.photos/800/600";
  }
};