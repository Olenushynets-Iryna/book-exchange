const API_URL = 'http://localhost:4000/api';

describe('Замовлення й оплата', () => {
  it('покупець замовляє книгу й оплачує її', () => {
    cy.login();
    cy.visit('/books/1');
    cy.contains('button', 'Exchange').click();

    cy.url().should('include', '/pay/');
    cy.contains('Payment (Sandbox)').should('be.visible');
    cy.contains('Book: Sherlock Holmes').should('be.visible');
    cy.contains('Amount: 650 UAH').should('be.visible');

    cy.contains('button', 'Pay').click();
    cy.url().should('include', '/orders');
    cy.contains('h2', 'Active').next().should('contain', 'Sherlock Holmes');

    cy.request(`${API_URL}/orders`).then((response) => {
      const order = response.body.find((item) => item.bookId === 1);
      expect(order.status).to.eq('active');
    });
  });

  it('Cancel скасовує неоплачене замовлення', () => {
    cy.login();
    cy.visit('/books/1');
    cy.contains('button', 'Exchange').click();
    cy.url().should('include', '/pay/');

    cy.contains('button', 'Cancel').click();
    cy.url().should('include', '/books/1');

    cy.request(`${API_URL}/orders`).then((response) => {
      expect(response.body).to.have.length(1);
      expect(response.body[0].bookId).to.eq(6);
    });
  });

  it('не можна замовити власну книгу', () => {
    cy.login('seller@test.com');
    cy.visit('/books/1');
    cy.contains('This is your book').should('be.visible');
    cy.contains('button', 'Exchange').should('not.exist');

    cy.request({
      method: 'POST',
      url: `${API_URL}/orders`,
      body: { bookId: 1 },
      failOnStatusCode: false,
    })
      .its('status')
      .should('eq', 403);
  });

  it('вже замовлену книгу замовити не можна', () => {
    cy.login();
    cy.visit('/books/6');
    cy.contains('Alice in Wonderland').should('be.visible');
    cy.contains('button', 'Exchange').click();
    cy.contains('This book has already been ordered').should('be.visible');
  });
});
