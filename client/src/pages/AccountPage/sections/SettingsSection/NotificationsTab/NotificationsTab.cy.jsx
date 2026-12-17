import NotificationsTab from './NotificationsTab';

const user = {
  id: 1,
  name: 'Iryna',
  notifyOrders: 1,
  notifyFundraisers: 0,
};

describe('NotificationsTab', () => {
  it('показує перемикачі з поточними значеннями', () => {
    cy.mount(<NotificationsTab />, { user });
    cy.contains('Get notified about a new order').should('be.visible');
    cy.contains('Get notified about a new fundraiser').should('be.visible');
    cy.get('input[type="checkbox"]').eq(0).should('be.checked');
    cy.get('input[type="checkbox"]').eq(1).should('not.be.checked');
  });

  it('зміна перемикача відправляє на сервер всі налаштування', () => {
    cy.intercept('PATCH', '**/me/notifications', {
      statusCode: 200,
      body: { ...user, notifyFundraisers: 1 },
    }).as('save');
    cy.mount(<NotificationsTab />, { user });
    cy.get('input[type="checkbox"]').eq(0).should('be.checked');
    cy.get('input[type="checkbox"]').eq(1).click();
    cy.wait('@save')
      .its('request.body')
      .should('deep.equal', { notifyOrders: true, notifyFundraisers: true });
    cy.get('input[type="checkbox"]').eq(1).should('be.checked');
  });

  it('помилка сервера показує повідомлення', () => {
    cy.intercept('PATCH', '**/me/notifications', {
      statusCode: 500,
      body: { message: 'Boom' },
    });
    cy.mount(<NotificationsTab />, { user });
    cy.get('input[type="checkbox"]').eq(0).should('be.checked');
    cy.get('input[type="checkbox"]').eq(1).click();
    cy.contains('Boom').should('be.visible');
  });
});
