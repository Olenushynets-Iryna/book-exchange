import BookCard from './BookCard';

describe('BookCard', () => {
  it('показує назву та ціну', () => {
    cy.mount(<BookCard title="Sherlock Holmes" price={650} />);
    cy.contains('h3', 'Sherlock Holmes').should('be.visible');
    cy.contains('650 UAH').should('be.visible');
  });

  it('не показує ціну, якщо її немає', () => {
    cy.mount(<BookCard title="Free book" />);
    cy.contains('UAH').should('not.exist');
  });

  it('не показує картинку, якщо image порожній', () => {
    cy.mount(<BookCard title="No cover" />);
    cy.get('img').should('not.exist');
  });

  it('для /uploads/... бере картинку з сервера', () => {
    cy.mount(<BookCard title="Uploaded" image="/uploads/a.jpg" />);
    cy.get('img')
      .should('have.attr', 'alt', 'Uploaded')
      .and('have.attr', 'src')
      .and('include', '/uploads/a.jpg');
  });

  it('інші шляхи залишає без змін', () => {
    cy.mount(<BookCard title="Local" image="/covers/local.png" />);
    cy.get('img').should('have.attr', 'src', '/covers/local.png');
  });

  it('без to — це не посилання', () => {
    cy.mount(<BookCard title="Plain" />);
    cy.get('a').should('not.exist');
  });

  it('з to — посилання на сторінку книги', () => {
    cy.mount(<BookCard title="Linked" to="/books/5" />);
    cy.get('a').should('have.attr', 'href', '/books/5');
  });
});
