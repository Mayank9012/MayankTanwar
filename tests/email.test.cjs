const test = require('node:test');
const assert = require('node:assert/strict');
const nodemailer = require('nodemailer');
const { handler } = require('../netlify/functions/send-email');

const contact = { name: 'Example <user>', email: 'person@example.com', message: 'Hello <b>world</b>' };
const post = data => handler({ httpMethod: 'POST', body: JSON.stringify(data) });

test('validates requests without sending any mail', async () => {
  assert.equal((await handler({ httpMethod: 'GET' })).statusCode, 405);
  assert.equal((await handler({ httpMethod: 'OPTIONS' })).statusCode, 200);
  assert.equal((await handler({ httpMethod: 'POST', body: '{' })).statusCode, 400);
  for (const data of [null, {}, { ...contact, email:'a@example.com,b@example.com' },
      { ...contact, website:'bot' }, { ...contact, message:'  ' }]) {
    assert.equal((await post(data)).statusCode, 400);
  }
});

test('submits to the owner and acknowledges the sender using a mock transport', async t => {
  const sent = [];
  t.mock.method(nodemailer, 'createTransport', () => ({
    sendMail: async mail => { sent.push(mail); },
  }));
  delete process.env.GMAIL_APP_PASSWORD;
  assert.equal((await post(contact)).statusCode, 503);
  process.env.GMAIL_USER = 'owner@example.com';
  process.env.GMAIL_APP_PASSWORD = 'test-only';
  assert.equal((await post(contact)).statusCode, 200);
  assert.equal(sent.length, 2);
  assert.equal(sent[0].to, process.env.GMAIL_USER);
  assert.equal(sent[0].replyTo, contact.email);
  assert.equal(sent[1].to, contact.email);
  assert.match(sent[1].from, /Mayank Tanwar/);
  assert.match(sent[0].html, /&lt;b&gt;world/);
  assert.doesNotMatch(sent[1].html, /<user>/);
});
