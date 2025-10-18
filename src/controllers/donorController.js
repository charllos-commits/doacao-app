const donorController = require('../../src/controllers/donorController');
const httpMocks = require('node-mocks-http');

// Mock da API para isolar o Controller
jest.mock('../../src/api/donationAPI.js', () => {
    return {
        registerDonor: jest.fn(),
        getBloodNeeds: jest.fn(),
    };
});

// Importamos diretamente as funções mockadas para poder manipulá-las no teste
const { registerDonor, getBloodNeeds } = require('../../src/api/donationAPI.js');

describe('Testes Unitários: donorController', () => { // Mudando para Unitário, pois está isolando a API

    let req, res, next;

    beforeEach(() => {
        req = httpMocks.createRequest();
        res = httpMocks.createResponse();
        next = jest.fn();
        res.render = jest.fn();
        res.redirect = jest.fn(); // MOCK: Adicionado mock para res.redirect
        // Mocking para o caso de erro, garantindo que o status e o body possam ser verificados
        res.status = jest.fn(() => res); 
        res.send = jest.fn(() => res); // MOCK: Adicionado mock para res.send
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    // ----------------------------------------------------
    // TESTES DE renderHome (PÁGINA INICIAL)
    // ----------------------------------------------------

    test('renderHome deve renderizar a view "index" sem mensagens', () => {
        donorController.renderHome(req, res);
        expect(res.render).toHaveBeenCalledWith('index', {
            title: 'Seja um Doador',
            message: '',
            error: ''
        });
    });

    test('renderHome deve renderizar a view "index" com mensagem de sucesso via query', () => {
        req.query.message = 'Sucesso no registro!';
        donorController.renderHome(req, res);
        expect(res.render).toHaveBeenCalledWith('index', {
            title: 'Seja um Doador',
            message: 'Sucesso no registro!',
            error: ''
        });
    });

    test('renderHome deve renderizar a view "index" com mensagem de erro via query', () => {
        req.query.error = 'Dados inválidos.';
        donorController.renderHome(req, res);
        expect(res.render).toHaveBeenCalledWith('index', {
            title: 'Seja um Doador',
            message: '',
            error: 'Dados inválidos.'
        });
    });

    // ----------------------------------------------------
    // TESTES DE register (REGISTRO DE DOADOR)
    // ----------------------------------------------------

    // ✅ CORREÇÃO: Sucesso deve REDIRECIONAR (res.redirect) para evitar reenvio do formulário.
    test('register deve chamar a API e REDIRECIONAR para a home com mensagem de sucesso', async () => {
        const successMessage = 'Doador registrado com sucesso';
        // Mock: Simula o retorno de sucesso da API
        registerDonor.mockResolvedValue({ success: true, message: successMessage });
        req.body = { name: 'Teste', blood_type: 'O+' };

        await donorController.register(req, res); // Adicionado await

        expect(registerDonor).toHaveBeenCalledWith(req.body);
        // Verifica o redirecionamento com a query string de sucesso
        expect(res.redirect).toHaveBeenCalledWith(`/?message=${encodeURIComponent(successMessage)}`);
        expect(res.render).not.toHaveBeenCalled();
    });

    // ✅ CORREÇÃO: Falha de LÓGICA da API (success: false) deve RENDERIZAR a home com erro.
    test('register deve chamar a API e RENDERIZAR a home com mensagem de erro da API', async () => { 
        const errorMessage = 'Tipo sanguíneo inválido.';
        
        // Mock: Simula que a API retorna um objeto com 'success: false'
        registerDonor.mockResolvedValue({ success: false, message: errorMessage }); 
        
        req.body = { name: 'Teste', blood_type: 'X' };

        await donorController.register(req, res); // Adicionado await

        expect(registerDonor).toHaveBeenCalledWith(req.body);
        // Verifica o render com o erro
        expect(res.render).toHaveBeenCalledWith('index', {
            title: 'Seja um Doador',
            message: '',
            error: `Erro ao registrar: ${errorMessage}` 
        });
        expect(res.redirect).not.toHaveBeenCalled();
    });

    // ✅ CORREÇÃO: Erro INESPERADO (rejeição de Promise/bloco catch) deve retornar 500.
    test('register deve capturar erro inesperado (rejeição de Promise) e retornar 500', async () => { 
        const unexpectedError = new Error('Erro de conexão simulada');
        
        // Mock: Simula que a Promise foi rejeitada (falha de rede/servidor)
        registerDonor.mockRejectedValue(unexpectedError);
        
        req.body = { name: 'Teste', blood_type: 'O+' };

        await donorController.register(req, res); // Adicionado await

        // Verifica o status 500 e o envio da mensagem
        expect(res.status).toHaveBeenCalledWith(500); 
        expect(res.send).toHaveBeenCalledWith('Erro interno do servidor');
        expect(res.render).not.toHaveBeenCalled(); 
        expect(res.redirect).not.toHaveBeenCalled();
    });

    // ----------------------------------------------------
    // TESTES DE searchNeeds (BUSCAR NECESSIDADES)
    // ----------------------------------------------------

    test('searchNeeds deve buscar necessidades e renderizar a view "search" com resultados', async () => {
        getBloodNeeds.mockResolvedValue([{ id: 1, hospital: 'ABC' }]);
        req.query.city = 'Campinas';

        await donorController.searchNeeds(req, res);

        expect(getBloodNeeds).toHaveBeenCalledWith('Campinas');
        expect(res.render).toHaveBeenCalledWith('search', {
            title: 'Buscar Necessidades',
            city: 'Campinas',
            needs: [{ id: 1, hospital: 'ABC' }]
        });
    });
    
    // ✅ CORREÇÃO: Erro INESPERADO na busca deve retornar 500.
    test('searchNeeds deve capturar erro inesperado na busca e retornar 500', async () => {
        const unexpectedError = new Error('Erro de rede na busca');
        getBloodNeeds.mockRejectedValue(unexpectedError);
        req.query.city = 'Campinas';

        await donorController.searchNeeds(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.send).toHaveBeenCalledWith('Erro interno do servidor');
        expect(res.render).not.toHaveBeenCalled();
    });

    test('searchNeeds deve renderizar a view "search" sem resultados e com fallback de cidade', async () => {
        getBloodNeeds.mockResolvedValue([]); 
        req.query.city = undefined;

        await donorController.searchNeeds(req, res);

        // Assumindo que o controller não chama a API se o campo 'city' estiver vazio
        expect(getBloodNeeds).not.toHaveBeenCalled(); 
        expect(res.render).toHaveBeenCalledWith('search', {
            title: 'Buscar Necessidades',
            city: 'Localização',
            needs: []
        });
    });
    
    // ----------------------------------------------------
    // TESTES DE renderDetails (DETALHES DA NECESSIDADE)
    // ----------------------------------------------------

    test('renderDetails deve buscar o detalhe e renderizar a view "details" (sucesso)', async () => {
        // Mocka o retorno de todas as necessidades, e o Controller deve filtrar pelo ID
        getBloodNeeds.mockResolvedValue([
            { id: 100, hospital: 'Outro' },
            { id: 101, hospital: 'Hospital Central', urgency: 'Alta' }
        ]);

        req.params.id = '101';

        await donorController.renderDetails(req, res);

        expect(getBloodNeeds).toHaveBeenCalled(); 
        expect(res.render).toHaveBeenCalledWith('details', {
            title: 'Detalhes da Necessidade',
            need: { id: 101, hospital: 'Hospital Central', urgency: 'Alta' }
        });
    });

    // ✅ CORREÇÃO: ID inexistente deve retornar 404.
    test('renderDetails deve retornar 404 para ID inexistente', async () => {
        // Mocka o retorno para garantir que o Controller não encontre o ID
        getBloodNeeds.mockResolvedValue([
            { id: 100, hospital: 'Outro' }
        ]); 

        req.params.id = '999';

        await donorController.renderDetails(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.send).toHaveBeenCalledWith('Necessidade não encontrada.');
        expect(res.render).not.toHaveBeenCalled();
    });

    // ✅ CORREÇÃO: Erro INESPERADO nos detalhes deve retornar 500.
    test('renderDetails deve capturar erro inesperado na busca e retornar 500', async () => {
        const unexpectedError = new Error('Erro de rede nos detalhes');
        getBloodNeeds.mockRejectedValue(unexpectedError);
        req.params.id = '101';

        await donorController.renderDetails(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.send).toHaveBeenCalledWith('Erro interno do servidor');
        expect(res.render).not.toHaveBeenCalled();
    });
});
