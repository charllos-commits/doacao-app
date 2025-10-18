// CORREÇÃO: Importar supertest e o servidor (app)
const request = require('supertest');
const app = require('../../src/server'); // Seu servidor Express

describe('Testes de Integração - Rotas', () => {

    // Mock para garantir que a API é isolada
    jest.mock('../../src/api/donationAPI.js', () => {
        return {
            registerDonor: jest.fn().mockResolvedValue({ success: true, message: 'Mock de sucesso' }),
            getBloodNeeds: jest.fn().mockResolvedValue([
                { id: 1, hospital: 'Hospital ABC', urgency: 'Alta', blood_type: 'A+' }
            ])
        };
    });

    // -------------------------------------------------------------------------
    // ROTA HOME (GET /)
    // -------------------------------------------------------------------------

    test('GET / deve retornar 200 e renderizar a página inicial', async () => {
        const response = await request(app).get('/');
        expect(response.statusCode).toBe(200);
        // Verifica se o título da página inicial está presente
        expect(response.text).toContain('Seja um Doador'); 
    });

    // -------------------------------------------------------------------------
    // ROTA DE REGISTRO (POST /register)
    // -------------------------------------------------------------------------

    test('POST /register deve registrar o doador e redirecionar com mensagem de sucesso', async () => {
        const response = await request(app)
            .post('/register')
            .send({ name: 'Carlos', blood_type: 'O+' });
        
        // Espera um redirecionamento (status 302) para a home
        expect(response.statusCode).toBe(302);
        // Verifica se o redirecionamento contém a query de sucesso
        expect(response.header.location).toContain('?message=Mock%20de%20sucesso');
    });
    
    // -------------------------------------------------------------------------
    // ROTA DE BUSCA (GET /search)
    // -------------------------------------------------------------------------

    test('GET /search deve retornar 200 e renderizar a página de busca', async () => {
        const response = await request(app).get('/search?city=Campinas');
        expect(response.statusCode).toBe(200);
        // Verifica se o título da página de busca está presente
        expect(response.text).toContain('Buscar Necessidades'); 
        // Verifica se os dados mockados estão na view
        expect(response.text).toContain('Hospital ABC');
    });

    // -------------------------------------------------------------------------
    // ROTA DE DETALHES (GET /details/:id)
    // -------------------------------------------------------------------------

    test('GET /details/:id deve retornar 200 e renderizar a página de detalhes', async () => {
        const response = await request(app).get('/details/1'); // ID mockado
        expect(response.statusCode).toBe(200);
        // Verifica se o título da página de detalhes está presente
        expect(response.text).toContain('Detalhes da Necessidade');
        // Verifica se o hospital mockado está na view
        expect(response.text).toContain('Hospital ABC');
    });

    test('GET /details/:id deve retornar 404 para ID inexistente', async () => {
        const response = await request(app).get('/details/999999'); // ID que não existe no mock
        expect(response.statusCode).toBe(404);
        expect(response.text).toContain('Necessidade não encontrada.');
    });
});