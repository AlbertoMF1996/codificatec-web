import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

export const projectDir = fileURLToPath(new URL('../', import.meta.url));
export const destination = 'deploy@5.250.185.208';
export const sshPort = '22';
export const sshOptions = [
  '-i', join(homedir(), '.ssh', 'codificatec_deploy'),
  '-o', 'BatchMode=yes',
  '-o', 'IdentitiesOnly=yes',
  '-o', 'StrictHostKeyChecking=yes',
  '-o', 'ConnectTimeout=10',
  '-o', 'ServerAliveInterval=15',
  '-o', 'ServerAliveCountMax=3',
];

const lockPipe = '\\\\.\\pipe\\codificatec-web-deploy';

function acquireLock() {
  const server = createServer((socket) => socket.destroy());
  return new Promise((resolve, reject) => {
    server.once('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        reject(new Error('Ya hay un despliegue o una restauración en curso en este equipo.'));
      } else {
        reject(new Error(`No se pudo obtener el bloqueo de producción (${error.code}).`));
      }
    });
    server.listen(lockPipe, () => resolve(server));
  });
}

export function openSshExecutable(name) {
  return join(process.env.SystemRoot, 'System32', 'OpenSSH', name);
}

export function run(message, executable, args, cwd = projectDir) {
  console.log(message);
  return new Promise((resolve, reject) => {
    const child = spawn(executable, args, { cwd, stdio: ['ignore', 'inherit', 'inherit'] });
    child.once('error', (error) => reject(new Error(`No se pudo ejecutar ${executable}: ${error.message}`)));
    child.once('close', (code, signal) => {
      if (code === 0) {
        resolve();
      } else {
        const error = new Error(`${message} La operación terminó con ${signal ? `la señal ${signal}` : `el código ${code}`}.`);
        reject(Object.assign(error, { exitCode: code, signal }));
      }
    });
  });
}

export async function runSsh(message, command, { changesProduction = false } = {}) {
  try {
    await run(message, openSshExecutable('ssh.exe'), ['-T', '-p', sshPort, ...sshOptions, destination, command]);
  } catch (error) {
    if (changesProduction && (error.exitCode === 255 || error.signal)) {
      throw new Error(`${error.message} No se pudo confirmar el resultado por SSH. El estado remoto puede ser indeterminado.`, { cause: error });
    }
    throw error;
  }
}

export async function confirmProductionOperation(question, operation) {
  if (process.platform !== 'win32' || !process.env.SystemRoot) {
    throw new Error('Este script requiere Windows y su cliente OpenSSH nativo.');
  }
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new Error('Abre una terminal interactiva para confirmar la operación.');
  }

  const lock = await acquireLock();
  try {
    const terminal = createInterface({ input: process.stdin, output: process.stdout });
    let confirmation;
    try {
      terminal.setPrompt(`${question} Escribe sí para continuar: `);
      terminal.prompt();
      ({ value: confirmation } = await terminal[Symbol.asyncIterator]().next());
    } finally {
      terminal.close();
    }
    if (!/^s[ií]$/i.test(confirmation?.trim() ?? '')) {
      console.log('Operación cancelada.');
      return;
    }

    await operation();
  } finally {
    lock.close();
  }
}
