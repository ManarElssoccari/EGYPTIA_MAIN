import cors from 'cors';

const corsMiddleware = (app) => {
  app.use(
    cors({
      origin: "*",
      /* Include OPTIONS so browser preflight for JSON POST (e.g. /api/auth/google) succeeds */
      methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    })
  );
};

export default corsMiddleware;