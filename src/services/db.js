import * as SQLite from 'expo-sqlite';

const DB_NAME = 'dharhisab.db';

let db = null;

export const openDb = () => {
  if (!db) {
    db = SQLite.openDatabase(DB_NAME);
  }
  return db;
};

const exec = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    const database = openDb();
    database.run(sql, params, (err, result) => {
      if (err) reject(err);
      else resolve(result);
    });
  });
};

const all = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    const database = openDb();
    database.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows || []);
    });
  });
};

const getFirst = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    const database = openDb();
    database.getFirstAsync
      ? database.getFirstAsync(sql, params).then(resolve).catch(reject)
      : database.all(sql, params, (err, rows) => {
          if (err) reject(err);
          else resolve((rows && rows[0]) || null);
        });
  });
};

export const initDb = async () => {
  const database = openDb();
  await new Promise((resolve, reject) => {
    database.exec(
      [
        `CREATE TABLE IF NOT EXISTS customers (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          phone TEXT,
          notes TEXT,
          created_at TEXT NOT NULL
        );`,
        `CREATE TABLE IF NOT EXISTS transactions (
          id TEXT PRIMARY KEY,
          customer_id TEXT NOT NULL,
          type TEXT NOT NULL CHECK(type IN ('debt','payment')),
          amount REAL NOT NULL,
          date TEXT NOT NULL,
          note TEXT,
          created_at TEXT NOT NULL,
          FOREIGN KEY(customer_id) REFERENCES customers(id)
        );`,
        `CREATE INDEX IF NOT EXISTS idx_transactions_customer ON transactions(customer_id);`,
        `CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);`,
      ].join(';'),
      (err) => {
        if (err) reject(err);
        else resolve();
      }
    );
  });
};

// ---------- Customers ----------
export const addCustomer = async (customer) => {
  await exec(
    `INSERT INTO customers (id, name, phone, notes, created_at) VALUES (?, ?, ?, ?, ?)`,
    [customer.id, customer.name, customer.phone || '', customer.notes || '', customer.created_at]
  );
  return customer;
};

export const getCustomers = async () => {
  return all(`SELECT * FROM customers ORDER BY name COLLATE NOCASE ASC`);
};

export const getCustomer = async (id) => {
  return getFirst(`SELECT * FROM customers WHERE id = ?`, [id]);
};

export const updateCustomer = async (id, fields) => {
  const sets = [];
  const params = [];
  if (fields.name !== undefined) { sets.push('name = ?'); params.push(fields.name); }
  if (fields.phone !== undefined) { sets.push('phone = ?'); params.push(fields.phone); }
  if (fields.notes !== undefined) { sets.push('notes = ?'); params.push(fields.notes); }
  if (sets.length === 0) return;
  params.push(id);
  await exec(`UPDATE customers SET ${sets.join(', ')} WHERE id = ?`, params);
};

export const deleteCustomer = async (id) => {
  await exec(`DELETE FROM transactions WHERE customer_id = ?`, [id]);
  await exec(`DELETE FROM customers WHERE id = ?`, [id]);
};

// ---------- Transactions ----------
export const addTransaction = async (tx) => {
  await exec(
    `INSERT INTO transactions (id, customer_id, type, amount, date, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [tx.id, tx.customer_id, tx.type, tx.amount, tx.date, tx.note || '', tx.created_at]
  );
  return tx;
};

export const getTransactionsByCustomer = async (customerId) => {
  return all(
    `SELECT * FROM transactions WHERE customer_id = ? ORDER BY date DESC, created_at DESC`,
    [customerId]
  );
};

export const getAllTransactions = async () => {
  return all(`SELECT * FROM transactions ORDER BY date DESC, created_at DESC`);
};

export const getCustomerBalance = async (customerId) => {
  const rows = all(
    `SELECT type, SUM(amount) AS total FROM transactions WHERE customer_id = ? GROUP BY type`,
    [customerId]
  );
  const data = await rows;
  let debt = 0;
  let payment = 0;
  for (const row of data) {
    if (row.type === 'debt') debt = row.total || 0;
    if (row.type === 'payment') payment = row.total || 0;
  }
  return { debt, payment, due: debt - payment };
};

export const getAllData = async () => {
  const customers = await getCustomers();
  const transactions = await getAllTransactions();
  return { customers, transactions };
};

export const resetDb = async () => {
  const database = openDb();
  await new Promise((resolve, reject) => {
    database.exec(
      `DELETE FROM transactions; DELETE FROM customers;`,
      (err) => {
        if (err) reject(err);
        else resolve();
      }
    );
  });
};

export const getDashboardStats = async () => {
  const customers = await getCustomers();
  let totalReceivable = 0;
  let totalReceived = 0;
  for (const c of customers) {
    const { debt, payment } = await getCustomerBalance(c.id);
    totalReceivable += debt;
    totalReceived += payment;
  }
  return {
    totalReceivable,
    totalReceived,
    netDue: totalReceivable - totalReceived,
    customerCount: customers.length,
  };
};

export default {
  initDb,
  addCustomer,
  getCustomers,
  getCustomer,
  updateCustomer,
  deleteCustomer,
  addTransaction,
  getTransactionsByCustomer,
  getAllTransactions,
  getCustomerBalance,
  getDashboardStats,
};
