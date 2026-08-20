'use client';

import { useState } from 'react';

export default function Home() {
  const [numerosTexto, setNumerosTexto] = useState('');
  const [mensaje, setMensaje] = useState(
    '¡Hola! Te comparto la información y la imagen adjunta. Cualquier duda quedo a disposición.'
  );
  const [archivo, setArchivo] = useState(null);
  const [preview, setPreview] = useState(null);
  const [enviados, setEnviados] = useState({});
  const [estadoGlobal, setEstadoGlobal] = useState('');

  // Limpiar y separar números ingresados
  const obtenerListaNumeros = () => {
    return numerosTexto
      .split(/[\n,;]+/)
      .map((n) => n.replace(/\D/g, ''))
      .filter((n) => n.length >= 8);
  };

  const listaNumeros = obtenerListaNumeros();

  // Subida de imagen y copia al portapapeles
  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setArchivo(file);
      setPreview(URL.createObjectURL(file));
      
      // En PC: intentar precargar la imagen en el portapapeles
      if (window.ClipboardItem) {
        try {
          const item = new ClipboardItem({ [file.type]: file });
          await navigator.clipboard.write([item]);
          setEstadoGlobal('Imagen cargada y copiada al portapapeles (Pegala con Ctrl+V en WhatsApp Web).');
        } catch {
          setEstadoGlobal('Imagen cargada.');
        }
      }
    }
  };

  // Enviar a un número específico
  const enviarAContacto = async (num) => {
    // 1. Si es celular y soporta compartir nativo
    if (navigator.share && archivo && navigator.canShare && navigator.canShare({ files: [archivo] })) {
      try {
        await navigator.share({
          files: [archivo],
          text: mensaje,
          title: 'Compartir folleto',
        });
        setEnviados((prev) => ({ ...prev, [num]: true }));
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }

    // 2. Abrir WhatsApp directamente con el texto
    const textoCodificado = encodeURIComponent(mensaje);
    const url = `https://wa.me/${num}?text=${textoCodificado}`;
    
    // Asegurar copiado de imagen al portapapeles si estamos en PC
    if (archivo && window.ClipboardItem) {
      try {
        const item = new ClipboardItem({ [archivo.type]: archivo });
        await navigator.clipboard.write([item]);
      } catch {}
    }

    window.open(url, '_blank');
    setEnviados((prev) => ({ ...prev, [num]: true }));
  };

  // Compartir general (abre WhatsApp para elegir contactos directos en el celu)
  const compartirDirectoCelular = async () => {
    if (navigator.share) {
      try {
        const shareData = { text: mensaje, title: 'Compartir' };
        if (archivo && navigator.canShare && navigator.canShare({ files: [archivo] })) {
          shareData.files = [archivo];
        }
        await navigator.share(shareData);
      } catch (err) {
        if (err.name !== 'AbortError') console.error(err);
      }
    } else {
      const url = `https://wa.me/?text=${encodeURIComponent(mensaje)}`;
      window.open(url, '_blank');
    }
  };

  return (
    <main className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-xl space-y-5">
        
        {/* Título */}
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-bold text-emerald-400">Despachador Masivo WhatsApp</h1>
          <p className="text-xs text-slate-400">Pegá tu lista de clientes y despachá uno a uno sin perder el hilo</p>
        </div>

        {/* Lista de Teléfonos */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Teléfonos (uno por línea o separados por coma)
            </label>
            <span className="text-xs font-bold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-800/40">
              {listaNumeros.length} detectados
            </span>
          </div>
          <textarea
            rows={3}
            placeholder="5493511234567&#10;5493517654321&#10;5491122334455"
            value={numerosTexto}
            onChange={(e) => setNumerosTexto(e.target.value)}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 text-xs font-mono"
          />
        </div>

        {/* Mensaje */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
            Mensaje Predefinido
          </label>
          <textarea
            rows={3}
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 text-xs"
          />
        </div>

        {/* Imagen */}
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
            <div className="mt-2 rounded-lg overflow-hidden border border-slate-700 max-h-36 flex justify-center bg-slate-900">
              <img src={preview} alt="Vista previa" className="object-contain h-36" />
            </div>
          )}
        </div>

        {/* Estado global */}
        {estadoGlobal && (
          <p className="text-xs text-center text-emerald-400 bg-emerald-950/40 border border-emerald-800/50 p-2 rounded-lg">
            {estadoGlobal}
          </p>
        )}

        {/* Cola de Contactos */}
        {listaNumeros.length > 0 ? (
          <div className="space-y-2 pt-2 border-t border-slate-700">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Cola de Envíos
            </p>
            <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
              {listaNumeros.map((num, idx) => {
                const yaEnviado = enviados[num];
                return (
                  <div
                    key={`${num}-${idx}`}
                    className={`flex items-center justify-between p-2.5 rounded-lg border transition-all ${
                      yaEnviado
                        ? 'bg-slate-900/50 border-slate-800 opacity-60'
                        : 'bg-slate-900 border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-slate-400">#{idx + 1}</span>
                      <span className="text-sm font-semibold text-white tracking-wide">+{num}</span>
                    </div>

                    <button
                      onClick={() => enviarAContacto(num)}
                      className={`text-xs px-3 py-1.5 rounded-md font-bold transition-all ${
                        yaEnviado
                          ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                          : 'bg-emerald-500 hover:bg-emerald-600 text-slate-950 shadow-md'
                      }`}
                    >
                      {yaEnviado ? '✓ Reenviar' : 'Enviar WhatsApp →'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <button
            onClick={compartirDirectoCelular}
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-3 px-4 rounded-xl shadow-lg"
          >
            Abrir Compartir General
          </button>
        )}
      </div>
    </main>
  );
}