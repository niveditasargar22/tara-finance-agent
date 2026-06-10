import { Mastra } from '@mastra/core/mastra';
import { PinoLogger } from '@mastra/loggers';
import { LibSQLStore } from '@mastra/libsql';
import { DuckDBStore } from "@mastra/duckdb";
import { MastraCompositeStore } from '@mastra/core/storage';
import { Observability, MastraStorageExporter, MastraPlatformExporter, SensitiveDataFilter } from '@mastra/observability';

import { taraAgent } from './agents/tara-agent';

async function createMastra() {
  return new Mastra({
    agents: { taraAgent },

    storage: new MastraCompositeStore({
      id: 'composite-storage',
      default: new LibSQLStore({
        id: "mastra-storage",
        url: "file:./mastra.db",
      }),
      domains: {
        observability: await new DuckDBStore().getStore('observability'),
      }
    }),

    logger: new PinoLogger({
      name: 'Mastra',
      level: 'info',
    }),

    observability: new Observability({
      configs: {
        default: {
          serviceName: 'mastra',
          exporters: [
            new MastraStorageExporter(),
            new MastraPlatformExporter(),
          ],
          spanOutputProcessors: [
            new SensitiveDataFilter(),
          ],
        },
      },
    }),
  });
}

// Export ready-to-use instance
export const mastra = await createMastra();