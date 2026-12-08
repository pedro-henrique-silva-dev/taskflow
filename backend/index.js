import express from 'express';
import { app } from './src/express-app.js';

export default function handler(req, res) {
  // O Vercel remove o prefixo /api, então precisamos adicionar de volta
  if (req.url.startsWith('/api')) {
    return app(req, res);
  }
  // Se não tiver /api, adiciona para o Express processar
  req.url = '/api' + req.url;
  return app(req, res);
}
