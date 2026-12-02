import HomePage from './HomePage';

const books = [
  {
    id: 1,
    title: 'Sherlock Holmes',
    author: 'Arthur Conan Doyle',
    genre: 'Mystery',
    fundraiser: 'Azov',
    price: 650,
    image: null,
  },
  {
    id: 2,
    title: 'Five little pigs',
    author: 'Agatha Christie',
    genre: 'Fantasy',
    fundraiser: 'Azov',
    price: 350,
    image: null,
  },
];

describe('HomePage', () => {
  it('показує книги, завантажені з сервера', () => {
    cy.intercept('GET', '**/books*', books);
    cy.mount(<HomePage />);
    cy.contains('Sherlock Holmes').should('be.visible');
    cy.contains('Five little pigs').should('be.visible');
  });

  it('картки ведуть на сторінку книги', () => {
    cy.intercept('GET', '**/books*', books);
    cy.mount(<HomePage />);
    cy.contains('Sherlock Holmes')
      .closest('a')
      .should('have.attr', 'href', '/books/1');
  });

  it('під час завантаження показує Loading', () => {
    cy.intercept('GET', '**/books*', { delay: 800, body: books });
    cy.mount(<HomePage />);
    cy.contains('Loading...').should('be.visible');
    cy.contains('Sherlock Holmes').should('be.visible');
  });

  it('при помилці сервера показує повідомлення', () => {
    cy.intercept('GET', '**/books*', { statusCode: 500, body: {} });
    cy.mount(<HomePage />);
    cy.contains('Could not load books: Server error: 500').should('be.visible');
  });

  it('якщо книг немає, показує Nothing found', () => {
    cy.intercept('GET', '**/books*', []);
    cy.mount(<HomePage />);
    cy.contains('Nothing found').should('be.visible');
  });

  it('фільтрує за пошуковим запитом', () => {
    cy.intercept('GET', '**/books*', books);
    cy.mount(<HomePage />, { route: '/?q=sherlock' });
    cy.contains('Sherlock Holmes').should('be.visible');
    cy.contains('Five little pigs').should('not.exist');
  });

  it('фільтрує за жанром', () => {
    cy.intercept('GET', '**/books*', books);
    cy.mount(<HomePage />, { route: '/?genre=Fantasy' });
    cy.contains('Five little pigs').should('be.visible');
    cy.contains('Sherlock Holmes').should('not.exist');
  });

  it('фільтрує за ціною', () => {
    cy.intercept('GET', '**/books*', books);
    cy.mount(<HomePage />, { route: '/?minPrice=500' });
    cy.contains('Sherlock Holmes').should('be.visible');
    cy.contains('Five little pigs').should('not.exist');
  });

  it('фільтр без збігів показує Nothing found', () => {
    cy.intercept('GET', '**/books*', books);
    cy.mount(<HomePage />, { route: '/?q=nonexistent' });
    cy.contains('Nothing found').should('be.visible');
  });
});
