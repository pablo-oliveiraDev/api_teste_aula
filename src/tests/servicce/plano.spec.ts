/**
 * src/tests/service/plano.spec.ts
 * Corrige o mock da IA e do Supabase para funcionar com inicialização fora da classe.
 */

// 🧠 1. Mock do GoogleGenAI — definido ANTES da importação do service
const mockGenerateContent = jest.fn();

jest.mock('@google/genai', () => ({
    GoogleGenAI: jest.fn().mockImplementation(() => ({
        models: {
            generateContent: mockGenerateContent
        }
    }))
}));

// 🧱 2. Mock do Supabase
const mockInsert = jest.fn();
const mockSelect = jest.fn();
const mockEq = jest.fn();
const mockOrder = jest.fn();

const mockFromReturn = {
    insert: mockInsert,
    select: jest.fn(() => mockFromReturn),
    eq: jest.fn(() => mockFromReturn),
    order: jest.fn(() => mockFromReturn)
};

jest.mock('../../../src/config/supabase.config', () => ({
    supabase: {
        from: jest.fn(() => mockFromReturn)
    }
}));

// 🧩 3. Agora podemos importar o PlanoService (depois dos mocks)
import { PlanoService } from '../../../src/services/plano.service';
import { supabase } from '../../../src/config/supabase.config';

// Mock da variável de ambiente
process.env.GEMINI_API_KEY = 'fake-api-key';

describe('PlanoService', () => {
    let service: PlanoService;

    beforeEach(() => {
        jest.clearAllMocks();
        service = new PlanoService();
    });

    describe('generateAndSavePlan', () => {
        it('deve gerar e salvar um plano de aula corretamente', async () => {
            const mockLessonPlan = {
                objetivo: 'Ensinar matemática',
                atividades: ['Contar objetos']
            };

            mockGenerateContent.mockResolvedValue({
                text: JSON.stringify(mockLessonPlan)
            });

            mockInsert.mockResolvedValue({ error: null });

            const input = {
                nivel_ensino: 'Fundamental',
                componente: 'Matemática',
                tema: 'Números',
                duracao: '50 minutos',
                recursos: 'Lousa e giz',
                user_id: 'user-123'
            };

            const result = await service.generateAndSavePlan(input);

            expect(mockGenerateContent).toHaveBeenCalled();
            expect(supabase.from).toHaveBeenCalledWith('planos_de_aula');
            expect(mockInsert).toHaveBeenCalledWith({
                user_id: 'user-123',
                nivel_ensino: 'Fundamental',
                componente: 'Matemática',
                tema: 'Números',
                plano_json: mockLessonPlan
            });
            expect(result).toEqual(mockLessonPlan);
        });

        it('deve lançar erro se a IA retornar JSON inválido', async () => {
            mockGenerateContent.mockResolvedValue({ text: 'texto invalido' });

            const input = {
                nivel_ensino: 'Médio',
                componente: 'História',
                tema: 'Idade Média',
                user_id: 'user-321'
            };

            await expect(service.generateAndSavePlan(input)).rejects.toThrow(
                'A IA não retornou um JSON válido.'
            );
        });

        it('deve lançar erro se o Supabase falhar ao salvar', async () => {
            const mockLessonPlan = { objetivo: 'Ensinar ciências' };

            mockGenerateContent.mockResolvedValue({
                text: JSON.stringify(mockLessonPlan)
            });

            mockInsert.mockResolvedValue({
                error: { message: 'Falha no banco' }
            });

            const input = {
                nivel_ensino: 'Fundamental',
                componente: 'Ciências',
                tema: 'Plantas',
                user_id: 'user-777'
            };

            await expect(service.generateAndSavePlan(input)).rejects.toThrow(
                'Falha ao salvar o plano no banco de dados.'
            );
        });
    });

    describe('getPlanosByUserId', () => {
        it('deve retornar lista de planos formatados', async () => {
            (supabase.from as jest.Mock).mockReturnValue({
                select: jest.fn().mockReturnThis(),
                eq: jest.fn().mockReturnThis(),
                order: jest.fn().mockResolvedValue({
                    data: [
                        {
                            id: '1',
                            tema: 'Matemática',
                            nivel_ensino: 'Fundamental',
                            objetivos: 'Aprender frações',
                            created_at: '2024-10-10',
                            user_id: 'user-xyz'
                        },
                        {
                            id: '2',
                            tema: 'História',
                            nivel_ensino: 'Médio',
                            objetivos: 'Compreender a Revolução Francesa',
                            created_at: '2024-10-11',
                            user_id: 'user-xyz'
                        }
                    ],
                    error: null
                })
            });

            const planos = await service.getPlanosByUserId('user-xyz');

            expect(planos).toHaveLength(2);
            expect(planos[0]).toHaveProperty('tema', 'Matemática');
            expect(planos[1]).toHaveProperty('tema', 'História');
        });

        it('deve lançar erro se o Supabase retornar erro', async () => {
            (supabase.from as jest.Mock).mockReturnValue({
                select: jest.fn().mockReturnThis(),
                eq: jest.fn().mockReturnThis(),
                order: jest.fn().mockResolvedValue({
                    data: null,
                    error: { message: 'Falha na camada de acesso a dados.' }
                })
            });

            await expect(service.getPlanosByUserId('user-xyz')).rejects.toThrow(
                'Falha na camada de acesso a dados.'
            );
        });
    });
});
