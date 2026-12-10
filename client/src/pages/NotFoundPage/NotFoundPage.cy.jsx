import NotFoundPage from './NotFoundPage';

describe('NotFoundPage', () => {
  it('показує 404 і посилання на головну', () => {
    cy.mount(<NotFoundPage />);
    cy.get('h1').should('have.text', '404');
    cy.contains('Page not found').should('be.visible');
    cy.contains('a', 'Back to home').should('have.attr', 'href', '/');
  });
});
