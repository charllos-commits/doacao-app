test('GET /details/:id deve retornar 404 para ID inexistente', async () => {
  const id = 9999;
  const response = await request(app).get(`/details/${id}`);
  expect(response.status).toBe(404);
  expect(response.text).toContain('Necessidade não encontrada.');
});