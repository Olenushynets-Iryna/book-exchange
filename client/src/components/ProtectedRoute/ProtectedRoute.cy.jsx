import { Routes, Route } from 'react-router';
import ProtectedRoute from './ProtectedRoute';

function TestRoutes() {
  return (
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route path="/secret" element={<p>Secret page</p>} />
      </Route>
      <Route path="/login" element={<p>Login page</p>} />
    </Routes>
  );
}

describe('ProtectedRoute', () => {
  it('гостя перенаправляє на /login', () => {
    cy.mount(<TestRoutes />, { route: '/secret' });
    cy.contains('Login page').should('be.visible');
    cy.contains('Secret page').should('not.exist');
  });

  it('залогіненому показує захищену сторінку', () => {
    cy.mount(<TestRoutes />, {
      route: '/secret',
      user: { id: 1, name: 'Iryna' },
    });
    cy.contains('Secret page').should('be.visible');
  });
});
