import { env } from "./index.js";

process.env.PORT = "3000";
process.env.JWT_SECRET = "supersecret";
process.env.NODE_ENV = "development";
process.env.IS_ADMIN = "true";
process.env.DB_URL = "https://mongodb.com";
process.env.ADMIN_EMAIL = "admin@gmail.com";

console.log(
  "PORT:",
  env.PORT.number()
);

console.log(
  "JWT:",
  env.JWT_SECRET.required()
);

console.log(
  "NODE_ENV:",
  env.NODE_ENV.enum([
    "development",
    "production"
  ])
);

console.log(
  "IS_ADMIN:",
  env.IS_ADMIN.boolean()
);

console.log(
  "DB_URL:",
  env.DB_URL.url()
);

console.log(
  "ADMIN_EMAIL:",
  env.ADMIN_EMAIL.email()
);

console.log(
  "DEFAULT_VALUE:",
  env.NOT_FOUND.default("fallback")
);

console.log("\nAll validators passed!");
