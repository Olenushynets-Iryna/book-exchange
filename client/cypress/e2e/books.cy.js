describe('Пошук', () => {
  beforeEach(() => {
    cy.visit('/');
    cy.get('article').should('have.length', 6);
  });

  it('залишає лише книги за запитом', () => {
    cy.get('input[placeholder="Search your book"]').type('Sherlock{enter}');
    cy.url().should('include', 'q=Sherlock');
    cy.get('article').should('have.length', 1);
    cy.contains('h3', 'Sherlock Holmes').should('be.visible');
  });

  it('не залежить від регістру літер', () => {
    cy.get('input[placeholder="Search your book"]').type('alice{enter}');
    cy.get('article').should('have.length', 1);
    cy.contains('h3', 'Alice in Wonderland').should('be.visible');
  });
});

describe('Фільтри', () => {
  beforeEach(() => {
    cy.visit('/');
    cy.get('article').should('have.length', 6);
  });

  it('фільтр за жанром', () => {
    cy.contains('button', 'Genres').click();
    cy.contains('button', 'Fantasy').click();
    cy.url().should('include', 'genre=Fantasy');
    cy.get('article').should('have.length', 2);
    cy.contains('h3', 'House of strange children').should('be.visible');
    cy.contains('h3', 'Lockwood & Co Corporation').should('be.visible');
  });

  it('фільтр за збором', () => {
    cy.contains('button', 'Fundraisers').click();
    cy.contains('button', 'Azov').click();
    cy.url().should('include', 'fundraiser=Azov');
    cy.get('article').should('have.length', 2);
    cy.contains('h3', 'Five little pigs').should('be.visible');
    cy.contains('h3', 'Lockwood & Co Corporation').should('be.visible');
  });

  it('фільтр за ціною', () => {
    cy.contains('button', 'Price').click();
    cy.get('input[name="minPrice"]').type('340');
    cy.get('input[name="maxPrice"]').type('400');
    cy.contains('button', 'OK').click();
    cy.get('article').should('have.length', 1);
    cy.contains('h3', 'Five little pigs').should('be.visible');
  });

  it('Reset повертає всі книги', () => {
    cy.contains('button', 'Genres').click();
    cy.contains('button', 'Fantasy').click();
    cy.get('article').should('have.length', 2);
    cy.contains('button', 'Reset').click();
    cy.get('article').should('have.length', 6);
  });
});

describe('Сторінка книги', () => {
  it('гість по кліку на Exchange переходить на логін', () => {
    cy.visit('/books/1');
    cy.contains('Sherlock Holmes').should('be.visible');
    cy.contains('button', 'Exchange').click();
    cy.url().should('include', '/login');
  });
});
