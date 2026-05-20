const red = (msg) =>
  `\x1b[31m${msg}\x1b[0m`;
const yellow = (msg) =>
  `\x1b[33m${msg}\x1b[0m`;
const white = (msg) =>
  `\x1b[37m${msg}\x1b[0m`;

function warn(message) {
  console.warn(
    yellow(`⚠ ${message}`)
  );
}

function debug(message) {
  console.log(
    white(message)
  );
}

function error(message) {
  throw new Error(
    red(`❌ ${message}`)
  );
}

function createEnvHandler(key) {
  const value = process.env[key];

  function msg(custom, fallback) {
    return typeof custom === "string" ? custom : custom?.message || fallback;
  }

  return {
    required(opts) {
      if (
        value === undefined ||
        value === null ||
        value === ""
      ) {
        error(
          msg(opts, `Missing required env variable: ${key}`)
        );
      }

      return value;
    },

    number(opts) {
      if (
        value === undefined ||
        value === ""
      ) {
        error(
          msg(opts, `Missing env variable: ${key}`)
        );
      }

      const num = Number(value);

      if (isNaN(num)) {
        error(
          msg(opts, `${key} must be a valid number`)
        );
      }

      return num;
    },

    boolean(opts) {
      if (
        value === undefined ||
        value === ""
      ) {
        error(
          msg(opts, `Missing env variable: ${key}`)
        );
      }

      return value === "true";
    },

    enum(options = [], opts) {
      if (
        value === undefined ||
        value === ""
      ) {
        error(
          msg(opts, `Missing env variable: ${key}`)
        );
      }

      if (!options.includes(value)) {
        error(
          msg(opts, `${key} must be one of: ${options.join(", ")}`)
        );
      }

      return value;
    },

    default(defaultValue) {
      if (
        value === undefined ||
        value === null ||
        value === ""
      ) {
        warn(
          `${key} not set, using default: ${defaultValue}`
        );
        return defaultValue;
      }

      return value;
    },

    url(opts) {
      if (
        value === undefined ||
        value === ""
      ) {
        error(
          msg(opts, `Missing env variable: ${key}`)
        );
      }

      try {
        new URL(value);
      } catch {
        error(
          msg(opts, `${key} must be a valid URL`)
        );
      }

      return value;
    },

    email(opts) {
      if (
        value === undefined ||
        value === ""
      ) {
        error(
          msg(opts, `Missing env variable: ${key}`)
        );
      }

      const emailRegex =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(value)) {
        error(
          msg(opts, `${key} must be a valid email`)
        );
      }

      return value;
    }
  };
}

export const env = new Proxy(
  {},
  {
    get(_, key) {
      return createEnvHandler(key);
    }
  }
);

export { debug, warn };
