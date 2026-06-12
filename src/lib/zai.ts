import fs from 'fs'
import path from 'path'
import ZAI from 'z-ai-web-dev-sdk'

let configInitialized = false

/**
 * Ensures the .z-ai-config file exists for z-ai-web-dev-sdk,
 * then creates and returns a ZAI instance.
 * 
 * On platforms like Netlify, the config file won't exist at deploy time,
 * so we create it from environment variables or copy from /etc/.
 */
export async function getZAI(): Promise<ZAI> {
  if (!configInitialized) {
    const projectConfigPath = path.join(process.cwd(), '.z-ai-config')
    
    // Check if project config already exists and is valid
    let configExists = false
    try {
      const configStr = fs.readFileSync(projectConfigPath, 'utf-8')
      const config = JSON.parse(configStr)
      if (config.baseUrl && config.apiKey) {
        configExists = true
      }
    } catch {
      // Config doesn't exist or is invalid
    }

    if (!configExists) {
      // Try to copy from /etc/.z-ai-config (development/sandbox environment)
      let configWritten = false
      try {
        const etcConfig = fs.readFileSync('/etc/.z-ai-config', 'utf-8')
        const config = JSON.parse(etcConfig)
        if (config.baseUrl && config.apiKey) {
          fs.writeFileSync(projectConfigPath, JSON.stringify(config, null, 2))
          configWritten = true
        }
      } catch {
        // /etc config not available
      }

      // If still no config, try from environment variables
      if (!configWritten) {
        const baseUrl = process.env.ZAI_BASE_URL
        const apiKey = process.env.ZAI_API_KEY
        
        if (baseUrl && apiKey) {
          const config = {
            baseUrl,
            apiKey,
            chatId: process.env.ZAI_CHAT_ID || '',
            userId: process.env.ZAI_USER_ID || '',
            token: process.env.ZAI_TOKEN || '',
          }
          fs.writeFileSync(projectConfigPath, JSON.stringify(config, null, 2))
          configWritten = true
        }
      }
    }

    configInitialized = true
  }

  return ZAI.create()
}
