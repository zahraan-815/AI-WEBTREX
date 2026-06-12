import fs from 'fs'
import path from 'path'

/**
 * Ensures the .z-ai-config file exists for z-ai-web-dev-sdk.
 * On platforms like Netlify, the config file won't exist at deploy time,
 * so we create it from environment variables at runtime.
 */
export function ensureZAIConfig() {
  const configPaths = [
    path.join(process.cwd(), '.z-ai-config'),
  ]

  // Check if config already exists
  for (const filePath of configPaths) {
    try {
      const configStr = fs.readFileSync(filePath, 'utf-8')
      const config = JSON.parse(configStr)
      if (config.baseUrl && config.apiKey) {
        return // Config exists and is valid
      }
    } catch {
      // Continue
    }
  }

  // Try to read from /etc/.z-ai-config (development environment)
  try {
    const etcConfig = fs.readFileSync('/etc/.z-ai-config', 'utf-8')
    const config = JSON.parse(etcConfig)
    if (config.baseUrl && config.apiKey) {
      // Write to project directory for SDK to find
      fs.writeFileSync(
        path.join(process.cwd(), '.z-ai-config'),
        JSON.stringify(config, null, 2)
      )
      return
    }
  } catch {
    // Continue
  }

  // Create from environment variables
  const baseUrl = process.env.ZAI_BASE_URL
  const apiKey = process.env.ZAI_API_KEY
  const chatId = process.env.ZAI_CHAT_ID || ''
  const userId = process.env.ZAI_USER_ID || ''
  const token = process.env.ZAI_TOKEN || ''

  if (baseUrl && apiKey) {
    const config = {
      baseUrl,
      apiKey,
      ...(chatId && { chatId }),
      ...(userId && { userId }),
      ...(token && { token }),
    }
    fs.writeFileSync(
      path.join(process.cwd(), '.z-ai-config'),
      JSON.stringify(config, null, 2)
    )
  }
}
