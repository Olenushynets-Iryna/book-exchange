import { useState } from 'react';
import useFetch from './useFetch';

function Harness({ path }) {
  const { data, isLoading, error } = useFetch(path);
  return (
    <div>
      <p data-cy="loading">{String(isLoading)}</p>
      <p data-cy="data">{data ? JSON.stringify(data) : 'none'}</p>
      <p data-cy="error">{error ?? 'none'}</p>
    </div>
  );
}

function SwitchHarness() {
  const [path, setPath] = useState('/a');
  return (
    <div>
      <button onClick={() => setPath('/b')}>switch</button>
      <Harness path={path} />
    </div>
  );
}

function HideHarness() {
  const [show, setShow] = useState(true);
  return (
    <div>
      <button onClick={() => setShow(false)}>hide</button>
      {show ? <Harness path="/slow" /> : <p>hidden</p>}
    </div>
  );
}

describe('useFetch', () => {
  it('завантажує дані', () => {
    cy.intercept('GET', '**/a', { name: 'first' });
    cy.mount(<Harness path="/a" />);
    cy.get('[data-cy=loading]').should('have.text', 'false');
    cy.get('[data-cy=data]').should('contain', 'first');
    cy.get('[data-cy=error]').should('have.text', 'none');
  });

  it('спочатку isLoading=true', () => {
    cy.intercept('GET', '**/a', { delay: 500, body: { name: 'first' } });
    cy.mount(<Harness path="/a" />);
    cy.get('[data-cy=loading]').should('have.text', 'true');
    cy.get('[data-cy=loading]').should('have.text', 'false');
  });

  it('помилка сервера дає error', () => {
    cy.intercept('GET', '**/a', { statusCode: 500, body: {} });
    cy.mount(<Harness path="/a" />);
    cy.get('[data-cy=error]').should('have.text', 'Server error: 500');
    cy.get('[data-cy=data]').should('have.text', 'none');
  });

  it('при зміні шляху завантажує нові дані', () => {
    cy.intercept('GET', '**/a', { name: 'first' });
    cy.intercept('GET', '**/b', { name: 'second' });
    cy.mount(<SwitchHarness />);
    cy.get('[data-cy=data]').should('contain', 'first');
    cy.contains('button', 'switch').click();
    cy.get('[data-cy=data]').should('contain', 'second');
  });

  it('при розмонтуванні скасовує запит без помилок', () => {
    cy.intercept('GET', '**/slow', { delay: 800, body: { name: 'late' } });
    cy.mount(<HideHarness />);
    cy.contains('button', 'hide').click();
    cy.contains('hidden').should('be.visible');
  });
});
