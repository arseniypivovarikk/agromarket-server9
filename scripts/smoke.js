const API_URL = (process.env.API_URL || '').replace(/\/$/, '');
const FRONTEND_URL = process.env.FRONTEND_URL;
const EXPECTED = (process.env.EXPECTED_VERSION || '').slice(0, 7);
if (!API_URL) { console.error('Set API_URL'); process.exit(1); }
const assert = (ok, message) => { if (!ok) throw new Error(message); };
const checks = [];
const check = (name, fn) => checks.push({ name, fn });
async function waitForServer() {
  for (let i=1;i<=40;i++) {
    try { const r=await fetch(`${API_URL}/health`, { signal: AbortSignal.timeout(15000) }); const b=await r.json(); console.log(`#${i}: ${r.status}, version=${b.version}`); if(r.ok && (!EXPECTED || b.version===EXPECTED)) return b; }
    catch(e){ console.log(`#${i}: not ready yet - ${e.message}`); }
    await new Promise(r=>setTimeout(r,15000));
  }
  throw new Error(`Timed out waiting for version ${EXPECTED || 'any'}`);
}
check('catalog returns products', async()=>{const r=await fetch(`${API_URL}/products`);const b=await r.json();assert(r.status===200,'HTTP '+r.status);assert(Array.isArray(b)&&b.length>0,'catalog empty');});
check('unauthenticated product create is blocked',async()=>{const r=await fetch(`${API_URL}/products`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'smoke-check',price:1})});assert(r.status===401,'expected 401, got '+r.status);});
check('CORS allows frontend origin',async()=>{assert(FRONTEND_URL,'FRONTEND_URL missing');const r=await fetch(`${API_URL}/products`,{headers:{Origin:FRONTEND_URL}});assert(r.headers.get('access-control-allow-origin')===FRONTEND_URL,'CORS origin header missing/mismatch');});
check('categories endpoint responds',async()=>{const r=await fetch(`${API_URL}/categories`);const b=await r.json();assert(r.status===200,'HTTP '+r.status);assert(Array.isArray(b),'not an array');});
(async()=>{const health=await waitForServer();console.log(`API ready version=${health.version}, DB=${health.db}`);let failures=0;for(const {name,fn} of checks){try{await fn();console.log(`✓ ${name}`);}catch(e){failures++;console.log(`✗ ${name}: ${e.message}`);}}if(failures)process.exit(1);console.log('Smoke checks passed');})().catch(e=>{console.error(e.message);process.exit(1);});
