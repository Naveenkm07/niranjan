declare module 'sql.js' {
  export type SqlValue = number | string | Uint8Array | null;

  export class Statement {
    bind(params?: SqlValue[] | Record<string, SqlValue>): boolean;
    step(): boolean;
    get(params?: SqlValue[]): SqlValue[];
    getAsObject(params?: SqlValue[]): Record<string, SqlValue>;
    reset(): void;
    freemem(): void;
    free(): boolean;
  }

  export class Database {
    constructor(data?: ArrayLike<number> | Buffer | null);
    run(sql: string, params?: SqlValue[]): Database;
    exec(sql: string): { columns: string[]; values: SqlValue[][] }[];
    prepare(sql: string, params?: SqlValue[]): Statement;
    export(): Uint8Array;
    close(): void;
  }

  export interface SqlJsStatic {
    Database: typeof Database;
    Statement: typeof Statement;
  }

  function initSqlJs(config?: {
    locateFile?: (file: string, prefix?: string) => string;
  }): Promise<SqlJsStatic>;

  export default initSqlJs;
}
