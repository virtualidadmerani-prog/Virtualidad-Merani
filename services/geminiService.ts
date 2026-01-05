import { GoogleGenAI, Type, Schema } from "@google/genai";
import { UserInput, Course } from "../types";

const genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });

const courseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "Título atractivo del curso" },
    subtitle: { type: Type.STRING, description: "Subtítulo corto y descriptivo" },
    tags: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "Etiquetas: Nivel, Duración, Perfil"
    },
    generalPurposes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Lista de propósitos de aprendizaje"
    },
    phases: {
      type: Type.OBJECT,
      properties: {
        affective: { type: Type.STRING, description: "Propósito fase afectiva" },
        cognitive: { type: Type.STRING, description: "Propósito fase cognitiva" },
        expressive: { type: Type.STRING, description: "Propósito fase expresiva" }
      },
      required: ["affective", "cognitive", "expressive"]
    },
    units: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          summary: { type: Type.STRING },
          purposes: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Propósitos de la unidad" },
          teachings: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Enseñanzas de la unidad" },
          lessons: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                blocks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      type: { type: Type.STRING, enum: ["concept", "example", "activity", "test"] },
                      title: { type: Type.STRING },
                      content: { type: Type.STRING, description: "Contenido del bloque. Si es test, dejar vacío." },
                      questions: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            question: { type: Type.STRING },
                            options: { type: Type.ARRAY, items: { type: Type.STRING } },
                            correctIndex: { type: Type.INTEGER }
                          },
                          required: ["question", "options", "correctIndex"]
                        }
                      }
                    },
                    required: ["type", "title", "content"]
                  }
                }
              },
              required: ["id", "title", "blocks"]
            }
          }
        },
        required: ["id", "title", "summary", "lessons", "purposes", "teachings"]
      }
    },
    finalEvaluation: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          correctIndex: { type: Type.INTEGER }
        },
        required: ["question", "options", "correctIndex"]
      }
    },
    finalProjects: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING }
        },
        required: ["title", "description"]
      }
    },
    references: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Fuentes reales obtenidas vía Google Search"
    }
  },
  required: ["title", "subtitle", "tags", "generalPurposes", "phases", "units", "finalEvaluation", "finalProjects", "references"]
};

export const generateCourse = async (input: UserInput): Promise<Course> => {
  const prompt = `
    Actúa como un Diseñador Instruccional Senior experto en Pedagogía Conceptual de la Fundación Alberto Merani y profesor experto en el tema: "${input.topic}".
    
    Tu misión es diseñar un curso completo y estructurado en español.
    
    INFORMACIÓN DE ENTRADA:
    - Concepto: ${input.topic}
    - Nivel: ${input.level}
    - Contexto: ${input.context}
    - Propósito: ${input.purpose}
    - Tiempo: ${input.time}
    - Formato: ${input.format}

    INSTRUCCIONES DE DISEÑO:
    1. Estructura el curso en 4-6 unidades lógicas (Rutas de aprendizaje).
    2. Cada unidad debe tener 2-3 lecciones.
    3. Para CADA lección, genera 4 bloques de contenido obligatorios:
       - 'concept': Idea clave (explicación clara, tono didáctico, usa analogías si es complejo).
       - 'example': Ejemplo aplicado a la realidad del estudiante.
       - 'activity': Una actividad práctica breve o reflexión.
       - 'test': Un "Test expresivo" con 3 preguntas de selección múltiple.
    4. Sigue la secuencia metodológica: Afectiva -> Cognitiva -> Expresiva.
    5. Usa Google Search para encontrar referencias bibliográficas reales y precisas sobre el tema.
    6. El tono debe ser cercano, motivador y riguroso. NO hables como un robot.
    7. Define claramente los propósitos y enseñanzas para cada unidad.

    Devuelve SOLAMENTE un objeto JSON válido que cumpla estrictamente con el esquema proporcionado.
  `;

  try {
    const response = await genAI.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: courseSchema,
        tools: [{ googleSearch: {} }]
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response content");
    
    return JSON.parse(text) as Course;
  } catch (error) {
    console.error("Error generating course:", error);
    throw error;
  }
};