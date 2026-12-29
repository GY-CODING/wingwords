import { auth0 } from '@/lib/auth0';
import { GET, POST } from './route';

describe('/api/auth/[auth0]', () => {
  it('hands GET and POST to the Auth0 middleware', () => {
    expect(GET).toBe(auth0.middleware);
    expect(POST).toBe(auth0.middleware);
  });
});
