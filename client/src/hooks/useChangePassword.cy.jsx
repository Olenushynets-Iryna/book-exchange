import { useState } from 'react';
import useChangePassword from './useChangePassword';

function Harness() {
  const { changePassword, isSubmitting, error } = useChangePassword();
  const [result, setResult] = useState('none');
  return (
    <div>
      <button
        onClick={async () =>
          setResult(String(await changePassword('old', 'new123')))
        }
      >
        change
      </button>
      <p data-cy="result">{result}</p>
      <p data-cy="error">{error ?? 'none'}</p>
      <p data-cy="submitting">{String(isSubmitting)}</p>
    </div>
  );
}

function check(status, expectedError) {
  cy.intercept('PATCH', '**/me/password', { statusCode: status, body: {} });
  cy.mount(<Harness />);
  cy.contains('button', 'change').click();
  cy.get('[data-cy=result]').should('have.text', 'false');
  cy.get('[data-cy=error]').should('have.text', expectedError);
}

describe('useChangePassword', () => {
  it('успіх повертає true і відправляє обидва паролі', () => {
    cy.intercept('PATCH', '**/me/password', { statusCode: 200, body: {} }).as(
      'change',
    );
    cy.mount(<Harness />);
    cy.contains('button', 'change').click();
    cy.wait('@change')
      .its('request.body')
      .should('deep.equal', { currentPassword: 'old', newPassword: 'new123' });
    cy.get('[data-cy=result]').should('have.text', 'true');
    cy.get('[data-cy=submitting]').should('have.text', 'false');
  });

  it('403: неправильний поточний пароль', () => {
    check(403, 'The current password is incorrect.');
  });

  it('400: занадто короткий пароль', () => {
    check(400, 'The new password must be at least 6 characters.');
  });

  it('500: помилка сервера', () => {
    check(500, 'Server error: 500');
  });
});
