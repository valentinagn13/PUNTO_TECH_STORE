'use client';
// Registro. Valida en el navegador lo mismo que la API (para dar respuesta
// inmediata) y muestra los errores de la API por campo.
import { Check, LoaderCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { ErrorDeApi, mensajeDeError } from '@/lib/api-cliente';
import { avisar } from '@/stores/avisos';
import { useSesion, type DatosRegistro } from '@/stores/sesion';
import { Campo, destinoSeguro } from './ui-formulario';

const VACIO: DatosRegistro = { nombre: '', apellido: '', username: '', email: '', telefono: '', password: '' };

function validar(d: DatosRegistro) {
  const e: Partial<Record<keyof DatosRegistro, string>> = {};
  if (d.nombre.trim().length < 2) e.nombre = 'Escribe tu nombre';
  if (d.apellido.trim().length < 2) e.apellido = 'Escribe tu apellido';
  if (!/^[A-Za-z0-9_.]{3,30}$/.test(d.username)) e.username = '3 a 30 caracteres: letras, números, punto o guion bajo';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) e.email = 'Correo no válido';
  if (d.telefono && !/^3\d{9}$/.test(d.telefono.replace(/\D/g, '').replace(/^57(?=3\d{9}$)/, '')))
    e.telefono = 'Celular colombiano de 10 dígitos (ej. 3001234567)';
  if (d.password.length < 8) e.password = 'Mínimo 8 caracteres';
  else if (!/[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(d.password) || !/\d/.test(d.password)) e.password = 'Debe tener letras y números';
  return e;
}

export function FormularioRegistro() {
  const router = useRouter();
  const volver = destinoSeguro(useSearchParams().get('volver'));
  const registrar = useSesion((s) => s.registrar);
  const [d, setD] = useState(VACIO);
  const [errores, setErrores] = useState<Partial<Record<keyof DatosRegistro, string>>>({});
  const [general, setGeneral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [intentado, setIntentado] = useState(false);

  const cambiar = (campo: keyof DatosRegistro) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const nuevo = { ...d, [campo]: e.target.value };
    setD(nuevo);
    if (intentado) setErrores(validar(nuevo));
  };

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setIntentado(true);
    const errs = validar(d);
    setErrores(errs);
    if (Object.keys(errs).length) return;
    setEnviando(true);
    setGeneral(null);
    try {
      await registrar({ ...d, email: d.email.trim().toLowerCase(), nombre: d.nombre.trim(), apellido: d.apellido.trim() });
      avisar({ tipo: 'exito', texto: `¡Bienvenido a Punto Tech, ${d.nombre.trim()}!` });
      router.replace(volver);
    } catch (err) {
      setEnviando(false);
      if (err instanceof ErrorDeApi) {
        if (err.codigo === 'CORREO_REGISTRADO') return setErrores({ email: err.message });
        if (err.codigo === 'USUARIO_REGISTRADO') return setErrores({ username: err.message });
        const porCampo = err.porCampo;
        if (Object.keys(porCampo).length) return setErrores(porCampo);
      }
      setGeneral(mensajeDeError(err));
    }
  };

  const reglas = [
    { ok: d.password.length >= 8, t: '8 caracteres o más' },
    { ok: /[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(d.password), t: 'Una letra' },
    { ok: /\d/.test(d.password), t: 'Un número' },
  ];

  return (
    <form onSubmit={enviar} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Nombre" value={d.nombre} onChange={cambiar('nombre')} error={errores.nombre} autoComplete="given-name" required autoFocus />
        <Campo etiqueta="Apellido" value={d.apellido} onChange={cambiar('apellido')} error={errores.apellido} autoComplete="family-name" required />
      </div>
      <Campo etiqueta="Correo electrónico" type="email" value={d.email} onChange={cambiar('email')} error={errores.email} autoComplete="email" inputMode="email" required />
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Nombre de usuario" value={d.username} onChange={cambiar('username')} error={errores.username} autoComplete="username" autoCapitalize="none" required />
        <Campo
          etiqueta="Celular (opcional)"
          type="tel"
          value={d.telefono}
          onChange={cambiar('telefono')}
          error={errores.telefono}
          autoComplete="tel-national"
          inputMode="tel"
          placeholder="300 123 4567"
        />
      </div>
      <div>
        <Campo etiqueta="Contraseña" type="password" value={d.password} onChange={cambiar('password')} error={errores.password} autoComplete="new-password" required />
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs" aria-label="Requisitos de la contraseña">
          {reglas.map((r) => (
            <li key={r.t} className={`flex items-center gap-1 transition-colors ${r.ok ? 'text-exito' : 'text-suave'}`}>
              <Check className={`size-3.5 transition-transform ${r.ok ? 'scale-100' : 'scale-0'}`} aria-hidden />
              {r.t}
              <span className="sr-only">{r.ok ? '(cumplido)' : '(pendiente)'}</span>
            </li>
          ))}
        </ul>
      </div>
      {general && (
        <p role="alert" className="rounded-xl bg-marca-suave px-4 py-3 text-sm font-medium text-marca">
          {general}
        </p>
      )}
      <button
        type="submit"
        disabled={enviando}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-marca font-semibold text-white transition hover:bg-marca-fuerte active:scale-[0.98] disabled:opacity-50"
      >
        {enviando && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
        Crear cuenta
      </button>
      <p className="text-center text-sm text-suave">
        ¿Ya tienes cuenta?{' '}
        <Link href={`/ingresar${volver !== '/' ? `?volver=${encodeURIComponent(volver)}` : ''}`} className="font-semibold text-marca hover:underline">
          Ingresa
        </Link>
      </p>
    </form>
  );
}
