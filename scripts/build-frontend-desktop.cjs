const { spawnSync } = require('node:child_process');

const env = {
  ...process.env,
  VITE_API_URL: 'http://127.0.0.1:5100/api',
};

const command = process.platform === 'win32'
  ? spawnSync(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', 'npm run build --prefix submit-international-frontend'], { stdio: 'inherit', env })
  : spawnSync('npm', ['run', 'build', '--prefix', 'submit-international-frontend'], { stdio: 'inherit', env });

if (command.error) {
  console.error(command.error);
  process.exit(1);
}
process.exit(command.status ?? 1);
