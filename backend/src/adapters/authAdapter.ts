import crypto from 'node:crypto';
import { CognitoJwtVerifier } from 'aws-jwt-verify';
import { AppConfig } from '../config';

export interface AuthUser {
  userId: string;
  email: string;
  authMode: 'cognito' | 'local-dev';
}

export class AuthAdapter {
  private cognitoVerifier: ReturnType<typeof CognitoJwtVerifier.create> | null = null;

  constructor(private config: AppConfig) {
    if (config.mode === 'aws' && config.cognitoUserPoolId && config.cognitoClientId) {
      this.cognitoVerifier = CognitoJwtVerifier.create({
        userPoolId: config.cognitoUserPoolId,
        tokenUse: 'id',
        clientId: config.cognitoClientId,
      });
    }
  }

  hashPassword(password: string): string {
    return crypto.createHash('sha256').update(password).digest('hex');
  }

  signLocalToken(userId: string, email: string): string {
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(
      JSON.stringify({
        sub: userId,
        email,
        mode: 'local-dev',
        exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7,
      })
    ).toString('base64url');
    const sig = crypto
      .createHmac('sha256', this.config.localJwtSecret)
      .update(`${header}.${payload}`)
      .digest('base64url');
    return `${header}.${payload}.${sig}`;
  }

  async verifyToken(token: string): Promise<AuthUser | null> {
    if (!token) return null;

    if (this.cognitoVerifier) {
      try {
        const payload = await this.cognitoVerifier.verify(token);
        return {
          userId: String(payload.sub),
          email: String(payload.email || ''),
          authMode: 'cognito',
        };
      } catch {
        return null;
      }
    }

    // Local development adapter (explicitly marked as local-dev)
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, payload, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', this.config.localJwtSecret)
      .update(`${header}.${payload}`)
      .digest('base64url');
    if (sig !== expectedSig) return null;

    try {
      const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
        sub: string;
        email: string;
        exp: number;
      };
      if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) {
        return null;
      }
      return {
        userId: decoded.sub,
        email: decoded.email,
        authMode: 'local-dev',
      };
    } catch {
      return null;
    }
  }
}
