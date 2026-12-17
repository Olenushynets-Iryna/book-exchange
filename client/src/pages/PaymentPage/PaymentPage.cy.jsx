import { Routes, Route } from 'react-router';
import PaymentPage from './PaymentPage';
import ProtectedRoute from '../../components/ProtectedRoute/ProtectedRoute';

const user = { id: 1, name: 'Iryna' };

const order = {
  id: 5,
  userId: 1,
  bookId: 3,
  status: 'pending',
  book: { title: 'Sherlock Holmes', price: 650 },
};

function TestApp() {
  return (
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route path="/pay/:orderId" element={<PaymentPage />} />
      </Route>
      <Route path="/account/orders" element={<p>Orders page</p>} />
      <Route path="/books/:id" element={<p>Book page</p>} />
    </Routes>
  );
}

function mountPayment(orderResponse = order) {
  cy.intercept('GET', '**/orders/5', orderResponse);
  cy.mount(<TestApp />, { route: '/pay/5', user });
}

describe('PaymentPage', () => {
  it('показує книгу та суму до сплати', () => {
    mountPayment();
    cy.contains('Payment (Sandbox)').should('be.visible');
    cy.contains('Book: Sherlock Holmes').should('be.visible');
    cy.contains('Amount: 650 UAH').should('be.visible');
  });

  it('успішна оплата веде на сторінку замовлень', () => {
    cy.intercept('POST', '**/orders/5/pay', { statusCode: 200, body: {} }).as(
      'pay',
    );
    mountPayment();
    cy.contains('button', 'Pay').click();
    cy.wait('@pay');
    cy.contains('Orders page').should('be.visible');
  });

  it('помилка оплати показує повідомлення', () => {
    cy.intercept('POST', '**/orders/5/pay', { statusCode: 409, body: {} });
    mountPayment();
    cy.contains('button', 'Pay').click();
    cy.contains('This book has already been ordered').should('be.visible');
  });

  it('Cancel видаляє замовлення і повертає на сторінку книги', () => {
    cy.intercept('DELETE', '**/orders/5', { statusCode: 200, body: {} }).as(
      'cancel',
    );
    mountPayment();
    cy.contains('button', 'Cancel').click();
    cy.wait('@cancel');
    cy.contains('Book page').should('be.visible');
  });

  it('оплачене замовлення недоступне для оплати', () => {
    mountPayment({ ...order, status: 'paid' });
    cy.contains('This order is not available for payment').should('be.visible');
  });

  it('чуже замовлення недоступне для оплати', () => {
    mountPayment({ ...order, userId: 99 });
    cy.contains('This order is not available for payment').should('be.visible');
  });

  it('якщо замовлення не знайдено, показує помилку', () => {
    cy.intercept('GET', '**/orders/5', { statusCode: 404, body: {} });
    cy.mount(<TestApp />, { route: '/pay/5', user });
    cy.contains('Order not found (Server error: 404)').should('be.visible');
  });
});
