import dotenv from "dotenv";

dotenv.config();

export const env = {
  appName: process.env.APP_NAME || "imbee-fcm-worker",

  rabbitmq: {
    host: process.env.RABBITMQ_HOST!,
    port: Number(process.env.RABBITMQ_PORT || 5672),
    user: process.env.RABBITMQ_USER!,
    pass: process.env.RABBITMQ_PASS!,
    queue: process.env.RABBITMQ_QUEUE!,
    topic: process.env.RABBITMQ_TOPIC!
  },

  mysql: {
    host: process.env.MYSQL_HOST!,
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER!,
    password: process.env.MYSQL_PASSWORD!,
    database: process.env.MYSQL_DATABASE!
  },

  firebase: {
    projectId: process.env.FIREBASE_PROJECT_ID!,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL!,
    privateKey: process.env.FIREBASE_PRIVATE_KEY!.replace(/\\n/g, "\n")
  }
};
