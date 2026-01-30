import { Injectable } from '@nestjs/common';

const appConfig = () => ({
  node_env: process.env.NODE_ENV || 'development', // can be development, test, staging or production
  app_env: (process.env.APP_ENV?.toLowerCase() || 'development') as 'development' | 'test' | 'staging' | 'production', // can be development, test, staging or production
  app_env_type: (process.env.APP_ENV_TYPE?.toLowerCase() || 'test') as 'test' | 'live', // can be test, live

  port: parseInt(process.env.PORT, 10) || 3000,
  jwtsecretkey: process.env.JWTSECRETKEY,
  jwtrefreshsecretkey: process.env.JWTRREFRESHSECRETKEY || 'DEFAULTJWTREFRESHSECRETKEY',
  accesstokenexpires: process.env.ACCESSTOKENEXPIRES || 12 * 60 * 60, // 12 hours
  refreshtokenexpires: process.env.REFRESHTOKENEXPIRES || 2 * 24 * 60 * 60, // 2 days
  database: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017',
    name: process.env.DATABASE_NAME || 'library-book-management',
  },
});

export default appConfig;

export const appConfigInstance = appConfig();

@Injectable()
export class AppConfigService {
  constructor(private readonly _config: ReturnType<typeof appConfig>) {}

  get config() {
    return this._config;
  }
}

export const appConfigService = new AppConfigService(appConfig());
