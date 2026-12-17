'use client';
// Formulario para agregar una dirección de envío (Colombia: departamento,
// ciudad o municipio, dirección y celular).
import { LoaderCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Campo } from '@/components/cuenta/ui-formulario';
import { api, ErrorDeApi, mensajeDeError } from '@/lib/api-cliente';
import type { ConfigTienda, Direccion } from '@/lib/tipos';
import { useSesion } from '@/stores/sesion';

export function FormularioDireccion({ alGuardar, alCancelar }: { alGuardar: (d: Direccion) => void; alCancelar?: () => void }) {
  const usuario = useSesion((s) => s.usuario);
  const [departamentos, setDepartamentos] = useState<string[]>([]);
  const [d, setD] = useState({
    alias: 'Casa',
    destinatario: usuario ? `${usuario.nombre} ${usuario.apellido}` : '',
    departamento: '',
    ciudad: '',
    direccion: '',
    barrio: '',
    telefono: usuario?.telefono ?? '',
    indicaciones: '',
  });
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [general, setGeneral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    api<ConfigTienda>('/tienda')
      .then((t) => setDepartamentos(t.departamentos))
      .catch(() => undefined);
  }, []);

  const cambiar = (campo: keyof typeof d) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setD({ ...d, [campo]: e.target.value });

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (d.destinatario.trim().length < 3) errs.destinatario = '¿Quién recibe el pedido?';
    if (!d.departamento) errs.departamento = 'Elige el departamento';
    if (d.ciudad.trim().length < 2) errs.ciudad = 'Escribe la ciudad o municipio';
    if (d.direccion.trim().length < 5) errs.direccion = 'Escribe la dirección completa';
    if (!/^3\d{9}$/.test(d.telefono.replace(/\D/g, '').replace(/^57(?=3\d{9}$)/, ''))) errs.telefono = 'Celular de 10 dígitos (ej. 3001234567)';
    setErrores(errs);
    if (Object.keys(errs).length) return;

    setEnviando(true);
    setGeneral(null);
    try {
      const nueva = await api<Direccion>('/direcciones', { metodo: 'POST', cuerpo: d });
      alGuardar(nueva);
    } catch (err) {
      if (err instanceof ErrorDeApi && Object.keys(err.porCampo).length) setErrores(err.porCampo);
      else setGeneral(mensajeDeError(err));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={enviar} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Nombre de quien recibe" value={d.destinatario} onChange={cambiar('destinatario')} error={errores.destinatario} autoComplete="name" />
        <Campo etiqueta="Celular de contacto" type="tel" inputMode="tel" value={d.telefono} onChange={cambiar('telefono')} error={errores.telefono} autoComplete="tel-national" placeholder="300 123 4567" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="departamento" className="mb-1.5 block text-sm font-medium">
            Departamento
          </label>
          <select
            id="departamento"
            value={d.departamento}
            onChange={cambiar('departamento')}
            aria-invalid={!!errores.departamento}
            className={`h-12 w-full rounded-xl border bg-fondo px-3 text-[15px] outline-none transition focus:border-marca ${errores.departamento ? 'border-marca' : 'border-borde'}`}
          >
            <option value="">Selecciona…</option>
            {departamentos.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
          {errores.departamento && <p className="mt-1 text-sm text-marca">{errores.departamento}</p>}
        </div>
        <Campo etiqueta="Ciudad o municipio" value={d.ciudad} onChange={cambiar('ciudad')} error={errores.ciudad} autoComplete="address-level2" />
      </div>
      <Campo etiqueta="Dirección" value={d.direccion} onChange={cambiar('direccion')} error={errores.direccion} autoComplete="street-address" placeholder="Calle 10 # 43A-25, apto 502" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Barrio (opcional)" value={d.barrio} onChange={cambiar('barrio')} error={errores.barrio} />
        <Campo etiqueta="Nombre de la dirección" value={d.alias} onChange={cambiar('alias')} error={errores.alias} placeholder="Casa, Oficina…" />
      </div>
      <Campo etiqueta="Indicaciones (opcional)" value={d.indicaciones} onChange={cambiar('indicaciones')} error={errores.indicaciones} placeholder="Portería, color de la casa, horario…" />
      {general && (
        <p role="alert" className="rounded-xl bg-marca-suave px-4 py-3 text-sm font-medium text-marca">
          {general}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={enviando} className="flex h-11 items-center gap-2 rounded-xl bg-texto px-6 font-semibold text-fondo transition hover:opacity-90 disabled:opacity-50">
          {enviando && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
          Guardar dirección
        </button>
        {alCancelar && (
          <button type="button" onClick={alCancelar} className="h-11 rounded-xl px-5 font-semibold text-suave transition hover:bg-superficie">
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
