import { Worker } from "node:worker_threads";

export const runInWorker = async (scriptPath: string, workerData: unknown): Promise<unknown> =>
  new Promise((resolve, reject) => {
    new Worker(scriptPath, { workerData }).once("message", resolve).once("error", reject);
  });
