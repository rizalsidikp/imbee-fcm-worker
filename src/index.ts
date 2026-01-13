import * as amqp from "amqplib";
import { env } from "./config/env";
import { initPublisher } from "./rabbitmq/publisher";
import { startConsumer } from "./rabbitmq/consumer";

async function connectRabbit() {
  const url = `amqp://${env.rabbitmq.user}:${env.rabbitmq.pass}@${env.rabbitmq.host}:${env.rabbitmq.port}`;

  while (true) {
    try {
      const conn = await amqp.connect(url);
      console.log("RabbitMQ connected");
      return conn;
    } catch (err) {
      console.log("Waiting for RabbitMQ...");
      await new Promise(r => setTimeout(r, 3000));
    }
  }
}

async function bootstrap() {
  const conn = await connectRabbit();

  await initPublisher(conn);
  await startConsumer(conn);

  console.log("Imbee FCM Worker started");
}

bootstrap().catch(err => {
  console.error("Fatal error", err);
  process.exit(1);
});
