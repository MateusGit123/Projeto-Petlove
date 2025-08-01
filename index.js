require('dotenv').config();
const express = require('express');
const path = require('path');
const mysql = require('mysql2');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();

// Conexão com banco de dados
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT), 
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  ssl: {
    rejectUnauthorized: false
  }
});

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir arquivos estáticos (HTML, CSS, JS, imagens etc.)
app.use(express.static(path.join(__dirname, 'templates')));

// Página inicial — login.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'templates', 'login.html'));
});

// Página do dashboard (após login)
app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'templates', 'dashboard.html'));
});

// Endpoint de login
app.post('/login', (req, res) => {
  const { email, password } = req.body;

  pool.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
    if (err) return res.status(500).send('Erro interno do servidor');
    if (results.length === 0) return res.status(401).send('Usuário não encontrado');

    const user = results[0];
    const senhaCorreta = await bcrypt.compare(password, user.password);

    if (!senhaCorreta) return res.status(401).send('Senha incorreta');

    // Retorna mensagem (ou token, se quiser usar autenticação depois)
    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, {
      expiresIn: '1h'
    });

    res.json({ message: 'Login realizado com sucesso', token });
  });
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
