import Logo from './Logo';

describe('Logo', () => {
  it('показує літери B та E', () => {
    cy.mount(<Logo />);
    cy.contains('span', 'B').should('be.visible');
    cy.contains('span', 'E').should('be.visible');
  });

  it('без size не задає font-size', () => {
    cy.mount(<Logo />);
    cy.get('span').first().parent().should('not.have.attr', 'style');
  });

  it('з size задає font-size', () => {
    cy.mount(<Logo size="40px" />);
    cy.get('span').first().parent().should('have.css', 'font-size', '40px');
  });
});
