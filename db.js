const mysql = require('mysql2');

const pool = mysql.createPool({
  host: 'petlove-db-fatec-f63b.e.aivencloud.com',
  port: 21427,
  user: 'avnadmin',
  password: process.env.DB_PASSWORD,
  database: 'defaultdb',
  ssl: {
    rejectUnauthorized: false
  }
});
pool.query('SELECT 1', (err, results) => {
  if (err) {
    console.error('Erro ao conectar:', err);
  } else {
    console.log('Conectado com sucesso!');
  }
});

module.exports = pool;
