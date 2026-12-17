const API_URL = 'http://localhost:4000/api';

function fillNewBook() {
  cy.get('input[name="title"]').type('Dune');
  cy.get('input[name="author"]').type('Frank Herbert');
  cy.get('select[name="genre"]').select('Fantasy');
  cy.get('input[name="price"]').type('300');
  cy.get('select[name="fundraiser"]').select('Azov');
  cy.get('input[name="plot"]').type('Desert planet');
}

describe('Оголошення', () => {
  beforeEach(() => {
    cy.login('seller@test.com');
  });

  it('продавець створює книгу, і вона з’являється в каталозі', () => {
    cy.visit('/account/announcements/new');
    fillNewBook();
    cy.get('button[type="submit"]').click();

    cy.url().should('include', '/account/announcements');
    cy.contains('Dune').should('be.visible');

    cy.visit('/');
    cy.get('article').should('have.length', 7);
    cy.contains('h3', 'Dune').should('be.visible');
  });

  it('створення книги з фото зберігає картинку на сервері', () => {
    cy.visit('/account/announcements/new');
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
    cy.url().should('include', '/account/announcements');

    cy.request(`${API_URL}/books`).then((response) => {
      const book = response.body.find((item) => item.title === 'Dune');
      expect(book.image).to.match(/^http:\/\/localhost:4000\/api\/uploads\//);
    });
  });

  it('продавець редагує свою книгу', () => {
    cy.visit('/account/announcements/2/edit');
    cy.get('input[name="title"]').should('have.value', 'Five little pigs');
    cy.get('input[name="title"]').clear().type('Five little pigs (new)');
    cy.get('button[type="submit"]').click();

    cy.url().should('include', '/account/announcements');
    cy.contains('Five little pigs (new)').should('be.visible');
  });

  it('замовлену книгу редагувати не можна', () => {
    cy.visit('/account/announcements/6/edit');
    cy.get('input[name="title"]').should('have.value', 'Alice in Wonderland');
    cy.get('button[type="submit"]').click();

    cy.contains('This book is already ordered and cannot be edited.').should(
      'be.visible',
    );
  });
});

describe('Чужі оголошення', () => {
  it('покупець не може редагувати книгу продавця', () => {
    cy.login();
    cy.visit('/account/announcements/1/edit');
    cy.contains('You can edit only your own announcements.').should(
      'be.visible',
    );
    cy.get('form').should('not.exist');
  });
});
