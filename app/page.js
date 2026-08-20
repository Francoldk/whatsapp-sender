'use client';

import { useState } from 'react';

export default function Home() {
  const [telefono, setTelefono] = useState('');
  const [mensaje, setMensaje] = useState(
    '¡Hola! Te comparto la información y la imagen adjunta. Cualquier duda quedo a disposición.'
  );
  const [archivo, setArchivo] = useState(null);
  const [preview, setPreview] = useState(null);
  const [estado, setEstado] = useState('');

  // Manejar subida y previsualización de imagen
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setArchivo(file);
      setPreview(URL.createObjectURL(file));
      setEstado('');
    }
  };

  // Enviar / Compartir
  const handleEnviar = async () => {
    if (!telefono && !navigator.share) {
      alert('Por favor ingresá un número de teléfono.');
      return;
    }

    // Formatear teléfono: quitar espacios, guiones y signos
    const numLimpio = telefono.replace(/\D/g, '');

    // 1. Si estamos en móvil y soporta compartir archivos nativamente
    if (navigator.share && archivo && navigator.canShare && navigator.canShare({ files: [archivo] })) {
      try {
        await navigator.share({
          files: [archivo],
          text: mensaje,
          title: 'Compartir por WhatsApp',
        });
        setEstado('¡Compartido con éxito!');
        return;
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error al compartir:', err);
        }
      }
    }

    // 2. Si no soporta compartir archivo (ej. PC) o no seleccionó imagen: abre wa.me
    const textoCodificado = encodeURIComponent(mensaje);
    const urlWhatsapp = numLimpio 
      ? `https://wa.me/${numLimpio}?text=${textoCodificado}`
      : `https://wa.me/?text=${textoCodificado}`;

    // Intentar copiar la imagen al portapapeles en PC si existe
    if (archivo && window.ClipboardItem) {
      try {
        const item = new ClipboardItem({ [archivo.type]: archivo });
        await navigator.clipboard.write([item]);
        setEstado('Texto listo y foto copiada al portapapeles (Pegala con Ctrl+V en WhatsApp).');
      } catch (e) {
        setEstado('Abriendo WhatsApp con el texto...');
      }
    }

    window.open(urlWhatsapp, '_blank');
  };

  return (
    <main className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-xl space-y-5">
        
        {/* Encabezado */}
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-bold text-emerald-400">WhatsApp Dispatcher</h1>
          <p className="text-sm text-slate-400">Prepará y enviá texto + imagen gratis</p>
        </div>

        {/* Campo Teléfono */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
            Teléfono (con código de país, ej: 549351...)
          </label>
          <input
            type="tel"
            placeholder="Ej: 5493511234567"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Mensaje Predefinido */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
            Mensaje
          </label>
          <textarea
            rows={4}
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 text-sm"
          />
        </div>

        {/* Subir Imagen */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
            Imagen / Folleto
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="block w-full text-xs text-slate-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-600 file:text-white hover:file:bg-emerald-500 cursor-pointer"
          />
          {preview && (
            <div className="mt-3 rounded-lg overflow-hidden border border-slate-700 max-h-48 flex justify-center bg-slate-900">
              <img src={preview} alt="Vista previa" className="object-contain h-48" />
            </div>
          )}
        </div>

        {/* Botón de Envío */}
        <button
          onClick={handleEnviar}
          className="w-full bg-emerald-500 hover:bg-emerald-600 active:scale-95 transition-all text-slate-950 font-bold py-3 px-4 rounded-xl shadow-lg flex items-center justify-center gap-2"
        >
          <span>Abrir y Enviar por WhatsApp</span>
        </button>

        {/* Mensaje de estado */}
        {estado && (
          <p className="text-xs text-center text-emerald-400 bg-emerald-950/40 border border-emerald-800/50 p-2 rounded-lg">
            {estado}
          </p>
        )}
      </div>
    </main>
  );
}