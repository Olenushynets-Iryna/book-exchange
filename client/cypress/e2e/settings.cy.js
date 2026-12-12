const API_URL = 'http://localhost:4000/api';
const SETTINGS_URL = '/account/settings';

describe('Налаштування акаунта', () => {
  beforeEach(() => {
    cy.login(); // buyer@test.com
    cy.visit(SETTINGS_URL);
  });

  it('змінює дані профілю й зберігає їх на сервері', () => {
    cy.get('input[name="name"]').should('have.value', 'Petro');
    cy.get('input[name="name"]').clear().type('Ira');
    cy.get('button[type="submit"]').click();
    cy.contains('Data saved').should('be.visible');

    cy.reload();
    cy.get('input[name="name"]').should('have.value', 'Ira');
  });

  it('змінює пароль, після чого працює лише новий', () => {
    cy.contains('Security').click();
    cy.get('input[name="current"]').type('Test1234');
    cy.get('input[name="next"]').type('NewPass123');
    cy.get('input[name="confirm"]').type('NewPass123');
    cy.get('button[type="submit"]').click();
    cy.contains('Password changed.').should('be.visible');

    cy.request({
      method: 'POST',
      url: `${API_URL}/login`,
      body: { email: 'buyer@test.com', password: 'NewPass123' },
    })
      .its('status')
      .should('eq', 200);

    cy.request({
      method: 'POST',
      url: `${API_URL}/login`,
      body: { email: 'buyer@test.com', password: 'Test1234' },
      failOnStatusCode: false,
    })
      .its('status')
      .should('eq', 401);
  });

  it('неправильний поточний пароль показує помилку', () => {
    cy.contains('Security').click();
    cy.get('input[name="current"]').type('wrong-password');
    cy.get('input[name="next"]').type('NewPass123');
    cy.get('input[name="confirm"]').type('NewPass123');
    cy.get('button[type="submit"]').click();

    cy.contains('The current password is incorrect.').should('be.visible');
  });

  it('вимикає сповіщення про нові збори', () => {
    cy.contains('Notifications').click();
    cy.get('input[type="checkbox"]').eq(1).should('be.checked');
    cy.get('input[type="checkbox"]').eq(1).click();
    cy.get('input[type="checkbox"]').eq(1).should('not.be.checked');

    cy.request(`${API_URL}/me`).then((response) => {
      expect(response.body.notifyFundraisers).to.eq(0);
      expect(response.body.notifyOrders).to.eq(1);
    });
  });
});
