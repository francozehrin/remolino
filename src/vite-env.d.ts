/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Número de WhatsApp que recibe los pedidos, formato internacional (ej. 5493511234567). */
  readonly VITE_WHATSAPP_NUMBER?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

/** URL absoluta del sitio sin barra final (VITE_SITE_URL, ver vite.config.ts). */
declare const __SITE_URL__: string
