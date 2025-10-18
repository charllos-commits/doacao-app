const { registerDonor, getBloodNeeds } = require('../../src/api/donationAPI');

describe('Teste Unitário: donationAPI (Mock Síncrono)', () => {

    // -------------------------------------------------------------------------
    // TESTES: registerDonor
    // -------------------------------------------------------------------------

    test('Cenário 1: registro bem-sucedido (tipo sanguíneo válido)', () => {
        const donor = { name: 'João Silva', blood_type: 'A+' };
        const result = registerDonor(donor);

        expect(result.success).toBe(true);
        expect(result.message).toContain('Doador João Silva registrado com sucesso');
    });

    test('Cenário 2: registro sem nome deve retornar falha de validação', () => {
        const donor = { name: '', blood_type: 'O-' };
        const result = registerDonor(donor);

        expect(result.success).toBe(false);
        expect(result.message).toContain('Nome ou tipo sanguíneo inválido');
    });

    test('Cenário 3: registro sem tipo sanguíneo deve retornar falha de validação', () => {
        const donor = { name: 'Maria', blood_type: '' };
        const result = registerDonor(donor);

        expect(result.success).toBe(false);
        expect(result.message).toContain('Nome ou tipo sanguíneo inválido');
    });

    // Cobre a lógica de toUpperCase no Controller (assumindo que o Controller chama toUpperCase)
    test('Cenário 4: registro deve aceitar tipo sanguíneo em minúsculas (a+)', () => {
        const donor = { name: 'Pedro', blood_type: 'a+' }; // Minúsculas
        const result = registerDonor(donor);

        expect(result.success).toBe(true);
        expect(result.message).toContain('Doador Pedro registrado com sucesso');
    });

    test('Cenário 5: registro deve falhar com tipo sanguíneo inválido (ZZ)', () => {
        const donor = { name: 'Pedro', blood_type: 'ZZ' };
        const result = registerDonor(donor);

        expect(result.success).toBe(false);
        expect(result.message).toContain('Tipo sanguíneo inválido');
    });

    // -------------------------------------------------------------------------
    // TESTES: getBloodNeeds
    // -------------------------------------------------------------------------

    test('Cenário 6: getBloodNeeds deve retornar todas as necessidades quando a cidade for indefinida/vazia', () => {
        // Isso cobre a ramificação do 'if (city)' na linha 18 do seu donationAPI.js
        const needs = getBloodNeeds(); 
        
        expect(needs.length).toBeGreaterThan(0);
        // Assumindo que o mockdata tem um item com id 101
        expect(needs[0].id).toBe(101); 
    });
    
    test('Cenário 7: getBloodNeeds deve buscar necessidades por cidade (Campinas)', () => {
        const needs = getBloodNeeds('Campinas');

        // Assumindo que o mockdata (linha 102) tem um item para Campinas (ID 102)
        expect(needs.length).toBe(1); 
        expect(needs[0].city).toBe('Campinas');
    });

    test('Cenário 8: getBloodNeeds deve retornar uma lista vazia para uma cidade sem necessidades', () => {
        const needs = getBloodNeeds('CidadeInexistente');

        expect(needs.length).toBe(0); 
    });
    
    test('Cenário 9: getBloodNeeds deve ignorar a capitalização da busca (cobre toLowerCase)', () => {
        // Busca por 'Campinas' em caixa baixa
        const needs = getBloodNeeds('campinas'); 

        expect(needs.length).toBe(1); 
        expect(needs[0].city).toBe('Campinas');
    });
});
