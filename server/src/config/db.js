import dns from 'node:dns';
import mongoose from 'mongoose';

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables');
  }

  // On Windows, Node's c-ares can default to loopback 127.0.0.1 and fail mongodb+srv SRV lookups
  const currentDns = dns.getServers();
  if (
    currentDns.length === 0 ||
    currentDns.every((ip) => ip === '127.0.0.1' || ip === '::1')
  ) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }

  const conn = await mongoose.connect(uri, {
    dbName: 'dwarkesh_creation',
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`MongoDB Connected: ${conn.connection.host} (DB: ${conn.connection.name})`);
  return conn;
};

export default connectDB;
