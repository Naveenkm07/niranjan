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

  const DatabaseConstructor: new (buffer?: Uint8Array | null) => Database;
  export default DatabaseConstructor;
  export { Database, Statement };
}
