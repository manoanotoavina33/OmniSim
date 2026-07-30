import * as SQLite from "expo-sqlite";

export type TransactionType =
  | "RECHARGE_CARD"
  | "RECHARGE_MOBILE_MONEY"
  | "TRANSFER"
  | "LOAN"
  | "WITHDRAW";

export interface TransactionRecord {
  type: TransactionType;
  operatorId: string;
  amount: number | null;
  code?: string | null;
  recipient?: string | null;
  success: boolean;
  timestamp: number;
}

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync("omnisim.db").then(async (db) => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS transactions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          type TEXT NOT NULL,
          operatorId TEXT NOT NULL,
          amount REAL,
          code TEXT,
          recipient TEXT,
          success INTEGER NOT NULL,
          timestamp INTEGER NOT NULL
        );
      `);
      return db;
    });
  }
  return dbPromise;
}

export async function saveTransaction(record: TransactionRecord) {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO transactions (type, operatorId, amount, code, recipient, success, timestamp)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      record.type,
      record.operatorId,
      record.amount,
      record.code ?? null,
      record.recipient ?? null,
      record.success ? 1 : 0,
      record.timestamp,
    ]
  );
}

export async function getHistory(limit = 50): Promise<TransactionRecord[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<any>(
    `SELECT * FROM transactions ORDER BY timestamp DESC LIMIT ?`,
    [limit]
  );
  return rows.map((r) => ({
    type: r.type,
    operatorId: r.operatorId,
    amount: r.amount,
    code: r.code,
    recipient: r.recipient,
    success: !!r.success,
    timestamp: r.timestamp,
  }));
}
