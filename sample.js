// =====================================================================
// SCANNER TEST FILE - DELIBERATELY INSECURE - DO NOT USE IN THE APP
// Purpose: prove that Gitleaks, Semgrep and SonarQube detect issues.
// Nothing imports this file, and it lives outside the app's build folder.
// Delete the whole security-test/ folder after the test.
// =====================================================================

const express = require('express');
const { exec } = require('child_process');
const crypto = require('crypto');
const mysql = require('mysql');

const app = express();

// --- 1. Hardcoded secrets (FAKE values, generated for this test) -------
const AWS_ACCESS_KEY_ID = 'AKIAQ3EGR7XH5TDW2LNB';
const AWS_SECRET_ACCESS_KEY = 'kV9tQm2xR7bLw4ZpH8sYc3NfJ6dGa1UeT5oWiX0r';
const GITHUB_TOKEN = 'ghp_x7Kq2mVn9RbT4wYc8ZpL3sHd6FgJ1aUeN5oW';
const dbPassword = 'Sup3rS3cretPr0dPassw0rd!';

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: dbPassword,
  database: 'trm',
});

// --- 2. SQL injection: user input concatenated into a query ------------
app.get('/user', (req, res) => {
  const query = "SELECT * FROM users WHERE id = '" + req.query.id + "'";
  db.query(query, (err, rows) => res.json(rows));
});

// --- 3. Command injection: user input passed to a shell ----------------
app.get('/ping', (req, res) => {
  exec('ping -c 1 ' + req.query.host, (err, stdout) => res.send(stdout));
});

// --- 4. Code injection: eval on user input -----------------------------
app.get('/calc', (req, res) => {
  const result = eval(req.query.expression);
  res.send(String(result));
});

// --- 5. Reflected XSS: user input written straight into HTML -----------
app.get('/hello', (req, res) => {
  res.send('<h1>Hello ' + req.query.name + '</h1>');
});

// --- 6. Weak cryptography: MD5 for passwords, insecure random token ----
function hashPassword(password) {
  return crypto.createHash('md5').update(password).digest('hex');
}

function makeSessionToken() {
  return Math.random().toString(36).substring(2);
}

// --- 7. Path traversal: user-controlled file path ----------------------
app.get('/file', (req, res) => {
  res.sendFile('/var/www/files/' + req.query.name);
});

// --- 8. TLS verification disabled --------------------------------------
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

app.listen(3000);

module.exports = { hashPassword, makeSessionToken, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, GITHUB_TOKEN };
