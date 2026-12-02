
// import { betterAuth } from "better-auth";

// import { MongoClient } from "mongodb";
// import { mongodbAdapter } from "@better-auth/mongo-adapter";

// const uri = process.env.BETTER_AUTH_DB_URI as string;

// declare global {
//   var __pizzaHubAuthMongoClient: MongoClient | undefined;
// }

// const client =
//   globalThis.__pizzaHubAuthMongoClient ??
//   new MongoClient(uri, {
//     maxPoolSize: 10,
//     serverSelectionTimeoutMS: 10000,
//     socketTimeoutMS: 45000,
//   });

// if (process.env.NODE_ENV !== "production") {
//   globalThis.__pizzaHubAuthMongoClient = client;
// } else {
//   globalThis.__pizzaHubAuthMongoClient = client;
// }

// const db = client.db("pizzahub");

// export const auth = betterAuth({
//   baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
//   database: mongodbAdapter(db, {
//     client,
//   }),
//   trustedOrigins: [
//     "http://localhost:3000",
//     "https://pizza-hub-eta-flame.vercel.app",
//   ],
//   account: {
//     accountLinking: {
//       enabled: true,
//     },
//   },
//   emailAndPassword: {
//     enabled: true,
//   },
//   socialProviders: {
//     google: {
//       clientId: process.env.GOOGLE_CLIENT_ID as string,
//       clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
//     },
//   },
//   user: {
//     additionalFields: {
//       role: {
//         type: ["Vendor", "Customer", "admin"],
//         required: false,
//         defaultValue: "Customer",
//       },
//     },
//   },
// });






import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const uri = process.env.BETTER_AUTH_DB_URI as string;

declare global {
  var __pizzaHubAuthClientPromise: Promise<MongoClient> | undefined;
}

function getClientPromise(): Promise<MongoClient> {
  if (!globalThis.__pizzaHubAuthClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      minPoolSize: 0,
      maxIdleTimeMS: 30000,
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });

    globalThis.__pizzaHubAuthClientPromise = client.connect().catch((err) => {
      globalThis.__pizzaHubAuthClientPromise = undefined;
      throw err;
    });
  }

  return globalThis.__pizzaHubAuthClientPromise;
}

const connectedClient = await getClientPromise();
const db = connectedClient.db("pizzahub");

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  database: mongodbAdapter(db, {
    client: connectedClient,
  }),
  trustedOrigins: [
    "http://localhost:3000",
    "https://pizza-hub-eta-flame.vercel.app",
  ],
  account: {
    accountLinking: {
      enabled: true,
    },
  },
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  user: {
    additionalFields: {
      role: {
        type: ["Vendor", "Customer", "admin"],
        required: false,
        defaultValue: "Customer",
      },
    },
  },
});