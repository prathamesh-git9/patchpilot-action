'use strict';

const API_BASE = 'https://api.acme.test/v1';

async function getCustomer(id, status = 'active') {
  const response = await fetch(`${API_BASE}/customers/${id}?status=${status}`);
  const data = await response.json();
  return { name: data.full_name, tier: data.plan };
}

async function createCustomer(name) {
  const response = await fetch(`${API_BASE}/customers`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name })
  });
  return response.json();
}

module.exports = { getCustomer, createCustomer };
