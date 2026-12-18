import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

test('le serveur local redirige les liens IPv4 vers l’origine autorisée par Sanity', async t => {
  const vite = await createServer({
    server: { host:'127.0.0.1', port:0, hmr:false },
    optimizeDeps: { noDiscovery:true, include:[] }
  })
  t.after(() => vite.close())
  await vite.listen()
  const {port} = vite.httpServer.address()
  const path = '/facture?id=exemple&variant=A'
  const response = await fetch('http://127.0.0.1:'+port+path, {
    headers:{Accept:'text/html'}, redirect:'manual'
  })
  assert.equal(response.status,307)
  assert.equal(response.headers.get('location'),'http://localhost:'+port+path)
})
