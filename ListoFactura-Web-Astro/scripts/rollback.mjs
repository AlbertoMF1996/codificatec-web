import { confirmProductionOperation, runSsh } from './production.mjs';

try {
  await confirmProductionOperation('¿Restaurar la web en producción en https://codificatec.es/?', async () => {
    await runSsh('Restaurando la web en producción…', 'sudo -n /usr/local/sbin/codificatec-rollback', { changesProduction: true });
    console.log('Restauración completada en https://codificatec.es/.');
  });
} catch (error) {
  console.error(`Restauración detenida. ${error.message}`);
  process.exitCode = 1;
}
