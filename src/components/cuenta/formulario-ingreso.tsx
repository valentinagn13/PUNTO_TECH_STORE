'use client';
import { LoaderCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { mensajeDeError } from '@/lib/api-cliente';
import { avisar } from '@/stores/avisos';
import { useSesion } from '@/stores/sesion';
import { Campo, destinoSeguro } from './ui-formulario';

export function FormularioIngreso() {
  const router = useRouter();
  const volver = destinoSeguro(useSearchParams().get('volver'));
  const { ingresar, estado } = useSesion();
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  // Si ya tiene sesión, no tiene sentido mostrar el formulario.
  useEffect(() => {
    if (estado === 'autenticado' && !enviando) router.replace(volver);
  }, [estado, enviando, router, volver]);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    setError(null);
    try {
      await ingresar(usuario.trim(), clave);
      avisar({ tipo: 'exito', texto: '¡Hola de nuevo! Iniciaste sesión.' });
      router.replace(volver);
    } catch (err) {
      setError(mensajeDeError(err));
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={enviar} className="space-y-4" noValidate>
      <Campo
        etiqueta="Correo o usuario"
        value={usuario}
        onChange={(e) => setUsuario(e.target.value)}
        autoComplete="username"
        autoCapitalize="none"
        required
        autoFocus
      />
      <Campo etiqueta="Contraseña" type="password" value={clave} onChange={(e) => setClave(e.target.value)} autoComplete="current-password" required />
      {error && (
        <p role="alert" className="rounded-xl bg-marca-suave px-4 py-3 text-sm font-medium text-marca">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={enviando || !usuario.trim() || !clave}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-marca font-semibold text-white transition hover:bg-marca-fuerte active:scale-[0.98] disabled:opacity-50"
      >
        {enviando && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
        Ingresar
      </button>
      <p className="text-center text-sm text-suave">
        ¿No tienes cuenta?{' '}
        <Link href={`/registro${volver !== '/' ? `?volver=${encodeURIComponent(volver)}` : ''}`} className="font-semibold text-marca hover:underline">
          Regístrate gratis
        </Link>
      </p>
    </form>
  );
}
