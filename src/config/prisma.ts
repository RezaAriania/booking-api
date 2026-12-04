import 'dotenv/config';
import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

// We create the adapter with the database address.
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });

// We pass the adapter to the client
export const prisma = new PrismaClient({ adapter });