/**
 * Simula a comunicação com uma API externa para obter as necessidades de sangue.
 * Esta função é um mock (simulação).
 * @returns {Array} Lista mockada de necessidades de sangue.
 */
function getBloodNeeds(city) {
    console.log(`[API Mock] Buscando necessidades para: ${city}`);
    
    // Dados mockados que seriam retornados por uma API real
    const mockData = [
        { id: 101, hospital: 'Hospital Central', blood_type: 'O+', city: 'João Pessoa', urgency: 'Alta' },
        { id: 102, hospital: 'Maternidade Viva', blood_type: 'A-', city: 'Campina Grande', urgency: 'Média' },
        { id: 103, hospital: 'Clínica Municipal', blood_type: 'B+', city: 'Patos', urgency: 'Média' },
        { id: 104, hospital: 'Hospital Central', blood_type: 'AB-', city: 'Souza', urgency: 'Baixa' }
    ];

    // ✅ COBRE A RAMIFICAÇÃO (BRANCH) QUE RETORNA VAZIO SE NÃO HOUVER CIDADE
    if (!city) {
        return [];
    }
    
    // Filtra os dados mockados pela cidade
    const filteredData = mockData.filter(item => 
        item.city.toLowerCase() === city.toLowerCase()
    );

    return filteredData;
}

/**
 * Simula o cadastro de um novo doador na API externa.
 * @param {Object} donor - Dados do doador.
 * @returns {Object} Status da operação.
 */
function registerDonor(donor) {
    // ✅ COBRE A RAMIFICAÇÃO (BRANCH) DE DADOS INCOMPLETOS
    if (!donor || !donor.name || !donor.blood_type) {
        return { success: false, message: 'Dados incompletos para registro.' };
    }

    // Simulação de validação de tipo sanguíneo
    const validTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    // ✅ COBRE A RAMIFICAÇÃO (BRANCH) DE TIPO SANGUÍNEO INVÁLIDO
    if (!validTypes.includes(donor.blood_type)) {
        return { success: false, message: 'Tipo sanguíneo inválido.' };
    }

    // Lógica de registro mockada (simplesmente retorna sucesso)
    console.log(`[API Mock] Novo doador registrado: ${donor.name} (${donor.blood_type})`);
    // ✅ COBRE A RAMIFICAÇÃO DE SUCESSO
    return { success: true, message: 'Doador registrado com sucesso. Você será notificado sobre as necessidades!' };
}

module.exports = {
    getBloodNeeds,
    registerDonor,
};
