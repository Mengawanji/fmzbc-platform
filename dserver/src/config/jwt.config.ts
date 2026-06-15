import { registerAs } from '@nestjs/config';

export default registerAs('jwt', () => ({
  secret:            process.env.JWT_SECRET ?? 'CHANGE_ME_IN_PRODUCTION',
  expiresIn:         process.env.JWT_EXPIRES_IN ?? '15m',
  refreshExpiryDays: parseInt(process.env.JWT_REFRESH_DAYS ?? '7', 10),
}));