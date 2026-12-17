import { useState } from 'react';
import useCreateOrder from './useCreateOrder';

function Harness() {
  const { createOrder, isSubmitting, error } = useCreateOrder();
  const [result, setResult] = useState('none');

  async function handleClick() {
    const order = await createOrder(1);
    setResult(order ? `order ${order.id}` : 'null');
  }

  return (
    <div>
      <button onClick={handleClick}>create</button>
      <p data-cy="result">{result}</p>
      <p data-cy="error">{error}</p>
      <p data-cy="submitting">{String(isSubmitting)}</p>
    </div>
  );
}

function check(status, body, expectedError) {
  cy.intercept('POST', '**/orders', { statusCode: status, body });
  cy.mount(<Harness />);
  cy.contains('button', 'create').click();
  cy.get('[data-cy=error]').should('have.text', expectedError);
}

describe('useCreateOrder', () => {
  it('успішно створює замовлення', () => {
    cy.intercept('POST', '**/orders', { statusCode: 201, body: { id: 7 } });
    cy.mount(<Harness />);
    cy.contains('button', 'create').click();
    cy.get('[data-cy=result]').should('have.text', 'order 7');
    cy.get('[data-cy=submitting]').should('have.text', 'false');
  });

  it('403: власна книга', () => {
    check(403, {}, 'You cannot order your own book.');
    cy.get('[data-cy=result]').should('have.text', 'null');
  });

  it('404: книгу не знайдено', () => {
    check(404, {}, 'Book not found');
  });

  it('409: вже замовлена', () => {
    check(409, {}, 'This book has already been ordered');
  });

  it('500: помилка сервера', () => {
    check(500, {}, 'Server error: 500');
  });
});
