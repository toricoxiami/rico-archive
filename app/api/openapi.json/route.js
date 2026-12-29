import { NextResponse } from 'next/server';

export const dynamic = 'force-static';

const spec = {
  openapi: '3.1.0',
  info: {
    title: 'RICO ARCHIVE API',
    version: '1.0.0',
    description: 'Read-only public data for an unofficial fan site. Unaffiliated with rights holders. See /sources for source-specific licenses. No blanket reuse license.',
  },
  paths: {
    '/api/v1/artist': {
      get: { summary: 'Artist profile', responses: { 200: { description: 'OK' }, 304: { description: 'Not modified' } } },
    },
    '/api/v1/works': {
      get: {
        summary: 'Catalogue of works',
        parameters: [{
          name: 'category', in: 'query', required: false,
          schema: { type: 'string', enum: ['ave-mujica', 'solo', 'character', 'unknown'] },
        }],
        responses: { 200: { description: 'OK' }, 304: { description: 'Not modified' }, 400: { description: 'Invalid category' } },
      },
    },
    '/api/v1/appearances': {
      get: {
        summary: 'Live appearances, newest first',
        parameters: [{ name: 'limit', in: 'query', required: false, schema: { type: 'integer', minimum: 1, maximum: 1000, default: 1000 } }],
        responses: { 200: { description: 'OK' }, 304: { description: 'Not modified' } },
      },
    },
    '/api/v1/stats': {
      get: {
        summary: 'Per-visitor attendance stats (fetched on demand, cached 1h)',
        parameters: [{ name: 'userId', in: 'query', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'OK' },
          400: { description: 'Missing or invalid userId' },
          502: { description: 'Upstream unavailable' },
        },
      },
    },
  },
};

export async function GET() {
  if(process.env.VERCEL_ENV==='production')return new Response(null,{status:404})
  return NextResponse.json(spec, {
    headers: { 'Cache-Control': 'public, max-age=3600' },
  });
}
