import { createClient } from "redis";

const redisClient = createClient({
    username: "default",
    password: process.env.REDIS_PASSWORD,
    socket: {
        host: process.env.REDIS_HOST,
        port: Number(process.env.REDIS_PORT),
        tls: true,
    },
});

redisClient.on("error", (err) => {
    console.error("Redis error:", err.message);
});

export default redisClient;