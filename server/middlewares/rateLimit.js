import { getRedis } from "../redis/redisClient.js";

const rateLimit = ({ prefix, maxRequests, windowSeconds }) => {
  return async (req, res, next) => {
    try {
      const redisClient = await getRedis();
      if (!redisClient) return next();
      const identifier = req.userId || req.ip;
      const key = `rate-limit:${prefix}:${identifier}`;

      const [count, ttl] = await redisClient.multi().incr(key).ttl(key).exec();
      const requestCount = Number(count);
      let retryAfter = Number(ttl);

      // Redis returns -1 for a counter that has no expiration.
      if (retryAfter === -1) {
        retryAfter = requestCount > maxRequests ? 1 : windowSeconds;
        await redisClient.expire(key, retryAfter, "NX");
      }

      if (requestCount > maxRequests) {
        retryAfter = Math.max(1, retryAfter);
        res.set("Retry-After", String(retryAfter));
        return res.status(429).json({
          message: "Too many requests. Please try again later.",
          retryAfterSeconds: retryAfter,
        });
      }

      next();
    } catch (error) {
      // Redis issue should not break the entire app.
      console.error("Rate-limit error:", error.message);
      next();
    }
  };
};

export default rateLimit;
