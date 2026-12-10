import { useLocation } from 'react-router';
import FilterBar from './FilterBar';

function LocationDisplay() {
  const location = useLocation();
  return <p data-cy="search">{location.search}</p>;
}

function mountBar(active, route = '/') {
  const onToggle = cy.stub().as('onToggle');
  cy.mount(
    <>
      <FilterBar active={active} onToggle={onToggle} />
      <LocationDisplay />
    </>,
    { route },
  );
}

describe('FilterBar', () => {
  it('показує три кнопки фільтрів', () => {
    mountBar(null);
    cy.contains('button', 'Price').should('be.visible');
    cy.contains('button', 'Genres').should('be.visible');
    cy.contains('button', 'Fundraisers').should('be.visible');
  });

  it('без активного фільтра панель закрита', () => {
    mountBar(null);
    cy.get('ul').should('not.exist');
    cy.get('input[name="minPrice"]').should('not.exist');
  });

  it('клік по кнопці викликає onToggle з її назвою', () => {
    mountBar(null);
    cy.contains('button', 'Genres').click();
    cy.get('@onToggle').should('have.been.calledWith', 'genres');
  });

  it('активна кнопка має aria-expanded=true', () => {
    mountBar('genres');
    cy.contains('button', 'Genres').should(
      'have.attr',
      'aria-expanded',
      'true',
    );
    cy.contains('button', 'Price').should(
      'have.attr',
      'aria-expanded',
      'false',
    );
  });

  it('кнопки Reset немає, поки фільтрів нема', () => {
    mountBar(null);
    cy.contains('button', 'Reset').should('not.exist');
  });

  describe('панель жанрів', () => {
    it('показує всі 12 жанрів', () => {
      mountBar('genres');
      cy.get('ul li').should('have.length', 12);
    });

    it('клік по жанру додає його в URL', () => {
      mountBar('genres');
      cy.contains('button', 'Fantasy').click();
      cy.get('[data-cy=search]').should('have.text', '?genre=Fantasy');
      cy.get('@onToggle').should('have.been.called');
    });

    it('повторний клік по обраному жанру знімає фільтр', () => {
      mountBar('genres', '/?genre=Fantasy');
      cy.contains('button', 'Fantasy').click();
      cy.get('[data-cy=search]').should('have.text', '');
    });
  });

  describe('панель зборів', () => {
    it('показує всі 6 зборів', () => {
      mountBar('fundraisers');
      cy.get('ul li').should('have.length', 6);
    });

    it('клік по збору додає його в URL', () => {
      mountBar('fundraisers');
      cy.contains('button', 'Azov').click();
      cy.get('[data-cy=search]').should('have.text', '?fundraiser=Azov');
    });
  });

  describe('панель ціни', () => {
    it('показує поля "від" і "до"', () => {
      mountBar('price');
      cy.get('input[name="minPrice"]').should('be.visible');
      cy.get('input[name="maxPrice"]').should('be.visible');
    });

    it('OK додає ціни в URL', () => {
      mountBar('price');
      cy.get('input[name="minPrice"]').type('10');
      cy.get('input[name="maxPrice"]').type('100');
      cy.contains('button', 'OK').click();
      cy.get('[data-cy=search]')
        .should('contain', 'minPrice=10')
        .and('contain', 'maxPrice=100');
      cy.get('@onToggle').should('have.been.called');
    });

    it('підставляє значення з URL', () => {
      mountBar('price', '/?minPrice=5&maxPrice=50');
      cy.get('input[name="minPrice"]').should('have.value', '5');
      cy.get('input[name="maxPrice"]').should('have.value', '50');
    });
  });

  describe('скидання фільтрів', () => {
    it('Reset з’являється і очищає URL', () => {
      mountBar(null, '/?genre=Fantasy');
      cy.contains('button', 'Reset').click();
      cy.get('[data-cy=search]').should('have.text', '');
    });

    it('Reset закриває відкриту панель', () => {
      mountBar('genres', '/?genre=Fantasy');
      cy.contains('button', 'Reset').click();
      cy.get('@onToggle').should('have.been.calledWith', 'genres');
    });
  });
});
