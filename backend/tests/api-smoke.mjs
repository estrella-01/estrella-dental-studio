import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { mkdtemp, readdir, rmdir, unlink } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'node:net'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'

const backend = fileURLToPath(new URL('../', import.meta.url))
const php = process.env.ESTRELLA_PHP || 'php'
const listener = createServer()
await new Promise((resolve, reject) => {
  listener.once('error', reject)
  listener.listen(0, '127.0.0.1', resolve)
})
const { port } = listener.address()
await new Promise(resolve => listener.close(resolve))

const root = 'http://127.0.0.1:' + port
const secret = randomBytes(32).toString('hex')
const env = {
  ...process.env,
  DB_HOST: '127.0.0.1',
  DB_PORT: process.env.DB_PORT || '3306',
  DB_NAME: 'estrella_dental',
  JWT_SECRET: secret,
  JWT_TTL_SECONDS: '3600',
  CORS_ALLOWED_ORIGINS: 'http://localhost:5173',
}
assert.ok(env.DB_USER, 'Configura DB_USER en el entorno de la prueba local.')
const rateDirectory = await mkdtemp(join(tmpdir(), 'estrella-login-http-'))
env.APP_ENV = 'local'
env.LOGIN_RATE_DIR = rateDirectory
env.LOGIN_RATE_MAX = '8'
env.LOGIN_RATE_WINDOW_SECONDS = '60'

const server = spawn(php, ['-S', '127.0.0.1:' + port, '-t', 'public', 'public/index.php'], {
  cwd: backend, env, windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'],
})
let startupError
let checks = 0
server.on('error', error => { startupError = error })
server.stderr.resume()

