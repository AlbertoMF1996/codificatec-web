import { randomUUID } from 'node:crypto';
import { access, lstat, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import {
  confirmProductionOperation,
  destination,
  openSshExecutable,
  projectDir,
  run,
  runSsh,
  sshOptions,
  sshPort,
} from './production.mjs';

const distDir = join(projectDir, 'dist');
const stagingDir = '/var/www/codificatec-deploy/staging';
const enterStaging = `cd -P '${stagingDir}' && [ "$(pwd -P)" = '${stagingDir}' ]`;

async function validateDistEntry(path) {
  const entry = await lstat(path);
  if (entry.isDirectory()) {
    const names = await readdir(path);
    for (const name of names) {
      await validateDistEntry(join(path, name));
    }
  } else if (!entry.isFile()) {
    throw new Error(`dist contiene un enlace simbólico o un archivo no regular: ${path}`);
  }
}

function transferBatches(sources, fixedArgs) {
  // Margen bajo el límite de CreateProcess, contando comillas y escapes de Windows.
  const argumentCost = (argument) => 2 * argument.length + 3;
  const budget = 24000 - fixedArgs.reduce((size, argument) => size + argumentCost(argument), 0);
  const batches = [];
  let batch = [];
  let size = 0;
  for (const source of sources) {
    const cost = argumentCost(source);
    if (cost > budget) {
      throw new Error(`La ruta supera el límite de argumentos de SCP en Windows: ${source}`);
    }
    if (size + cost > budget) {
      batches.push(batch);
      batch = [];
      size = 0;
    }
    batch.push(source);
    size += cost;
  }
  if (batch.length > 0) {
    batches.push(batch);
  }
  return batches;
}

async function deploy() {
  if (process.argv.includes('--build')) {
    const npmCli = process.env.npm_execpath;
    if (!npmCli) {
      throw new Error('Usa npm run deploy para compilar y publicar.');
    }
    await run('Compilando la web Astro…', process.execPath, [npmCli, 'run', 'build']);
  }

  console.log('Comprobando los archivos requeridos en dist…');
  if (!(await lstat(distDir)).isDirectory()) {
    throw new Error('dist debe ser un directorio y no puede ser un enlace simbólico.');
  }
  const entries = await readdir(distDir, { withFileTypes: true });
  for (const name of ['index.html', 'sitemap.xml', 'robots.txt']) {
    if (!entries.some((entry) => entry.name === name && entry.isFile())) {
      throw new Error(`Falta el archivo requerido dist/${name}.`);
    }
  }
  for (const entry of entries) {
    await validateDistEntry(join(distDir, entry.name));
  }
  const sources = entries.map((entry) => `./${entry.name}`);

  const uuid = randomUUID();
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(uuid) || uuid.length !== 36) {
    throw new Error('El identificador del despliegue no es un UUID válido.');
  }
  const ssh = openSshExecutable('ssh.exe');
  const scp = openSshExecutable('scp.exe');
  const scpOptions = ['-r', '-S', ssh, '-P', sshPort, ...sshOptions];
  const remoteTarget = `${destination}:${stagingDir}/${uuid}/`;
  const batches = transferBatches(sources, [scp, ...scpOptions, remoteTarget]);
  await access(scp);
  await runSsh('Comprobando la conexión SSH…', 'true');
  await runSsh(
    `Creando el staging del despliegue ${uuid}…`,
    `${enterStaging} && umask 077 && mkdir -- '${uuid}'`,
  );

  let publicationStarted = false;
  let publicationComplete = false;
  try {
    for (const [index, batch] of batches.entries()) {
      await run(`Subiendo dist mediante SCP (lote ${index + 1} de ${batches.length})…`,
        scp, [...scpOptions, ...batch, remoteTarget], distDir);
    }
    publicationStarted = true;
    await runSsh('Publicando en producción…', `sudo -n /usr/local/sbin/codificatec-deploy '${uuid}'`, { changesProduction: true });
    publicationComplete = true;
    console.log('Despliegue completado en https://codificatec.es/.');
  } finally {
    if (publicationStarted && !publicationComplete) {
      console.error(`Se conserva el staging ${uuid} porque la publicación no se confirmó.`);
    } else {
      try {
        await runSsh(`Limpiando el staging ${uuid}…`,
          `${enterStaging} && if [ -e './${uuid}' ] || [ -L './${uuid}' ]; then [ -d './${uuid}' ] && [ ! -L './${uuid}' ] && find -P './${uuid}' -xdev -depth -delete; fi`);
      } catch (error) {
        console.error(`No se pudo limpiar el staging ${uuid}. ${error.message}`);
        process.exitCode = 1;
      }
    }
  }
}

try {
  await confirmProductionOperation('¿Publicar en https://codificatec.es/?', deploy);
} catch (error) {
  console.error(`Despliegue detenido. ${error.message}`);
  process.exitCode = 1;
}
