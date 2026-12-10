import { Routes, Route } from 'react-router';
import BookPage from './BookPage';

const book = {
  id: 1,
  userId: 2,
  title: 'Sherlock Holmes',
  author: 'Arthur Conan Doyle',
  genre: 'Fantasy',
  fundraiser: 'Azov',
  price: 650,
  plot: 'A detective solves mysteries in London.',
  image: null,
  user: { name: 'Seller', donated: 100, booksGiven: 3 },
};

function TestApp() {
  return (
    <Routes>
      <Route path="/books/:id" element={<BookPage />} />
      <Route path="/login" element={<p>Login page</p>} />
      <Route path="/pay/:orderId" element={<p>Pay page</p>} />
    </Routes>
  );
}

function mountBook(options = {}) {
  cy.intercept('GET', '**/books/1*', book).as('book');
  cy.mount(<TestApp />, { route: '/books/1', ...options });
}

describe('BookPage', () => {
  it('показує інформацію про книгу', () => {
    mountBook();
    cy.contains('Sherlock Holmes').should('be.visible');
    cy.contains('Arthur Conan Doyle').should('be.visible');
    cy.contains('Fantasy').should('be.visible');
    cy.contains('Azov').should('be.visible');
    cy.contains('A detective solves mysteries').should('exist');
  });

  it('показує дані продавця', () => {
    mountBook();
    cy.contains('Seller').should('be.visible');
    cy.contains('100 UAH').should('be.visible');
    cy.contains('books given').should('be.visible');
  });

  it('під час завантаження показує Loading', () => {
    cy.intercept('GET', '**/books/1*', { delay: 800, body: book });
    cy.mount(<TestApp />, { route: '/books/1' });
    cy.contains('Loading...').should('be.visible');
    cy.contains('Sherlock Holmes').should('be.visible');
  });

  it('якщо книги нема, показує Book not found', () => {
    cy.intercept('GET', '**/books/1*', { statusCode: 404, body: {} });
    cy.mount(<TestApp />, { route: '/books/1' });
    cy.contains('Book not found').should('be.visible');
  });

  it('помилка сервера показує код', () => {
    cy.intercept('GET', '**/books/1*', { statusCode: 500, body: {} });
    cy.mount(<TestApp />, { route: '/books/1' });
    cy.contains('Server error: 500').should('be.visible');
  });

  it('кнопка "Show more" розгортає і згортає сюжет', () => {
    mountBook();
    cy.contains('button', 'Show more').click();
    cy.contains('button', 'Show less').should('be.visible');
    cy.contains('button', 'Show less').click();
    cy.contains('button', 'Show more').should('be.visible');
  });

  it('показує обкладинку, якщо в книги є image', () => {
    cy.intercept('GET', '**/books/1*', { ...book, image: '/uploads/c.png' });
    cy.mount(<TestApp />, { route: '/books/1' });
    cy.contains('Sherlock Holmes').should('be.visible');
    cy.get('div[style*="/uploads/c.png"]').should('exist');
  });

  it('якщо в продавця нема статистики, показує нулі', () => {
    cy.intercept('GET', '**/books/1*', { ...book, user: { name: 'Seller' } });
    cy.mount(<TestApp />, { route: '/books/1' });
    cy.contains('0 UAH').should('be.visible');
  });

  it('гість по кліку на Exchange переходить на логін', () => {
    mountBook();
    cy.wait('@me');
    cy.contains('button', 'Exchange').click();
    cy.contains('Login page').should('be.visible');
  });

  it('власник бачить "This is your book" без кнопки обміну', () => {
    mountBook({ user: { id: 2, name: 'Seller' } });
    cy.contains('This is your book').should('be.visible');
    cy.contains('button', 'Exchange').should('not.exist');
  });

  describe('покупець', () => {
    const buyer = { id: 1, name: 'Iryna' };

    it('Exchange створює замовлення і веде на оплату', () => {
      cy.intercept('POST', '**/orders', {
        statusCode: 201,
        body: { id: 7 },
      }).as('createOrder');
      mountBook({ user: buyer });
      cy.wait('@me');
      cy.contains('Sherlock Holmes').should('be.visible');
      cy.contains('button', 'Exchange').click();
      cy.wait('@createOrder')
        .its('request.body')
        .should('deep.equal', { bookId: 1 });
      cy.contains('Pay page').should('be.visible');
    });

    it('показує помилку, якщо книга вже замовлена', () => {
      cy.intercept('POST', '**/orders', { statusCode: 409, body: {} });
      mountBook({ user: buyer });
      cy.wait('@me');
      cy.contains('Sherlock Holmes').should('be.visible');
      cy.contains('button', 'Exchange').click();
      cy.contains('This book has already been ordered').should('be.visible');
    });

    it('показує помилку при спробі замовити власну книгу', () => {
      cy.intercept('POST', '**/orders', { statusCode: 403, body: {} });
      mountBook({ user: buyer });
      cy.wait('@me');
      cy.contains('Sherlock Holmes').should('be.visible');
      cy.contains('button', 'Exchange').click();
      cy.contains('You cannot order your own book.').should('be.visible');
    });
  });
});
