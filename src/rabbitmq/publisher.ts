import { Channel } from "amqplib";
import { env } from "../config/env";

let channel: Channel;

export async function initPublisher(conn: any) {
  channel = await conn.createChannel();

  await channel.assertExchange(env.rabbitmq.topic, "topic", {
    durable: true
  });
}

export function publishResult(message: {
  identifier: string;
  deliverAt: string;
}) {
  const payload = Buffer.from(JSON.stringify(message));

  channel.publish(env.rabbitmq.topic, "", payload, {
    persistent: true
  });
}
