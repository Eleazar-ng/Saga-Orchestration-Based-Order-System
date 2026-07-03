import { Global, Module, OnModuleDestroy, OnModuleInit, DynamicModule, Provider, Logger } from '@nestjs/common';
import { Connection, Client } from '@temporalio/client';
import { Worker, bundleWorkflowCode } from '@temporalio/worker';

export interface TemporalModuleOptions {
  address?: string;          // Temporal server address (defaults to localhost:7233)
  namespace?: string;        // Temporal namespace (defaults to default)
  taskQueue?: string;        // Unique queue for this specific microservice
  activities?: any;          // Key-value object of NestJS activity implementations
  workflowsPath?: string;    // Direct file path to this service's workflows (if any)
}

@Global() // Makes the Temporal Client globally injectable across the importing app
@Module({})
export class TemporalModule implements OnModuleInit, OnModuleDestroy {
  private static options: TemporalModuleOptions;
  private worker: Worker | null = null;
  private readonly logger = new Logger(TemporalModule.name);

  static register(options: TemporalModuleOptions): DynamicModule {
    this.options = options;
    console.log(this.options)

    // 1. Create the Temporal Client connection provider
    const clientProvider: Provider = {
      provide: 'TEMPORAL_CLIENT',
      useFactory: async () => {
        const connection = await Connection.connect({ 
          address: options.address || 'localhost:7233' 
        });
        return new Client({ connection, namespace: options.namespace || 'default' });
      },
    };

    return {
      module: TemporalModule,
      providers: [clientProvider],
      exports: ['TEMPORAL_CLIENT'], // Allows controllers/services to inject the client
    };
  }

  async onModuleInit() {
    const opts = TemporalModule.options;

    // 2. If the service didn't provide a taskQueue or activities/workflows, don't boot a worker
    if (!opts.taskQueue || (!opts.activities && !opts.workflowsPath)) return;

    const workerConfig: any = {
      namespace: opts.namespace || 'default',
      address: opts.address || 'localhost:7233',
      taskQueue: opts.taskQueue,
    };

    // 3. Attach activities if provided
    if (opts.activities) {
      workerConfig.activities = opts.activities;
    }

    // 4. Bundle and attach workflows if provided (safely dealing with Webpack)
    if (opts.workflowsPath) {
      workerConfig.workflowBundle = await bundleWorkflowCode({
        workflowsPath: opts.workflowsPath,
      });
    }

    // 5. Build and start the worker completely behind the scenes
    this.worker = await Worker.create(workerConfig);
    this.worker.run().catch((err) =>
      this.logger.error('Temporal Worker crashed unexpectedly', err),
    );; // Starts polling the Temporal task queue asynchronously

    this.logger.log(`Temporal Worker started on queue "order-task-queue"`);
    console.log(`[Temporal] Worker successfully started for queue: ${opts.taskQueue}`);
  }

  async onModuleDestroy() {
    if (this.worker) {
      await this.worker.shutdown();
      this.logger.log('Temporal Worker shut down gracefully');
      console.log(`[Temporal] Worker gracefully shut down.`);
    }
  }
}
