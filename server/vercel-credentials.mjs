import { randomBytes, scryptSync } from 'node:crypto';

const password = randomBytes(24).toString('base64url');
const salt = randomBytes(16).toString('hex');
const hash = scryptSync(password, salt, 64).toString('hex');
console.log('Owner password (save securely): ' + password);
console.log('CRAVE_OWNER_PASSWORD_HASH=scrypt:' + salt + ':' + hash);
console.log('CRAVE_SESSION_SECRET=' + randomBytes(32).toString('hex'));
