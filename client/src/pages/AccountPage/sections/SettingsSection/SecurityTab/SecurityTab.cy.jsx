import SecurityTab from './SecurityTab';

function fill(current, next, confirm) {
  cy.get('input[name="current"]').type(current);
  cy.get('input[name="next"]').type(next);
  cy.get('input[name="confirm"]').type(confirm);
  cy.get('button[type="submit"]').click();
}

describe('SecurityTab', () => {
  it('показує три поля пароля', () => {
    cy.mount(<SecurityTab />);
    cy.get('input[type="password"]').should('have.length', 3);
    cy.contains('Change password').should('be.visible');
  });

  it('якщо паролі не збігаються, показує помилку і не відправляє запит', () => {
    cy.intercept('PATCH', '**/me/password', cy.spy().as('request'));
    cy.mount(<SecurityTab />);
    fill('old123', 'new12345', 'different');
    cy.contains('The new passwords do not match.').should('be.visible');
    cy.get('@request').should('not.have.been.called');
  });

  it('успішна зміна показує повідомлення і очищає поля', () => {
    cy.intercept('PATCH', '**/me/password', { statusCode: 200, body: {} }).as(
      'change',
    );
    cy.mount(<SecurityTab />);
    fill('old123', 'new12345', 'new12345');
    cy.wait('@change').its('request.body').should('deep.equal', {
      currentPassword: 'old123',
      newPassword: 'new12345',
    });
    cy.contains('Password changed.').should('be.visible');
    cy.get('input[name="current"]').should('have.value', '');
  });

  it('неправильний поточний пароль показує помилку', () => {
    cy.intercept('PATCH', '**/me/password', { statusCode: 403, body: {} });
    cy.mount(<SecurityTab />);
    fill('wrong', 'new12345', 'new12345');
    cy.contains('The current password is incorrect.').should('be.visible');
  });

  it('занадто короткий пароль показує помилку', () => {
    cy.intercept('PATCH', '**/me/password', { statusCode: 400, body: {} });
    cy.mount(<SecurityTab />);
    fill('old123', '123', '123');
    cy.contains('The new password must be at least 6 characters.').should(
      'be.visible',
    );
  });

  it('введення тексту ховає повідомлення про успіх', () => {
    cy.intercept('PATCH', '**/me/password', { statusCode: 200, body: {} });
    cy.mount(<SecurityTab />);
    fill('old123', 'new12345', 'new12345');
    cy.contains('Password changed.').should('be.visible');
    cy.get('input[name="current"]').type('a');
    cy.contains('Password changed.').should('not.exist');
  });
});
