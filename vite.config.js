import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import chat from './api/chat.js'

function registerChat(server) {
  server.middlewares.use('/api/chat', chat)
}
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'portfolio-chat',
      configureServer: registerChat,
      configurePreviewServer: registerChat,
    },
  ],
})
