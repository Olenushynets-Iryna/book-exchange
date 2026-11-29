import HomePage from './HomePage';

const books = [
  {
    id: 1,
    title: 'Sherlock Holmes',
    author: 'Arthur Conan Doyle',
    genre: 'Detective',
    fundraiser: 'Fund',
    price: 650,
    image: null,
  },
  {
    id: 2,
    title: 'Five little pigs',
    author: 'Agatha Christie',
    genre: 'Detective',
    fundraiser: 'Fund',
    price: 350,
    image: null,
  },
];

describe('HomePage', () => {
  it('shows books loaded from the server', () => {
    cy.intercept('GET', '**/books*', books);
    cy.mount(<HomePage />);
    cy.contains('Sherlock Holmes').should('be.visible');
    cy.contains('Five little pigs').should('be.visible');
  });
});
