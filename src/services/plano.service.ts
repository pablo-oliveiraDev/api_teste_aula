// src/services/plano.service.ts

import { supabase } from '../config/supabase.config';
import { GoogleGenAI } from '@google/genai';
import { PlanoDeAulaRow, PlanoDTO } from '../types/db.types';
import { 
    LessonPlanInput, 
    GeneratedLessonPlan,
    LessonPlanSchema
} from '../types/lesson-plan.types';

// Configuração da IA (lida com a GEMINI_API_KEY do .env)
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
if (!GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY não está configurada no .env");
}
const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
const model = "gemini-2.5-flash"; 

export class PlanoService {

    /**
     * Gera o plano de aula usando a IA e salva o resultado no Supabase.
     */
    public async generateAndSavePlan(input: LessonPlanInput): Promise<GeneratedLessonPlan> {
        
        const { nivel_ensino, componente, tema, duracao, recursos, user_id } = input;

        // 1. Montagem do Prompt
        const promptText = `
            Você é um especialista em planejamento educacional. 
            Gere um plano de aula em formato JSON para:
            Nível: ${nivel_ensino}, Componente: ${componente}, Tema: ${tema},
            Duração: ${duracao || '45 minutos'}, Recursos: ${recursos || 'Padrão'}.
            A saída deve seguir o schema JSON rigorosamente.
        `;

        // 2. Chamada à Gemini API
        const response = await ai.models.generateContent({
            model: model,
            contents: promptText,
            config: {
                responseMimeType: "application/json",
                responseSchema: LessonPlanSchema, // Força o formato JSON
            },
        });

        // Tenta parsear a resposta (remove espaços em branco, etc.)
        const jsonString = response.text.trim();
        let planoGerado: GeneratedLessonPlan;
        
        try {
            planoGerado = JSON.parse(jsonString);
        } catch (e) {
            console.error("Erro ao parsear JSON da IA:", jsonString, e);
            throw new Error('A IA não retornou um JSON válido.');
        }

        // 3. Salvamento no Supabase
        const { error: dbError } = await supabase
            .from('planos_de_aula')
            .insert({
                user_id: user_id,
                nivel_ensino,
                componente,
                tema,
                plano_json: planoGerado // Objeto JSON salvo
            });

        if (dbError) {
            console.error("Erro Supabase ao salvar:", dbError);
            throw new Error('Falha ao salvar o plano no banco de dados.');
        }

        return planoGerado;
    }
    
    /**
     * Busca todos os planos de aula de um usuário logado.
     */
    public async getPlanosByUserId(user_id: string): Promise<PlanoDTO[]> {
        console.log("Service: Filtrando por ID:", user_id);
        const { data: planosRaw, error } = await supabase
            .from('planos_de_aula')
            .select('*')
            .eq('user_id', user_id) 
            .order('created_at', { ascending: false });

        if (error) {
            console.error("Erro no Service ao buscar planos:", error.message);
            throw new Error('Falha na camada de acesso a dados.');
        }

        // Mapeamento e Formatação dos dados para o DTO
        const planosDTO: PlanoDTO[] = (planosRaw as PlanoDeAulaRow[]).map(plano => ({
            id: plano.id,
            tema: plano.tema,
            nivel: plano.nivel_ensino,
            data: new Date(plano.created_at).toLocaleDateString('pt-BR'),
            plano_resumo: plano.plano_json, 
        }));

        return planosDTO;
    }
}