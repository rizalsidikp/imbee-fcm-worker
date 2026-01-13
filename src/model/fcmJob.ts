import { db } from "../db/mysql";

export async function insertFcmJob(
  identifier: string,
  deliverAt: Date
) {
  const sql = `
    INSERT INTO fcm_job (identifier, deliver_at)
    VALUES (?, ?)
  `;

  await db.execute(sql, [identifier, deliverAt]);
}
