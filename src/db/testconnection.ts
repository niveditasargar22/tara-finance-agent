import 'dotenv/config';
import { db } from './connection';

async function test() {
  try {
    const result = await db.query('SELECT NOW()');
    console.log('Database Connected');
    console.log(result.rows[0]);
  } catch (error) {
    console.error('Database Connection Failed');
    console.error(error);
  } finally {
    await db.end();
  }
}

test();