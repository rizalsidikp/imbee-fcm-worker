import axios from "axios";
import { GoogleAuth } from "google-auth-library";
import { env } from "../config/env";

const auth = new GoogleAuth({
  credentials: {
    client_email: env.firebase.clientEmail,
    private_key: env.firebase.privateKey
  },
  scopes: ["https://www.googleapis.com/auth/firebase.messaging"]
});

export async function sendFcm(
  deviceToken: string,
  text: string
) {
  const client = await auth.getClient();
  const token = await client.getAccessToken();

  const url = `https://fcm.googleapis.com/v1/projects/${env.firebase.projectId}/messages:send`;

  const payload = {
    message: {
      token: deviceToken,
      notification: {
        title: "Incoming message",
        body: text
      }
    }
  };

  const res = await axios.post(url, payload, {
    headers: {
      Authorization: `Bearer ${token.token}`
    }
  });

  return res.status === 200;
}
