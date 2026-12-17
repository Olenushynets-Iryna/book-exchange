import { Routes, Route } from 'react-router';
import AccountPage from './AccountPage';

describe('AccountPage', () => {
  it('показує меню, вміст вкладеного маршруту і футер', () => {
    cy.mount(
      <Routes>
        <Route path="/account" element={<AccountPage />}>
          <Route path="announcements" element={<p>Announcements content</p>} />
        </Route>
      </Routes>,
      { route: '/account/announcements', user: { id: 1, name: 'Iryna' } },
    );
    cy.contains('a', 'Orders').should('be.visible');
    cy.contains('Announcements content').should('be.visible');
    cy.contains('All rights reserved.').should('be.visible');
    cy.contains('a', 'Announcement').should(
      'have.attr',
      'aria-current',
      'page',
    );
  });
});
