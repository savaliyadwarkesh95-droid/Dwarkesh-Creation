import dns from 'node:dns';
import mongoose from 'mongoose';

const cached = globalThis.__dwarkeshMongoose || {
  conn: null,
  promise: null,
};
globalThis.__dwarkeshMongoose = cached;

const connectDB = async () => {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables');
  }

  // On Windows, Node's c-ares can default to loopback 127.0.0.1 and fail mongodb+srv SRV lookups
  if (process.platform === 'win32') {
    const currentDns = dns.getServers();
    if (
      currentDns.length === 0 ||
      currentDns.every((ip) => ip === '127.0.0.1' || ip === '::1')
    ) {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    }
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        dbName: 'dwarkesh_creation',
        maxPoolSize: 10,
        minPoolSize: 1,
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 20000,
        connectTimeoutMS: 10000,
      })
      .then((mongooseInstance) => {
        console.log(
          `MongoDB Connected: ${mongooseInstance.connection.host} (DB: ${mongooseInstance.connection.name})`
        );
        return mongooseInstance;
      })
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
};

export default connectDB;
