import { useState } from 'react';
import useAuth from '../hooks/useAuth';

function Harness() {
  const auth = useAuth();
  const [message, setMessage] = useState('');

  const run = (action) => async () => {
    setMessage('');
    try {
      await action();
      setMessage('ok');
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <div>
      <p data-cy="user">{auth.user?.name ?? 'guest'}</p>
      <p data-cy="loading">{String(auth.isLoading)}</p>
      <p data-cy="auth">{String(auth.isAuthenticated)}</p>
      <p data-cy="message">{message}</p>
      <button
        data-cy="login"
        onClick={run(() => auth.login('a@b.c', '123456'))}
      >
        login
      </button>
      <button
        data-cy="register"
        onClick={run(() =>
          auth.register({ name: 'Iryna', email: 'a@b.c', password: '123456' }),
        )}
      >
        register
      </button>
      <button data-cy="logout" onClick={run(() => auth.logout())}>
        logout
      </button>
      <button
        data-cy="update"
        onClick={run(() => auth.updateUser({ name: 'Ira' }))}
      >
        update
      </button>
      <button
        data-cy="notifications"
        onClick={run(() => auth.updateNotifications({ notifyOrders: true }))}
      >
        notifications
      </button>
      <button
        data-cy="google"
        onClick={run(() => auth.loginWithGoogle('token'))}
      >
        google
      </button>
      <button
        data-cy="avatar"
        onClick={run(() =>
          auth.uploadAvatar(new File(['x'], 'a.png', { type: 'image/png' })),
        )}
      >
        avatar
      </button>
    </div>
  );
}

const iryna = { id: 1, name: 'Iryna' };

function mountHarness(options = {}) {
  cy.mount(<Harness />, options);
  cy.get('[data-cy=loading]').should('have.text', 'false');
}

describe('AuthProvider', () => {
  describe('початковий стан', () => {
    it('гість: користувача нема', () => {
      mountHarness();
      cy.get('[data-cy=user]').should('have.text', 'guest');
      cy.get('[data-cy=auth]').should('have.text', 'false');
    });

    it('якщо сесія є, завантажує користувача', () => {
      mountHarness({ user: iryna });
      cy.get('[data-cy=user]').should('have.text', 'Iryna');
      cy.get('[data-cy=auth]').should('have.text', 'true');
    });
  });

  describe('login', () => {
    it('успішний вхід зберігає користувача', () => {
      cy.intercept('POST', '**/login', { statusCode: 200, body: iryna });
      mountHarness();
      cy.get('[data-cy=login]').click();
      cy.get('[data-cy=user]').should('have.text', 'Iryna');
    });

    it('401 дає помилку про невірні дані', () => {
      cy.intercept('POST', '**/login', { statusCode: 401, body: {} });
      mountHarness();
      cy.get('[data-cy=login]').click();
      cy.get('[data-cy=message]').should(
        'have.text',
        'Invalid email or password',
      );
    });

    it('500 дає помилку сервера', () => {
      cy.intercept('POST', '**/login', { statusCode: 500, body: {} });
      mountHarness();
      cy.get('[data-cy=login]').click();
      cy.get('[data-cy=message]').should('have.text', 'Server error: 500');
    });
  });

  describe('register', () => {
    it('реєструє і одразу логінить', () => {
      cy.intercept('POST', '**/register', { statusCode: 201, body: {} });
      cy.intercept('POST', '**/login', { statusCode: 200, body: iryna });
      mountHarness();
      cy.get('[data-cy=register]').click();
      cy.get('[data-cy=user]').should('have.text', 'Iryna');
    });

    it('409: email зайнятий', () => {
      cy.intercept('POST', '**/register', { statusCode: 409, body: {} });
      mountHarness();
      cy.get('[data-cy=register]').click();
      cy.get('[data-cy=message]').should(
        'have.text',
        'A user with this email already exists',
      );
    });

    it('400: некоректні дані', () => {
      cy.intercept('POST', '**/register', { statusCode: 400, body: {} });
      mountHarness();
      cy.get('[data-cy=register]').click();
      cy.get('[data-cy=message]').should('contain', 'Please check the entered');
    });

    it('500: помилка сервера', () => {
      cy.intercept('POST', '**/register', { statusCode: 500, body: {} });
      mountHarness();
      cy.get('[data-cy=register]').click();
      cy.get('[data-cy=message]').should('have.text', 'Server error: 500');
    });
  });

  describe('loginWithGoogle', () => {
    it('успішний вхід через Google', () => {
      cy.intercept('POST', '**/auth/google', { statusCode: 200, body: iryna });
      mountHarness();
      cy.get('[data-cy=google]').click();
      cy.get('[data-cy=user]').should('have.text', 'Iryna');
    });

    it('показує повідомлення сервера при помилці', () => {
      cy.intercept('POST', '**/auth/google', {
        statusCode: 401,
        body: { message: 'Bad token' },
      });
      mountHarness();
      cy.get('[data-cy=google]').click();
      cy.get('[data-cy=message]').should('have.text', 'Bad token');
    });

    it('без повідомлення від сервера показує Server error', () => {
      cy.intercept('POST', '**/auth/google', { statusCode: 500, body: {} });
      mountHarness();
      cy.get('[data-cy=google]').click();
      cy.get('[data-cy=message]').should('have.text', 'Server error');
    });
  });

  describe('logout', () => {
    it('очищає користувача', () => {
      cy.intercept('POST', '**/logout', { statusCode: 200, body: {} });
      mountHarness({ user: iryna });
      cy.get('[data-cy=user]').should('have.text', 'Iryna');
      cy.get('[data-cy=logout]').click();
      cy.get('[data-cy=user]').should('have.text', 'guest');
    });

    it('очищає користувача, навіть якщо сервер недоступний', () => {
      cy.intercept('POST', '**/logout', { forceNetworkError: true });
      mountHarness({ user: iryna });
      cy.get('[data-cy=user]').should('have.text', 'Iryna');
      cy.get('[data-cy=logout]').click();
      cy.get('[data-cy=user]').should('have.text', 'guest');
    });
  });

  describe('updateUser', () => {
    it('оновлює дані користувача', () => {
      cy.intercept('PATCH', '**/me', {
        statusCode: 200,
        body: { id: 1, name: 'Ira' },
      });
      mountHarness({ user: iryna });
      cy.get('[data-cy=update]').click();
      cy.get('[data-cy=user]').should('have.text', 'Ira');
    });

    it('409: email вже використовується', () => {
      cy.intercept('PATCH', '**/me', { statusCode: 409, body: {} });
      mountHarness({ user: iryna });
      cy.get('[data-cy=update]').click();
      cy.get('[data-cy=message]').should(
        'have.text',
        'This email is already in use',
      );
    });

    it('400: некоректні дані', () => {
      cy.intercept('PATCH', '**/me', { statusCode: 400, body: {} });
      mountHarness({ user: iryna });
      cy.get('[data-cy=update]').click();
      cy.get('[data-cy=message]').should('contain', 'Please check the entered');
    });

    it('500: помилка сервера', () => {
      cy.intercept('PATCH', '**/me', { statusCode: 500, body: {} });
      mountHarness({ user: iryna });
      cy.get('[data-cy=update]').click();
      cy.get('[data-cy=message]').should('have.text', 'Server error: 500');
    });
  });

  describe('updateNotifications', () => {
    it('оновлює користувача', () => {
      cy.intercept('PATCH', '**/me/notifications', {
        statusCode: 200,
        body: { id: 1, name: 'Notified' },
      });
      mountHarness({ user: iryna });
      cy.get('[data-cy=notifications]').click();
      cy.get('[data-cy=user]').should('have.text', 'Notified');
    });

    it('показує помилку сервера', () => {
      cy.intercept('PATCH', '**/me/notifications', {
        statusCode: 500,
        body: { message: 'Boom' },
      });
      mountHarness({ user: iryna });
      cy.get('[data-cy=notifications]').click();
      cy.get('[data-cy=message]').should('have.text', 'Boom');
    });
  });

  describe('uploadAvatar', () => {
    it('оновлює користувача з новим аватаром', () => {
      cy.intercept('POST', '**/me/avatar', {
        statusCode: 200,
        body: { id: 1, name: 'WithAvatar' },
      });
      mountHarness({ user: iryna });
      cy.get('[data-cy=avatar]').click();
      cy.get('[data-cy=user]').should('have.text', 'WithAvatar');
    });

    it('413: файл завеликий', () => {
      cy.intercept('POST', '**/me/avatar', { statusCode: 413, body: {} });
      mountHarness({ user: iryna });
      cy.get('[data-cy=avatar]').click();
      cy.get('[data-cy=message]').should(
        'have.text',
        'The file is too large (maximum 2 MB).',
      );
    });

    it('500: помилка сервера', () => {
      cy.intercept('POST', '**/me/avatar', { statusCode: 500, body: {} });
      mountHarness({ user: iryna });
      cy.get('[data-cy=avatar]').click();
      cy.get('[data-cy=message]').should('have.text', 'Server error: 500');
    });
  });
});
