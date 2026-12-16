# Clonar voz con Chatterbox (resemble-ai/chatterbox) en Colab con tarjeta T4.
# Uso desde Claude Code: subir la nota de voz como /content/referencia.wav con Colab CLI y ejecutar este script.
# Necesita tarjeta gráfica: no corre en la máquina de la sesión.
import subprocess, sys
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "chatterbox-tts"], check=True)

import torchaudio
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

texto = sys.argv[1] if len(sys.argv) > 1 else "Hola, esta es mi voz clonada."
modelo = ChatterboxMultilingualTTS.from_pretrained(device="cuda")
wav = modelo.generate(texto, language_id="es", audio_prompt_path="/content/referencia.wav")
torchaudio.save("/content/voz_clonada.wav", wav, modelo.sr)
print("LISTO")
