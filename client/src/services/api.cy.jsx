import { fileUrl, serverError } from './api';

describe('api', () => {
  it('fileUrl повертає null для порожнього шляху', () => {
    expect(fileUrl(null)).to.eq(null);
    expect(fileUrl('')).to.eq(null);
  });

  it('fileUrl додає шлях до адреси сервера', () => {
    expect(fileUrl('/uploads/a.png')).to.match(/\/uploads\/a\.png$/);
  });

  it('serverError містить код статусу', () => {
    expect(serverError(503).message).to.eq('Server error: 503');
  });
});
