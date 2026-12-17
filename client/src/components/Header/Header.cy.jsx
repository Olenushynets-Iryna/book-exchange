import Header from './Header';

const user = { id: 1, name: 'Iryna', email: 'iryna@example.com' };

describe('Header', () => {
  it('показує логотип, пошук і фільтри', () => {
    cy.mount(<Header />);
    cy.get('a[aria-label="Home"]').should('have.attr', 'href', '/');
    cy.get('input[type="search"]').should('be.visible');
    cy.contains('button', 'Genres').should('be.visible');
  });

  it('панель налаштувань спочатку закрита', () => {
    cy.mount(<Header />);
    cy.contains('a', 'Login').should('not.exist');
  });

  it('клік по Genres відкриває список жанрів', () => {
    cy.mount(<Header />);
    cy.contains('button', 'Genres').click();
    cy.contains('button', 'Fantasy').should('be.visible');
  });

  it('повторний клік закриває панель', () => {
    cy.mount(<Header />);
    cy.contains('button', 'Genres').click();
    cy.contains('button', 'Genres').click();
    cy.contains('button', 'Fantasy').should('not.exist');
  });

  describe('гість', () => {
    it('бачить посилання Login і перемикач мови', () => {
      cy.mount(<Header />);
      cy.get('button[aria-label="Settings"]').click();
      cy.contains('a', 'Login').should('have.attr', 'href', '/login');
      cy.contains('button', 'UA').should('be.visible');
    });
  });

  describe('залогінений користувач', () => {
    it('бачить My account і Logout', () => {
      cy.mount(<Header />, { user });
      cy.get('button[aria-label="Settings"]').click();
      cy.contains('a', 'My account').should('have.attr', 'href', '/account');
      cy.contains('button', 'Logout').should('be.visible');
    });

    it('Logout закриває панель і викликає сервер', () => {
      cy.intercept('POST', '**/logout', { statusCode: 200, body: {} }).as(
        'logout',
      );
      cy.mount(<Header />, { user });
      cy.get('button[aria-label="Settings"]').click();
      cy.contains('button', 'Logout').click();
      cy.wait('@logout');
      cy.contains('button', 'Logout').should('not.exist');
    });
  });
});
