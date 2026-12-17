'use client';
// Piezas comunes de los formularios: campo con etiqueta y error, contraseña
// con botón para mostrarla, y destino seguro después de iniciar sesión.
import { Eye, EyeOff } from 'lucide-react';
import { clsx } from 'clsx';
import { useId, useState, type InputHTMLAttributes } from 'react';

interface CampoProps extends InputHTMLAttributes<HTMLInputElement> {
  etiqueta: string;
  error?: string;
  ayuda?: string;
}

export function Campo({ etiqueta, error, ayuda, className, type, ...resto }: CampoProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const esClave = type === 'password';
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {etiqueta}
      </label>
      <div className="relative">
        <input
          id={id}
          type={esClave && visible ? 'text' : type}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : ayuda ? `${id}-ayuda` : undefined}
          className={clsx(
            'h-12 w-full rounded-xl border bg-fondo px-4 text-[15px] outline-none transition placeholder:text-suave/70',
            'focus:border-marca focus:shadow-[0_0_0_4px_var(--marca-suave)]',
            error ? 'border-marca' : 'border-borde',
            esClave && 'pr-12',
          )}
          {...resto}
        />
        {esClave && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            className="absolute inset-y-0 right-1 my-auto flex size-10 items-center justify-center rounded-lg text-suave transition hover:text-texto"
            aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            {visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
          </button>
        )}
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-sm text-marca">
          {error}
        </p>
      ) : (
        ayuda && (
          <p id={`${id}-ayuda`} className="mt-1 text-xs text-suave">
            {ayuda}
          </p>
        )
      )}
    </div>
  );
}

/** Solo rutas internas ("/checkout"), nunca otro sitio ("//malo.com"). */
export const destinoSeguro = (v: string | null) => (v && v.startsWith('/') && !v.startsWith('//') ? v : '/');
