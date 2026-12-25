// Estilos globales del sistema de diseño: una sola vez, acá.
import './design-system/tokens.css'
import './design-system/base.css'
import { showFatalError } from './fatalError.js'
import { startPwa } from './pwa/pwa.js'
import { startTheme } from './theme/theme.js'

startTheme()

// Primero el service worker, y la app aparte: si una versión no llega a cargar, igual se busca la siguiente y
// "Reload" puede pasar a ella. Solo en el build: en desarrollo no hay service worker.
if (import.meta.env.PROD) startPwa()

import('./start.jsx').catch(showFatalError)
