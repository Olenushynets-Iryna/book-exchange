import { Routes, Route } from 'react-router';
import AnnouncementForm from './AnnouncementForm';

const book = {
  id: 3,
  title: 'Sherlock Holmes',
  author: 'Arthur Conan Doyle',
  genre: 'Mystery',
  price: 650,
  fundraiser: 'Azov',
  plot: 'A detective story',
  image: null,
};

function TestApp({ bookProp = null }) {
  return (
    <Routes>
      <Route path="/form" element={<AnnouncementForm book={bookProp} />} />
      <Route path="/account/announcements" element={<p>List page</p>} />
    </Routes>
  );
}

function fillNewBook() {
  cy.get('input[name="title"]').type('Dune');
  cy.get('input[name="author"]').type('Frank Herbert');
  cy.get('select[name="genre"]').select('Fantasy');
  cy.get('input[name="price"]').type('300');
  cy.get('select[name="fundraiser"]').select('Azov');
  cy.get('input[name="plot"]').type('Desert planet');
}

describe('AnnouncementForm', () => {
  describe('нова книга', () => {
    it('показує порожню форму', () => {
      cy.mount(<TestApp />, { route: '/form' });
      cy.get('h1').should('have.text', 'About the book');
      cy.get('input[name="title"]').should('have.value', '');
      cy.get('select[name="genre"]').should('have.value', null);
      cy.get('button[type="submit"]').should('have.text', 'Add');
    });

    it('має 12 жанрів і 6 зборів у списках', () => {
      cy.mount(<TestApp />, { route: '/form' });
      cy.get('select[name="genre"] option').should('have.length', 13);
      cy.get('select[name="fundraiser"] option').should('have.length', 7);
    });

    it('після збереження створює книгу і повертає до списку', () => {
      cy.intercept('POST', '**/books', { statusCode: 201, body: { id: 9 } }).as(
        'create',
      );
      cy.mount(<TestApp />, { route: '/form' });
      fillNewBook();
      cy.get('button[type="submit"]').click();
      cy.wait('@create');
      cy.contains('List page').should('be.visible');
    });

    it('відправляє також обране фото', () => {
      cy.intercept('POST', '**/books', { statusCode: 201, body: { id: 9 } }).as(
        'create',
      );
      cy.mount(<TestApp />, { route: '/form' });
      fillNewBook();
      cy.get('input[type="file"]').selectFile(
        {
          contents: Cypress.Buffer.from('fake image'),
          fileName: 'cover.png',
          mimeType: 'image/png',
        },
        { force: true },
      );
      cy.get('button[type="submit"]').click();
      cy.wait('@create');
      cy.contains('List page').should('be.visible');
    });

    it('помилка сервера показує повідомлення і лишає на формі', () => {
      cy.intercept('POST', '**/books', { statusCode: 500, body: {} });
      cy.mount(<TestApp />, { route: '/form' });
      fillNewBook();
      cy.get('button[type="submit"]').click();
      cy.contains('Server error: 500').should('be.visible');
      cy.contains('List page').should('not.exist');
    });
  });

  describe('редагування', () => {
    it('підставляє дані книги', () => {
      cy.mount(<TestApp bookProp={book} />, { route: '/form' });
      cy.get('h1').should('have.text', 'Edit announcement');
      cy.get('input[name="title"]').should('have.value', 'Sherlock Holmes');
      cy.get('select[name="genre"]').should('have.value', 'Mystery');
      cy.get('input[name="price"]').should('have.value', '650');
      cy.get('button[type="submit"]').should('have.text', 'Save');
    });

    it('збереження відправляє PATCH і повертає до списку', () => {
      cy.intercept('PATCH', '**/books/3', { statusCode: 200, body: book }).as(
        'update',
      );
      cy.mount(<TestApp bookProp={book} />, { route: '/form' });
      cy.get('input[name="title"]').clear().type('New title');
      cy.get('button[type="submit"]').click();
      cy.wait('@update');
      cy.contains('List page').should('be.visible');
    });

    it('чужа книга показує помилку', () => {
      cy.intercept('PATCH', '**/books/3', { statusCode: 403, body: {} });
      cy.mount(<TestApp bookProp={book} />, { route: '/form' });
      cy.get('button[type="submit"]').click();
      cy.contains('You can edit only your own books.').should('be.visible');
    });

    it('замовлена книга не редагується', () => {
      cy.intercept('PATCH', '**/books/3', { statusCode: 409, body: {} });
      cy.mount(<TestApp bookProp={book} />, { route: '/form' });
      cy.get('button[type="submit"]').click();
      cy.contains('This book is already ordered and cannot be edited.').should(
        'be.visible',
      );
    });
  });
});
