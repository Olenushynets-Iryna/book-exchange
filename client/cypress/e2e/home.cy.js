describe('Головна сторінка', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('показує всі книги з бази', () => {
    cy.get('article').should('have.length', 6);
    cy.contains('h3', 'Sherlock Holmes').should('be.visible');
    cy.contains('h3', 'Alice in Wonderland').should('be.visible');
  });

  it('відкриває сторінку книги по кліку', () => {
    cy.contains('h3', 'Sherlock Holmes').click();
    cy.url().should('include', '/books/');
    cy.contains('Sherlock Holmes').should('be.visible');
  });
});
