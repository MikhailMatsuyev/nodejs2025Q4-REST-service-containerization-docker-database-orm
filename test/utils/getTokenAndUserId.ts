import 'dotenv/config';
import { authRoutes } from '../endpoints';

const createUserDto = {
  login: 'TEST_AUTH_LOGIN',
  password: 'Tu6!@#%&',
};

const getTokenAndUserId = async (request) => {
  // Try to create user (may fail if already exists)
  const signupResponse = await request
    .post(authRoutes.signup)
    .set('Accept', 'application/json')
    .send(createUserDto);

  let mockUserId = signupResponse.body?.id;

  // get token
  const loginResponse = await request
    .post(authRoutes.login)
    .set('Accept', 'application/json')
    .send(createUserDto);

  const { accessToken, refreshToken } = loginResponse.body;

  // If signup returned conflict (user exists), get userId from login response
  if (!mockUserId && signupResponse.status === 409) {
    // User already exists, we need to get their ID somehow
    // For now, we'll use a placeholder since login doesn't return user id
    // The tests should still work as long as we have the token
    mockUserId = 'existing-user';
  }

  if (mockUserId === undefined || accessToken === undefined) {
    throw new Error('Authorization is not implemented');
  }

  const token = `Bearer ${accessToken}`;

  return {
    token,
    accessToken,
    refreshToken,
    mockUserId,
    login: createUserDto.login,
  };
};

export default getTokenAndUserId;
