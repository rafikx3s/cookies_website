import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { randomBytes, scryptSync } from 'node:crypto';

if (!process.stdin.isTTY || !process.stdout.isTTY) {
  console.error('Run this command in an interactive terminal.');
  process.exit(1);
}

const muted = new Writable({ write(_chunk, _encoding, callback) { callback(); } });
const input = createInterface({ input: process.stdin, output: muted, terminal: true });
input.on('SIGINT', () => { input.close(); process.exit(1); });
const ask = label => new Promise(resolve => {
  process.stdout.write(label);
  input.question('', answer => { process.stdout.write('\n'); resolve(answer); });
});

try {
  const password = await ask('New owner password (hidden): ');
  if (password.length < 12 || password.length > 256) {
    console.error('Use a password between 12 and 256 characters.');
    process.exitCode = 1;
  } else if (password !== await ask('Confirm password (hidden): ')) {
    console.error('Passwords do not match.');
    process.exitCode = 1;
  } else {
    const salt = randomBytes(16).toString('hex');
    const hash = scryptSync(password, salt, 64).toString('hex');
    console.log('CRAVE_OWNER_PASSWORD_HASH=scrypt:' + salt + ':' + hash);
  }
} finally {
  input.close();
}
