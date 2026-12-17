import { Routes, Route } from 'react-router';
import SettingsSection from './SettingsSection';

function TestApp() {
  return (
    <Routes>
      <Route path="/settings" element={<SettingsSection />}>
        <Route path="profile" element={<p>Profile content</p>} />
        <Route path="security" element={<p>Security content</p>} />
        <Route path="notifications" element={<p>Notifications content</p>} />
      </Route>
    </Routes>
  );
}

describe('SettingsSection', () => {
  it('показує три вкладки', () => {
    cy.mount(<TestApp />, { route: '/settings/profile' });
    cy.contains('a', 'Profile').should('be.visible');
    cy.contains('a', 'Security').should('be.visible');
    cy.contains('a', 'Notifications').should('be.visible');
  });

  it('показує вміст активної вкладки', () => {
    cy.mount(<TestApp />, { route: '/settings/profile' });
    cy.contains('Profile content').should('be.visible');
    cy.contains('a', 'Profile').should('have.attr', 'aria-current', 'page');
  });

  it('перемикається між вкладками', () => {
    cy.mount(<TestApp />, { route: '/settings/profile' });
    cy.contains('a', 'Security').click();
    cy.contains('Security content').should('be.visible');
    cy.contains('Profile content').should('not.exist');
    cy.contains('a', 'Notifications').click();
    cy.contains('Notifications content').should('be.visible');
  });
});
