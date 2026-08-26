import { useState, useRef } from 'react';
import { supabase } from '../lib/supabase';

export default function BulkSender() {
  const [phoneListText, setPhoneListText] = useState('');
  const [messageText, setMessageText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [progressLog, setProgressLog] = useState([]);
  const [currentProgress, setCurrentProgress] = useState(0);
  const [totalToSend, setTotalToSend] = useState(0);
  const fileInputRef = useRef(null);

  // Pausa en milisegundos entre envíos (3 segundos)
  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  // Función para procesar y limpiar los números de teléfono
  const parsePhoneNumbers = () => {
    return phoneListText
      .split(/[\n,]+/)
      .map((p) => p.replace(/[^0-9]/g, ''))
      .filter((p) => p.length >= 8);
  };

  // Función de subida de imagen a Supabase Storage
  const uploadImageToSupabase = async (file) => {
    if (!file) return null;
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `bulk_${Date.now()}.${fileExt}`;
      const { error } = await supabase.storage
        .from('chat-attachments')
        .upload(fileName, file);

      if (error) {
        console.error('Error al subir a Supabase:', error);
        return null;
      }

      const { data } = supabase.storage
        .from('chat-attachments')
        .getPublicUrl(fileName);

      return data.publicUrl;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  // Función principal de envío
  const handleStartSending = async (onlyFirstFive = false) => {
    const rawPhones = parsePhoneNumbers();

    if (rawPhones.length === 0) {
      alert('Ingresá al menos un número de teléfono válido.');
      return;
    }

    if (!messageText.trim() && !selectedFile) {
      alert('Ingresá un mensaje de texto o adjuntá una imagen.');
      return;
    }

    const phonesToSend = onlyFirstFive ? rawPhones.slice(0, 5) : rawPhones;

    setIsSending(true);
    setProgressLog([]);
    setTotalToSend(phonesToSend.length);
    setCurrentProgress(0);

    // 1. Subir la imagen una sola vez
    let uploadedImageUrl = null;
    if (selectedFile) {
      setProgressLog((prev) => [...prev, '⏳ Subiendo imagen a la nube...']);
      uploadedImageUrl = await uploadImageToSupabase(selectedFile);
      if (!uploadedImageUrl) {
        setProgressLog((prev) => [...prev, '⚠️ Error al subir imagen, se enviará solo texto.']);
      } else {
        setProgressLog((prev) => [...prev, '✅ Imagen lista en la nube.']);
      }
    }

    // 2. Recorrer la lista con pausa de 3 segundos
    for (let i = 0; i < phonesToSend.length; i++) {
      const phone = phonesToSend[i];
      const targetPhone = phone.startsWith('54') ? `+${phone}` : `+549${phone}`;

      try {
        const response = await fetch('https://whatsapp-server-qr.onrender.com/send-message', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phone: targetPhone,
            message: messageText,
            imageUrl: uploadedImageUrl
          })
        });

        if (response.ok) {
          setProgressLog((prev) => [...prev, `[${i + 1}/${phonesToSend.length}] ✅ Enviado a ${targetPhone}`]);
        } else {
          setProgressLog((prev) => [...prev, `[${i + 1}/${phonesToSend.length}] ❌ Falló envío a ${targetPhone}`]);
        }
      } catch (err) {
        setProgressLog((prev) => [...prev, `[${i + 1}/${phonesToSend.length}] ❌ Error de red con ${targetPhone}`]);
      }

      setCurrentProgress(i + 1);

      // Si no es el último, esperar 3 segundos antes del siguiente
      if (i < phonesToSend.length - 1) {
        await delay(3000);
      }
    }

    setIsSending(false);
    alert('¡Proceso de envío finalizado!');
  };

  const detectedCount = parsePhoneNumbers().length;

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <span style={{ fontSize: '28px' }}>🚀</span>
          <div>
            <h2 style={{ margin: 0, color: '#fff' }}>WhatsApp Sender Pro</h2>
            <p style={{ margin: 0, color: '#8892b0', fontSize: '14px' }}>Envío masivo seguro con imágenes y pausas anti-bloqueo</p>
          </div>
        </div>

        {/* 1. Lista de teléfonos */}
        <div style={styles.formGroup}>
          <label style={styles.label}>
            Lista de Teléfonos (detectados: <strong style={{ color: '#64ffda' }}>{detectedCount}</strong>)
          </label>
          <textarea
            style={styles.textarea}
            rows={5}
            placeholder="Pegá los números acá, uno por renglón o separados por coma. Ejemplo:&#10;3512345678&#10;3518765432"
            value={phoneListText}
            onChange={(e) => setPhoneListText(e.target.value)}
            disabled={isSending}
          />
        </div>

        {/* 2. Mensaje de texto */}
        <div style={styles.formGroup}>
          <label style={styles.label}>Mensaje / Pie de foto</label>
          <textarea
            style={styles.textarea}
            rows={3}
            placeholder="Escribí el texto de la promoción o aviso..."
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            disabled={isSending}
          />
        </div>

        {/* 3. Adjuntar Imagen */}
        <div style={styles.formGroup}>
          <label style={styles.label}>Imagen adjunta (opcional)</label>
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            style={{ display: 'none' }}
            onChange={(e) => setSelectedFile(e.target.files[0])}
            disabled={isSending}
          />
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              style={styles.btnSecondary}
              disabled={isSending}
            >
              📷 {selectedFile ? 'Cambiar Imagen' : 'Seleccionar Imagen'}
            </button>
            {selectedFile && (
              <span style={{ color: '#ffb86c', fontSize: '13px' }}>
                📎 {selectedFile.name} (
                <span
                  style={{ color: '#ff5555', cursor: 'pointer', marginLeft: '4px' }}
                  onClick={() => setSelectedFile(null)}
                >
                  quitar
                </span>
                )
              </span>
            )}
          </div>
        </div>

        {/* 4. Botones de acción */}
        <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
          <button
            style={{ ...styles.btnPrimary, background: '#ff9800' }}
            onClick={() => handleStartSending(true)}
            disabled={isSending || detectedCount === 0}
          >
            {isSending ? 'Enviando...' : '⚡ Enviar a los Primeros 5'}
          </button>

          <button
            style={styles.btnPrimary}
            onClick={() => handleStartSending(false)}
            disabled={isSending || detectedCount === 0}
          >
            {isSending ? `Enviando (${currentProgress}/${totalToSend})...` : `🚀 Enviar a Todos (${detectedCount})`}
          </button>
        </div>

        {/* 5. Consola de progreso en vivo */}
        {progressLog.length > 0 && (
          <div style={styles.logContainer}>
            <div style={{ color: '#a0aec0', fontSize: '12px', marginBottom: '8px' }}>Registro de envíos:</div>
            {progressLog.map((log, index) => (
              <div key={index} style={{ fontSize: '13px', margin: '3px 0', fontFamily: 'monospace' }}>
                {log}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: '#0f172a',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '20px',
    fontFamily: 'Segoe UI, Roboto, Helvetica, sans-serif'
  },
  card: {
    background: '#1e293b',
    borderRadius: '12px',
    padding: '30px',
    width: '100%',
    maxWidth: '560px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
    border: '1px solid #334155'
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    marginBottom: '24px',
    borderBottom: '1px solid #334155',
    paddingBottom: '16px'
  },
  formGroup: {
    marginBottom: '16px'
  },
  label: {
    display: 'block',
    color: '#cbd5e1',
    fontSize: '13px',
    fontWeight: '600',
    marginBottom: '6px'
  },
  textarea: {
    width: '100%',
    boxSizing: 'border-box',
    background: '#0f172a',
    border: '1px solid #475569',
    borderRadius: '8px',
    color: '#fff',
    padding: '12px',
    fontSize: '14px',
    outline: 'none',
    resize: 'vertical'
  },
  btnPrimary: {
    flex: 1,
    padding: '12px',
    background: '#2563eb',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '14px'
  },
  btnSecondary: {
    padding: '10px 16px',
    background: '#334155',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '13px'
  },
  logContainer: {
    marginTop: '20px',
    background: '#0a0f1d',
    padding: '12px',
    borderRadius: '8px',
    maxHeight: '160px',
    overflowY: 'auto',
    border: '1px solid #1e293b'
  }
};