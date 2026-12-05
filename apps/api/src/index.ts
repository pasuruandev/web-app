import '@/config/timezone';
import cluster from 'node:cluster';
import os from 'node:os';
import process from 'node:process';

const isClusterEnabled =
  process.env.ENABLE_CLUSTER === 'true' || process.env.MULTI_THREAD === 'true';

if (isClusterEnabled && cluster.isPrimary) {
  const numCPUs =
    Number(process.env.CLUSTER_WORKERS) || os.availableParallelism();
  console.log(
    `Primary ${process.pid} is running in cluster mode. Forking ${numCPUs} workers...`,
  );

  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }

  cluster.on('exit', (worker, code, signal) => {
    console.log(
      `Worker ${worker.process.pid} died (code: ${code}, signal: ${signal}). Restarting worker...`,
    );
    cluster.fork();
  });
} else {
  await import('./server');
  if (isClusterEnabled) {
    console.log(`Worker ${process.pid} started`);
  } else {
    console.log(
      `Application started in single-process mode (PID: ${process.pid})`,
    );
  }
}

export type { App } from './server';
