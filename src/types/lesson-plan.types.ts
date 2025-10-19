// src/types/lesson-plan.types.ts

// Tipagem da Entrada (o que o frontend envia)
export interface LessonPlanInput {
  nivel_ensino: string;
  componente: string;
  tema: string;
  duracao?: string;
  recursos?: string;
  user_id: string; // ID do usuário logado no Next.js
}

// Tipagem da Saída da IA (Formato rígido do plano de aula)
export interface GeneratedLessonPlan {
  titulo: string;
  objetivo_geral: string;
  objetivos_especificos: string[];
  etapas_de_desenvolvimento: {
    tempo: string;
    descricao: string;
    recursos_necessarios: string;
  }[];
  avaliacao: string;
}

// Schema JSON para forçar o formato de saída da Gemini
export const LessonPlanSchema = {
    type: "object",
    properties: {
        titulo: { type: "string", description: "O título do plano de aula." },
        objetivo_geral: { type: "string", description: "O objetivo principal do plano." },
        objetivos_especificos: { 
            type: "array", 
            items: { type: "string" },
            description: "Lista de objetivos de aprendizagem específicos."
        },
        etapas_de_desenvolvimento: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    tempo: { type: "string" },
                    descricao: { type: "string" },
                    recursos_necessarios: { type: "string" },
                },
                required: ["tempo", "descricao", "recursos_necessarios"]
            }
        },
        avaliacao: { type: "string", description: "Métodos de avaliação." }
    },
    required: ["titulo", "objetivo_geral", "objetivos_especificos", "etapas_de_desenvolvimento", "avaliacao"]
} as const;