async function request(method, path, status, options = {}) {
  const { token, body, headers = {} } = options
  const response = await fetch(root + '/api' + path, {
    method,
    headers: {
      ...(token && { Authorization: 'Bearer ' + token }),
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(5000),
  })
  assert.equal(response.status, status, method + ' ' + path)
  checks++
  const json = response.status === 204 ? null : await response.json()
  if (status >= 400) assert.equal(typeof json.error?.message, 'string')
  if (json) assert.ok(!JSON.stringify(json).includes('password_hash'))
  return { data: json?.data, headers: response.headers }
}

const credentials = {
  admin: { email: 'admin@estrella-dental.example', password: 'EstrellaAdminDemo!2026' },
  invitado: { email: 'invitado@estrella-dental.example', password: 'EstrellaInvitadoDemo!2026' },
}
const cleanup = []
let admin
let initial
let failure
const resources = ['pacientes', 'tratamientos', 'asignaciones']
const snapshot = async () => Promise.all(resources.map(async name =>
  (await request('GET', '/' + name, 200, { token: admin })).data))

async function create(name, idField, body) {
  const { data } = await request('POST', '/' + name, 201, { token: admin, body })
  const path = '/' + name + '/' + data[idField]
  cleanup.unshift(path)
  return path
}

async function remove(path) {
  await request('DELETE', path, 200, { token: admin })
  cleanup.splice(cleanup.indexOf(path), 1)
}

try {
  for (let attempt = 0; ; attempt++) {
    if (startupError) throw startupError
    if (server.exitCode !== null) throw new Error('El proceso PHP terminó al arrancar.')
    try {
      await fetch(root + '/api/health', { signal: AbortSignal.timeout(500) })
      break
    } catch (error) {
      if (attempt === 30) throw error
      await delay(100)
    }
  }

  const health = await request('GET', '/health', 200)
  assert.deepEqual(health.data, { status: 'ok', database: 'ok' })
  assert.equal(health.headers.get('cache-control'), 'no-store')
  assert.equal(health.headers.get('x-content-type-options'), 'nosniff')
  assert.equal(health.headers.get('x-frame-options'), 'DENY')
  assert.match(health.headers.get('content-security-policy'), /default-src 'none'/)
  for (const path of ['/.env', '/config/database.php', '/vendor/autoload.php', '/var/login-rate/00.json', '/composer.lock']) {
    const response = await fetch(root + path)
    assert.equal(response.status, 404, path)
    assert.deepEqual(await response.json(), { error: { message: 'Ruta no encontrada.' } })
    checks++
  }
  await request('POST', '/auth/login', 415, {
    headers: { 'Content-Type': 'text/plain' }, body: {},
  })
  await request('POST', '/auth/login', 401, {
    body: { ...credentials.admin, password: 'incorrecta' },
  })
  const adminLogin = (await request('POST', '/auth/login', 200, { body: credentials.admin })).data
  const guestLogin = (await request('POST', '/auth/login', 200, { body: credentials.invitado })).data
  admin = adminLogin.token
  const guest = guestLogin.token
  assert.equal(adminLogin.user.rol, 'admin')
  assert.equal(guestLogin.user.rol, 'invitado')
  for (const [token, role] of [[admin, 'admin'], [guest, 'invitado']]) {
    assert.equal((await request('GET', '/auth/me', 200, { token })).data.rol, role)
  }

  await request('GET', '/pacientes', 401)
  await request('GET', '/dashboard', 401, { token: 'token.invalido.sin-firma' })
  const parts = admin.split('.')
  parts[2] = (parts[2][0] === 'a' ? 'b' : 'a') + parts[2].slice(1)
  await request('GET', '/auth/me', 401, { token: parts.join('.') })
  const expired = spawnSync(php, ['-r', 'require "vendor/autoload.php"; echo \\Firebase\\JWT\\JWT::encode(["iss"=>"estrella-dental-api","sub"=>"1","iat"=>time()-120,"exp"=>time()-60], getenv("JWT_SECRET"), "HS256");'], {
    cwd: backend, env, encoding: 'utf8', windowsHide: true,
  })
  assert.equal(expired.status, 0, expired.stderr)
  await request('GET', '/auth/me', 401, { token: expired.stdout })

  const allowed = await request('OPTIONS', '/pacientes', 204, {
    headers: { Origin: 'http://localhost:5173', 'Access-Control-Request-Method': 'GET' },
  })
  assert.equal(allowed.headers.get('Access-Control-Allow-Origin'), 'http://localhost:5173')
  await request('GET', '/health', 403, { headers: { Origin: 'https://otro.example' } })

  initial = await snapshot()
  const before = (await request('GET', '/dashboard', 200, { token: guest })).data
  assert.equal(before.pacientes, initial[0].length)
  assert.equal(before.tratamientos, initial[1].length)
  assert.equal(before.asignaciones, initial[2].length)
  for (const [name, records] of resources.map((name, index) => [name, initial[index]])) {
    assert.deepEqual((await request('GET', '/' + name, 200, { token: guest })).data, records)
    const key = { pacientes: 'id_paciente', tratamientos: 'id_tratamiento', asignaciones: 'id' }[name]
    const path = '/' + name + '/' + records[0][key]
    await request('GET', path, 200, { token: guest })
    await request('POST', '/' + name, 403, { token: guest, body: {} })
    await request('PUT', path, 403, { token: guest, body: {} })
    await request('DELETE', path, 403, { token: guest })
  }

  const patient = {
    nombres: 'Paciente temporal', apellidos: 'Prueba HTTP',
    ci: 'HTTP-' + randomBytes(8).toString('hex'), fecha_nacimiento: '1999-03-04',
  }
  const treatment = {
    nombre: 'Tratamiento temporal', descripcion: 'Prueba HTTP', precio: '120.50', duracion_minutos: 30,
  }
  const patientPath = await create('pacientes', 'id_paciente', patient)
  const treatmentPath = await create('tratamientos', 'id_tratamiento', treatment)

  await request('POST', '/pacientes', 409, { token: admin, body: patient })
  for (const body of [{}, { ...patient, fecha_nacimiento: '2026-02-31' }, { ...patient, email: 'x' },
    { ...patient, nombres: 'x'.repeat(101) }]) {
    await request('POST', '/pacientes', 400, { token: admin, body })
  }
  for (const body of [{ ...treatment, precio: '-1.00' }, { ...treatment, duracion_minutos: 0 }]) {
    await request('POST', '/tratamientos', 400, { token: admin, body })
  }

  const assignment = {
    id_paciente: Number(patientPath.split('/').at(-1)),
    id_tratamiento: Number(treatmentPath.split('/').at(-1)),
    fecha_inicio: '2026-12-10', precio_acordado: '100.00',
  }
  await request('POST', '/asignaciones', 400, { token: admin, body: { ...assignment, estado: 'otro' } })
  await request('POST', '/asignaciones', 400, {
    token: admin, body: { ...assignment, fecha_fin: '2026-12-09' },
  })
  const missingPatient = initial[0].reduce((id, row) => Math.max(id, row.id_paciente), assignment.id_paciente) + 1
  await request('POST', '/asignaciones', 409, {
    token: admin, body: { ...assignment, id_paciente: missingPatient },
  })

  const assignmentPath = await create('asignaciones', 'id', assignment)
  for (const [path, field, expected, updated] of [
    [patientPath, 'nombres', patient.nombres, { ...patient, nombres: 'Paciente actualizado' }],
    [treatmentPath, 'precio', treatment.precio, { ...treatment, activo: false, precio: '125.25' }],
    [assignmentPath, 'estado', 'pendiente', { ...assignment, estado: 'completado', fecha_fin: '2026-12-10' }],
  ]) {
    assert.equal((await request('GET', path, 200, { token: admin })).data[field], expected)
    assert.equal((await request('PUT', path, 200, { token: admin, body: updated })).data[field], updated[field])
    assert.equal((await request('GET', path, 200, { token: admin })).data[field], updated[field])
  }

  await request('DELETE', patientPath, 409, { token: admin })
  await request('DELETE', treatmentPath, 409, { token: admin })
  const during = (await request('GET', '/dashboard', 200, { token: guest })).data
  assert.equal(during.pacientes, before.pacientes + 1)
  assert.equal(during.tratamientos, before.tratamientos + 1)
  assert.equal(during.asignaciones, before.asignaciones + 1)
  assert.equal(during.por_estado.completado, before.por_estado.completado + 1)

  for (const path of [...cleanup]) {
    await remove(path)
    await request('GET', path, 404, { token: admin })
  }
  assert.deepEqual((await request('GET', '/dashboard', 200, { token: guest })).data, before)
  for (let attempt = 0; attempt < 5; attempt++) {
    await request('POST', '/auth/login', 401, {
      body: { ...credentials.admin, password: 'incorrecta' },
    })
  }
  const limited = await request('POST', '/auth/login', 429, {
    headers: { 'X-Forwarded-For': '192.0.2.1' }, body: credentials.admin,
  })
  assert.ok(Number(limited.headers.get('retry-after')) > 0)
  console.log(JSON.stringify(before))
} catch (error) {
  failure = error
} finally {
  try {
    for (const path of [...cleanup]) await remove(path)
    if (initial) assert.deepEqual(await snapshot(), initial)
  } catch (error) {
    failure = failure ? new AggregateError([failure, error]) : error
  } finally {
    if (server.exitCode === null && server.pid) {
      await new Promise(resolve => {
        server.once('exit', resolve)
        server.kill()
      })
    }
    for (const file of await readdir(rateDirectory)) await unlink(join(rateDirectory, file))
    await rmdir(rateDirectory)
  }
}
if (failure) throw failure
console.log(checks + ' respuestas HTTP verificadas; los registros iniciales coinciden.')
