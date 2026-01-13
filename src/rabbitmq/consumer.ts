import * as amqp from "amqplib";
import { env } from "../config/env";
import { sendFcm } from "../fcm/fcmClient";
import { insertFcmJob } from "../model/fcmJob";
import { publishResult } from "./publisher";
import { isDuplicateKey } from "../db/mysql";

export async function startConsumer(conn: any) {
  const channel = await conn.createChannel();

  await channel.assertQueue(env.rabbitmq.queue, {
    durable: true
  });

  channel.consume(env.rabbitmq.queue, async (msg: any) => {
    if (!msg) return;

    try {
      const content = msg.content.toString();
      const data = JSON.parse(content);

      // Validate data
      if (
        typeof data.identifier !== "string" ||
        typeof data.type !== "string" ||
        typeof data.deviceId !== "string" ||
        typeof data.text !== "string"
      ) {
        console.error("Invalid message format", data);
        channel.ack(msg);
        return;
      }

      // ACK message
      channel.ack(msg);

      // Send FCM
      const success = await sendFcm(data.deviceId, data.text);

      if (!success) {
        console.error("FCM failed for", data.identifier);
        return;
      }

      const deliverAt = new Date().toISOString();

      // Save DB
      try {
        await insertFcmJob(data.identifier, new Date(deliverAt));
      } catch (e) {
        if (isDuplicateKey(e)) {
          console.log("Duplicate message ignored = ", data.identifier);
          return;
        }
        throw e;
      }

      // Publish result
      publishResult({
        identifier: data.identifier,
        deliverAt
      });

      console.log("Processed", data.identifier);
    } catch (err) {
      console.error("Processing error", err);
      // Message already ACKed, just log
    }
  });
}
