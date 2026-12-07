import { defineCloudflareConfig } from '@opennextjs/cloudflare'

// Pages are rendered per request (no incremental cache), so no R2 bucket is needed.
export default defineCloudflareConfig()
