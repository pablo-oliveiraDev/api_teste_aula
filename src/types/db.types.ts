// src/types/db.types.ts

import { GeneratedLessonPlan } from './lesson-plan.types';
import { Request } from 'express';

// Tipagem da Row do Banco de Dados
export interface PlanoDeAulaRow {
    id: string;
    user_id: string;
    tema: string;
    nivel_ensino: string;
    componente: string;
    plano_json: GeneratedLessonPlan; 
    created_at: string;
}

// Tipagem do DTO (Data Transfer Object) para o cliente (listagem)
export type PlanoDTO = {
    id: string;
    tema: string;
    nivel: string;
    data: string; // Data formatada
    plano_resumo: GeneratedLessonPlan;
};

// Tipagem de Request para a listagem (GET)
export interface GetPlanosRequest extends Request {
    query: {
        userId?: string;
    };
}