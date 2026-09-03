# Finanzas — app privada de gestión financiera

App móvil (PWA) en español: ingresos, gastos por categoría, multicuenta con
divisa elegible (EUR por defecto), presupuestos con avisos al 80%/100%,
estadísticas y PIN local. Empieza vacía para que la rellenes tú.

## Uso en local

```bash
npm install
npm run dev
```

Abre http://localhost:3000

## URL privada (recomendado: Vercel, gratis)

1. Sube este proyecto a un repo **privado** de GitHub.
2. En [vercel.com](https://vercel.com) → Add New → Project → importa el repo.
3. Despliega. Te dará una URL tipo `https://finanzas-x7k9q2.vercel.app`.
   - No la compartas, no la publiques: es tu "URL privada".
   - Ya lleva `robots.txt` con `Disallow: /` + `noindex` para que Google no la indexe.
4. Opcional: en Vercel → Settings → Deployment Protection → activa
   "Vercel Authentication" o password para doble barrera.

## Login por email sin contraseña (opcional, fase nube)

Por defecto la app es **100% local**: los datos viven en tu móvil
(localStorage), no sale nada a internet. Si quieres entrar desde varios
dispositivos:

1. Crea proyecto gratis en supabase.com.
2. SQL Editor → pega y ejecuta `supabase/schema.sql`.
3. Authentication → Providers → Email → activa **Magic Link**.
4. Authentication → Users → crea solo tu usuario y desactiva el registro público.
5. Copia `.env.example` a `.env.local` con tu URL y anon key, redespliega.
6. Entra en `/login` con tu email.

## Instalar en iPhone (parece una app)

1. Abre tu URL privada en **Safari**.
2. Compartir → **Añadir a pantalla de inicio**.
3. Se llamará **Finanzas**, con icono € verde, y abrirá a pantalla completa.
4. Opcional: en Ajustes pon un PIN de 4 dígitos para bloquear la apertura.

## Estructura

- `src/app/page.tsx` — Inicio: balance, mes, avisos, cuentas, recientes
- `src/app/anadir/` — alta rápida de movimiento
- `src/app/stats/` — donut por categoría + barras 6 meses
- `src/app/ajustes/` — cuentas, categorías, presupuestos, PIN, borrado
- `src/app/login/` — magic link (requiere Supabase)
- `src/lib/store.tsx` — estado + persistencia local
- `supabase/schema.sql` — tablas + RLS para modo nube
