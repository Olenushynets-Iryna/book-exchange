import { Routes, Route } from 'react-router';
import OrdersSection from './OrdersSection';
import ProtectedRoute from '../../../../components/ProtectedRoute/ProtectedRoute';

const user = { id: 1, name: 'Iryna' };

const orders = [
  {
    id: 1,
    bookId: 3,
    status: 'active',
    book: { title: 'Active Book', price: 100, image: null },
  },
  {
    id: 2,
    bookId: 4,
    status: 'archive',
    book: { title: 'Archived Book', price: 200, image: null },
  },
  { id: 3, bookId: 5, status: 'active', book: null },
];

function TestApp() {
  return (
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route path="/orders" element={<OrdersSection />} />
      </Route>
    </Routes>
  );
}

function mountOrders() {
  cy.mount(<TestApp />, { route: '/orders', user });
}

describe('OrdersSection', () => {
  it('розділяє замовлення на активні та архівні', () => {
    cy.intercept('GET', '**/orders*', orders);
    mountOrders();
    cy.contains('h2', 'Active').next().should('contain', 'Active Book');
    cy.contains('h2', 'Archive').next().should('contain', 'Archived Book');
  });

  it('картка замовлення веде на сторінку книги', () => {
    cy.intercept('GET', '**/orders*', orders);
    mountOrders();
    cy.contains('Active Book')
      .closest('a')
      .should('have.attr', 'href', '/books/3');
  });

  it('пропускає замовлення без книги', () => {
    cy.intercept('GET', '**/orders*', orders);
    mountOrders();
    cy.contains('Active Book').should('be.visible');
    cy.get('article').should('have.length', 2);
  });

  it('при помилці сервера показує повідомлення', () => {
    cy.intercept('GET', '**/orders*', { statusCode: 500, body: {} });
    mountOrders();
    cy.contains('Could not load orders: Server error: 500').should(
      'be.visible',
    );
  });

  it('під час завантаження показує Loading', () => {
    cy.intercept('GET', '**/orders*', { delay: 800, body: orders });
    mountOrders();
    cy.contains('Loading...').should('be.visible');
    cy.contains('Active Book').should('be.visible');
  });
});
