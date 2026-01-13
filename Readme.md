# Imbee FCM Worker

This project is a cloud-native backend microservice that consumes push notification requests from RabbitMQ, delivers them via Firebase Cloud Messaging (FCM), stores delivery results in MySQL, and publishes the delivery result to a RabbitMQ topic.

This service is designed as an **event-driven worker**, not a web API.

---

## Architecture

```
RabbitMQ (notification.fcm)
|
v
Imbee FCM Worker (Node.js + TypeScript)
|
|--> Firebase Cloud Messaging
|
|--> MySQL (fcm_job)
|
v
RabbitMQ (notification.done)
```

---

## Input Message (notification.fcm)

Messages consumed from RabbitMQ must be JSON encoded:

```json
{
  "identifier": "fcm-msg-a1beff5ac",
  "type": "device",
  "deviceId": "FCM_DEVICE_TOKEN",
  "text": "Notification message"
}
```

The worker will acknowledge (ACK) the message after successful validation.

---

## Output Message (notification.done)

After successful FCM delivery, the worker publishes:

```json
{
  "identifier": "fcm-msg-a1beff5ac",
  "deliverAt": "2026-01-13T07:57:22.001Z"
}
```

This message can be consumed by downstream services.

---

## Database Schema

The worker stores delivery status in MySQL table fcm_job:

```sql
CREATE TABLE
  IF NOT EXISTS fcm_job (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    identifier VARCHAR(100) NOT NULL,
    deliver_at DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uniq_identifier (identifier)
  );
```

This table is auto-created when MySQL starts via Docker.

---

## Requirements

- Docker & Docker Compose
- Firebase project with Cloud Messaging enabled
- Firebase Service Account with Firebase Cloud Messaging Admin role

---

## Environment Variables

Copy `.env.example` to `.env` and fill:

```env
# App
APP_NAME

# RabbitMQ
RABBITMQ_HOST
RABBITMQ_PORT
RABBITMQ_USER
RABBITMQ_PASS
RABBITMQ_QUEUE
RABBITMQ_TOPIC

# MySQL
MYSQL_HOST
MYSQL_PORT
MYSQL_USER
MYSQL_PASSWORD
MYSQL_DATABASE

# Firebase
FIREBASE_PROJECT_ID
FIREBASE_CLIENT_EMAIL
FIREBASE_PRIVATE_KEY
```

---

## How to Run

```bash
docker compose up --build
```

The worker will wait for RabbitMQ and MySQL and then start processing messages.

You should see:

```
RabbitMQ connected
Imbee FCM Worker started
```

---

## How To Test

### 1. Open RabbitMQ Management UI

```
http://localhost:15672
user: guest
pass: guest
```

### 2. Publish a message

Go to:

```
Queues and Streams → notification.fcm → Publish message
```

Payload:

```json
{
  "identifier": "test-001",
  "type": "device",
  "deviceId": "YOUR_FCM_TOKEN",
  "text": "Hello from Imbee Worker"
}
```

### 3. Verify MySQL

```
docker exec -it imbee-mysql mysql -u imbee -p
```

```sql
USE imbee;
SELECT * FROM fcm_job;
```

You should see the delivery record.

### 4. Verify `notification.done`

Create a debug queue and bind it:

```
Queue: done.debug
Bind to exchange: notification.done
Routing key: (empty)
```

Then:

```
Queues and Streams → done.debug → Get messages
```

```
You will see:
{
  "identifier": "test-001",
  "deliverAt": "..."
}
```

---

## Notes

- Messages are ACKed immediately after validation to avoid duplicate FCM delivery.
- RabbitMQ exchange notification.done follows publish-subscribe pattern.
- This worker is designed to run in containerized environments (Docker / Kubernetes / EKS).

---

## Tech Stack

- Node.js + TypeScript
- RabbitMQ
- Firebase Cloud Messaging (HTTP v1)
- MySQL
- Docker
