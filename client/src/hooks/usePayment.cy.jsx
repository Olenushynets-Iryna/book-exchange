import { useState } from 'react';
import usePayment from './usePayment';

function Harness() {
  const { payOrder, cancelOrder, isPaying, error } = usePayment();
  const [paid, setPaid] = useState('none');

  return (
    <div>
      <button onClick={async () => setPaid(String(await payOrder(5)))}>
        pay
      </button>
      <button onClick={() => cancelOrder(5)}>cancel</button>
      <p data-cy="paid">{paid}</p>
      <p data-cy="error">{error}</p>
      <p data-cy="paying">{String(isPaying)}</p>
    </div>
  );
}

describe('usePayment', () => {
  it('payOrder: успіх повертає true', () => {
    cy.intercept('POST', '**/orders/5/pay', { statusCode: 200, body: {} });
    cy.mount(<Harness />);
    cy.contains('button', 'pay').click();
    cy.get('[data-cy=paid]').should('have.text', 'true');
    cy.get('[data-cy=paying]').should('have.text', 'false');
  });

  it('payOrder: 409 повертає false і помилку', () => {
    cy.intercept('POST', '**/orders/5/pay', { statusCode: 409, body: {} });
    cy.mount(<Harness />);
    cy.contains('button', 'pay').click();
    cy.get('[data-cy=paid]').should('have.text', 'false');
    cy.get('[data-cy=error]').should(
      'have.text',
      'This book has already been ordered',
    );
  });

  it('payOrder: 500 дає помилку сервера', () => {
    cy.intercept('POST', '**/orders/5/pay', { statusCode: 500, body: {} });
    cy.mount(<Harness />);
    cy.contains('button', 'pay').click();
    cy.get('[data-cy=error]').should('have.text', 'Server error: 500');
  });

  it('cancelOrder: успіх не дає помилки', () => {
    cy.intercept('DELETE', '**/orders/5', { statusCode: 200, body: {} }).as(
      'cancel',
    );
    cy.mount(<Harness />);
    cy.contains('button', 'cancel').click();
    cy.wait('@cancel');
    cy.get('[data-cy=error]').should('have.text', '');
  });

  it('cancelOrder: збій показує помилку', () => {
    cy.intercept('DELETE', '**/orders/5', { statusCode: 500, body: {} });
    cy.mount(<Harness />);
    cy.contains('button', 'cancel').click();
    cy.get('[data-cy=error]').should('have.text', 'Could not cancel the order');
  });
});
