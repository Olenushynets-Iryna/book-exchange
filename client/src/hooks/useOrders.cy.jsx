import useOrders from './useOrders';
import useAuth from './useAuth';

function Harness() {
  const { orders, isLoading, error } = useOrders();
  return (
    <div>
      <p data-cy="loading">{String(isLoading)}</p>
      <p data-cy="ids">{orders.map((o) => o.id).join(',')}</p>
      <p data-cy="error">{error ?? 'none'}</p>
    </div>
  );
}

function Gate({ children }) {
  const { user } = useAuth();
  return user ? children : <p>waiting</p>;
}

function mountHook() {
  cy.mount(
    <Gate>
      <Harness />
    </Gate>,
    { user: { id: 1, name: 'Iryna' } },
  );
}

describe('useOrders', () => {
  it('завантажує замовлення користувача і відкидає ті, що без книги', () => {
    cy.intercept('GET', '**/orders*', [
      { id: 1, book: { title: 'Dune' } },
      { id: 2, book: null },
      { id: 3, book: { title: 'It' } },
    ]).as('orders');
    mountHook();
    cy.wait('@orders').its('request.url').should('include', 'userId=1');
    cy.get('[data-cy=ids]').should('have.text', '1,3');
  });

  it('при помилці повертає порожній список', () => {
    cy.intercept('GET', '**/orders*', { statusCode: 500, body: {} });
    mountHook();
    cy.get('[data-cy=error]').should('have.text', 'Server error: 500');
    cy.get('[data-cy=ids]').should('have.text', '');
  });
});
