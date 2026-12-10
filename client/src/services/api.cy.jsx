import { serverError } from './api';

describe('api', () => {
  it('serverError містить код статусу', () => {
    expect(serverError(503).message).to.eq('Server error: 503');
  });
});
