// server.test.js
const request = require('supertest');
const app = require('../../src/server'); // Certifique-se de que server.js exporta a instância do Express

describe('Teste de Inicialização do Servidor', () => {
    test('A rota GET / deve retornar 200 (servidor ativo)', async () => {
        const response = await request(app).get('/'); 
        expect(response.statusCode).toBe(200); 
    });
    // Adicione um teste 404 para cobrir a ramificação de rotas não existentes
    test('A rota GET /inexistente deve retornar 404', async () => {
        const response = await request(app).get('/inexistente'); 
        expect(response.statusCode).toBe(404);
    });
});