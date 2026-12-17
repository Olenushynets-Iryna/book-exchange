const API_URL = 'http://localhost:4000/api';

beforeEach(() => {
  cy.task('db:reset');
});

Cypress.Commands.add(
  'login',
  (email = 'buyer@test.com', password = 'Test1234') => {
    cy.request({
      method: 'POST',
      url: `${API_URL}/login`,
      body: { email, password },
    });
  },
);
