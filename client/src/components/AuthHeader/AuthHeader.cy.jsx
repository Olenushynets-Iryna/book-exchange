import AuthHeader from './AuthHeader';

describe('AuthHeader', () => {
  beforeEach(() => {
    cy.mount(<AuthHeader />);
  });

  it('має логотип-посилання на головну', () => {
    cy.get('a[aria-label="Home"]').should('have.attr', 'href', '/');
    cy.get('a[aria-label="Home"]').contains('B');
  });

  it('має перемикач мови', () => {
    cy.contains('button', 'Eng').should('be.visible');
    cy.contains('button', 'UA').should('be.visible');
  });
});
