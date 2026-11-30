declare module 'sql.js' {
  class Database {
    constructor(buffer?: Uint8Array | null);
    exec(sql: string): void;
    prepare(sql: string): Statement;
    export(): Uint8Array;
  }

  class Statement {
    bind(params: unknown[]): this;
    step(): boolean;
    get(): Record<string, unknown>;
    reset(): this;
    free(): void;
  }

  function initSqlJs(opts?: { locateFile?: (file: string) => string }): Promise<{
    Database: typeof Database;
    Statement: typeof Statement;
  }>;

  export default initSqlJs;
  export { Database, Statement };
}
