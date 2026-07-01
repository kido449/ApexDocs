export interface NavCategory {
  title: string;
  items: {
    title: string;
    slug: string;
    badge?: string;
    isNew?: boolean;
  }[];
}

export interface CodeSnippet {
  language: 'bash' | 'typescript' | 'python' | 'go' | 'json';
  code: string;
  label?: string;
}

export interface DocSection {
  id: string;
  title: string;
  content: string;
  type?: 'paragraph' | 'callout' | 'code' | 'steps' | 'table';
  calloutType?: 'info' | 'warning' | 'tip' | 'important';
  codeSnippet?: CodeSnippet[];
  steps?: { title: string; description: string }[];
}

export interface DocArticle {
  id: string;
  slug: string; // e.g. "getting-started/quickstart"
  title: string;
  description: string;
  category: string;
  updatedAt: string;
  readTime: string;
  sections: DocSection[];
}

export interface ApiParam {
  name: string;
  type: string;
  required: boolean;
  description: string;
  defaultValue?: string;
}

export interface ApiEndpoint {
  id: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  title: string;
  description: string;
  category: string;
  queryParams?: ApiParam[];
  headers?: ApiParam[];
  requestBody?: string;
  responseMock: string;
  statusCode: number;
  latencyMs: number;
}

export const NAV_CATEGORIES: NavCategory[] = [
  {
    title: "Getting Started",
    items: [
      { title: "Quickstart Guide", slug: "getting-started/quickstart", badge: "10 min", isNew: false },
      { title: "Installation & Setup", slug: "getting-started/installation" },
      { title: "Architecture Overview", slug: "getting-started/architecture", isNew: true },
    ]
  },
  {
    title: "Core Concepts",
    items: [
      { title: "Authentication & Keys", slug: "core-concepts/authentication", badge: "Important" },
      { title: "Rate Limiting & Quotas", slug: "core-concepts/rate-limits" },
      { title: "Error Handling", slug: "core-concepts/error-handling" },
      { title: "Webhooks & Events", slug: "core-concepts/webhooks", isNew: true },
    ]
  },
  {
    title: "API Reference",
    items: [
      { title: "Interactive Playground", slug: "api-ref", badge: "Live API" },
      { title: "Models & Endpoints", slug: "api-ref#endpoints" },
    ]
  },
  {
    title: "SDKs & Tools",
    items: [
      { title: "TypeScript / Node.js", slug: "sdks/typescript", badge: "v2.4" },
      { title: "Python SDK", slug: "sdks/python", badge: "v1.9" },
      { title: "Go Library", slug: "sdks/go" },
    ]
  }
];

export const DOC_ARTICLES: DocArticle[] = [
  {
    id: "quickstart",
    slug: "getting-started/quickstart",
    title: "Quickstart Guide",
    description: "Learn how to integrate ApexDocs API into your application in under 10 minutes with zero configuration.",
    category: "Getting Started",
    updatedAt: "July 1, 2026",
    readTime: "5 min read",
    sections: [
      {
        id: "introduction",
        title: "Introduction to ApexDocs",
        type: "paragraph",
        content: "ApexDocs provides ultra-fast, real-time developer documentation generation and programmatic API monitoring. With our SDKs and REST endpoints, you can sync schemas, trigger document builds, and inspect request latency instantly from your deployment pipelines."
      },
      {
        id: "callout-tip",
        title: "Pro Tip",
        type: "callout",
        calloutType: "tip",
        content: "We recommend using our official TypeScript or Python SDKs for production workloads as they include built-in automatic retries and exponential backoff."
      },
      {
        id: "step-by-step",
        title: "Integration Steps",
        type: "steps",
        content: "Follow these simple steps to authenticate your application and dispatch your first schema sync request.",
        steps: [
          {
            title: "1. Obtain your API Key",
            description: "Navigate to your ApexDocs Dashboard under Settings > API Keys and generate a new production key starting with `apx_live_`."
          },
          {
            title: "2. Install the SDK",
            description: "Add the official client library to your project dependencies using npm, pip, or go get."
          },
          {
            title: "3. Initialize Client & Make Request",
            description: "Pass your API key to the client constructor and call `client.docs.sync()` to verify connectivity."
          }
        ]
      },
      {
        id: "installation-code",
        title: "Code Examples",
        type: "code",
        content: "Here is how you can initialize the client and verify authentication across different languages:",
        codeSnippet: [
          {
            language: "typescript",
            label: "TypeScript",
            code: `import { ApexClient } from '@apexdocs/sdk';\n\nconst client = new ApexClient({\n  apiKey: process.env.APEX_API_KEY || 'apx_live_99x88y77z66',\n  environment: 'production',\n});\n\nasync function run() {\n  const status = await client.health.check();\n  console.log('ApexDocs Status:', status.ok ? 'Online 🚀' : 'Offline');\n}\n\nrun();`
          },
          {
            language: "python",
            label: "Python",
            code: `from apexdocs import ApexClient\nimport os\n\nclient = ApexClient(\n    api_key=os.getenv("APEX_API_KEY", "apx_live_99x88y77z66")\n)\n\nresponse = client.health.check()\nprint(f"Status: {response.status}")`
          },
          {
            language: "bash",
            label: "cURL",
            code: `curl -X GET https://api.apexdocs.dev/v1/health \\\n  -H "Authorization: Bearer apx_live_99x88y77z66" \\\n  -H "Content-Type: application/json"`
          }
        ]
      },
      {
        id: "next-steps",
        title: "Next Steps",
        type: "callout",
        calloutType: "info",
        content: "Now that you have verified your installation, head over to the **Authentication & Keys** guide to understand scope management and token rotation."
      }
    ]
  },
  {
    id: "installation",
    slug: "getting-started/installation",
    title: "Installation & Setup",
    description: "Detailed system requirements, package manager commands, and environment variable configurations.",
    category: "Getting Started",
    updatedAt: "June 28, 2026",
    readTime: "4 min read",
    sections: [
      {
        id: "pkg-install",
        title: "Package Manager Setup",
        type: "code",
        content: "Install the core library using your preferred Node.js package manager:",
        codeSnippet: [
          { language: "bash", label: "npm", code: "npm install @apexdocs/sdk" },
          { language: "bash", label: "pnpm", code: "pnpm add @apexdocs/sdk" },
          { language: "bash", label: "yarn", code: "yarn add @apexdocs/sdk" },
          { language: "bash", label: "bun", code: "bun add @apexdocs/sdk" }
        ]
      },
      {
        id: "env-vars",
        title: "Environment Variables",
        type: "callout",
        calloutType: "warning",
        content: "Never hardcode your API secrets directly in your client bundle. Always store `APEX_API_KEY` in your `.env.local` file or server vault."
      }
    ]
  },
  {
    id: "authentication",
    slug: "core-concepts/authentication",
    title: "Authentication & API Keys",
    description: "Learn how to authenticate requests securely using OAuth2 Bearer tokens and API Key headers.",
    category: "Core Concepts",
    updatedAt: "July 1, 2026",
    readTime: "6 min read",
    sections: [
      {
        id: "auth-overview",
        title: "Bearer Token Authentication",
        type: "paragraph",
        content: "All requests made to the ApexDocs API must include an Authorization header with a valid Bearer token. Requests without a token will be rejected with an HTTP `401 Unauthorized` status code."
      },
      {
        id: "auth-code",
        title: "Authenticating Requests",
        type: "code",
        content: "Example of attaching the Bearer token to an HTTP request:",
        codeSnippet: [
          {
            language: "bash",
            label: "cURL",
            code: `curl -X GET https://api.apexdocs.dev/v1/projects \\\n  -H "Authorization: Bearer apx_live_123456789abcdef" \\\n  -H "X-Apex-Version: 2026-07-01"`
          },
          {
            language: "typescript",
            label: "Fetch API",
            code: `const res = await fetch('https://api.apexdocs.dev/v1/projects', {\n  headers: {\n    'Authorization': 'Bearer apx_live_123456789abcdef',\n    'Content-Type': 'application/json',\n  }\n});\nconst data = await res.json();`
          }
        ]
      },
      {
        id: "key-scopes",
        title: "API Key Scopes",
        type: "callout",
        calloutType: "important",
        content: "Production API keys can be restricted to read-only (`docs:read`), schema deployment (`schema:write`), or admin permissions (`admin:all`). Ensure principle of least privilege."
      }
    ]
  },
  {
    id: "webhooks",
    slug: "core-concepts/webhooks",
    title: "Webhooks & Events",
    description: "Receive real-time HTTP POST notifications when your documentation builds complete or API schemas drift.",
    category: "Core Concepts",
    updatedAt: "June 30, 2026",
    readTime: "5 min read",
    sections: [
      {
        id: "webhooks-intro",
        title: "Event Streaming",
        type: "paragraph",
        content: "When an event occurs (such as `build.success` or `schema.drift_detected`), ApexDocs sends a webhook payload to your registered callback URL signed with an HMAC-SHA256 signature."
      },
      {
        id: "webhook-payload",
        title: "Sample Webhook Payload",
        type: "code",
        content: "Example JSON body received on your endpoint:",
        codeSnippet: [
          {
            language: "json",
            label: "JSON Payload",
            code: `{\n  "id": "evt_88776655",\n  "type": "build.success",\n  "created_at": "2026-07-01T14:30:00Z",\n  "data": {\n    "project_id": "prj_apex_core",\n    "build_duration_ms": 1420,\n    "version": "v2.4.0",\n    "deploy_url": "https://docs.apexdocs.dev/v2.4.0"\n  }\n}`
          }
        ]
      }
    ]
  }
];

export const API_ENDPOINTS: ApiEndpoint[] = [
  {
    id: "get-projects",
    method: "GET",
    path: "/v1/projects",
    title: "List All Projects",
    description: "Retrieve a paginated list of documentation projects belonging to your organization.",
    category: "Projects",
    queryParams: [
      { name: "limit", type: "integer", required: false, description: "Number of results per page (max 100)", defaultValue: "20" },
      { name: "status", type: "string", required: false, description: "Filter by status: active, archived, or building", defaultValue: "active" }
    ],
    headers: [
      { name: "Authorization", type: "string", required: true, description: "Bearer token `apx_live_...`" }
    ],
    responseMock: `{\n  "object": "list",\n  "data": [\n    {\n      "id": "prj_core_api",\n      "name": "ApexCore API Docs",\n      "custom_domain": "docs.apexcore.io",\n      "status": "active",\n      "latest_build": "bld_990011",\n      "updated_at": "2026-07-01T12:00:00Z"\n    },\n    {\n      "id": "prj_mobile_sdk",\n      "name": "iOS/Android SDK Guide",\n      "custom_domain": "sdk.apexcore.io",\n      "status": "active",\n      "latest_build": "bld_990012",\n      "updated_at": "2026-06-29T18:30:00Z"\n    }\n  ],\n  "has_more": false\n}`,
    statusCode: 200,
    latencyMs: 84
  },
  {
    id: "post-sync-schema",
    method: "POST",
    path: "/v1/schemas/sync",
    title: "Sync OpenAPI Schema",
    description: "Upload an OpenAPI 3.1 or AsyncAPI schema spec to trigger an automated documentation compilation.",
    category: "Schemas",
    headers: [
      { name: "Authorization", type: "string", required: true, description: "Bearer token `apx_live_...`" },
      { name: "Content-Type", type: "string", required: true, description: "Must be `application/json`" }
    ],
    requestBody: `{\n  "project_id": "prj_core_api",\n  "schema_url": "https://api.mycompany.com/openapi.json",\n  "strict_validation": true,\n  "notify_slack": true\n}`,
    responseMock: `{\n  "status": "processing",\n  "job_id": "job_sync_445566",\n  "project_id": "prj_core_api",\n  "message": "Schema validation passed. Building documentation in background.",\n  "estimated_completion_seconds": 12\n}`,
    statusCode: 202,
    latencyMs: 142
  },
  {
    id: "delete-project",
    method: "DELETE",
    path: "/v1/projects/{project_id}",
    title: "Delete Documentation Project",
    description: "Permanently delete a project and purge its cached CDN distributions. This action cannot be undone.",
    category: "Projects",
    queryParams: [
      { name: "force", type: "boolean", required: false, description: "Force delete even if active domains are attached", defaultValue: "false" }
    ],
    headers: [
      { name: "Authorization", type: "string", required: true, description: "Bearer token `apx_live_...`" }
    ],
    responseMock: `{\n  "deleted": true,\n  "id": "prj_mobile_sdk",\n  "purged_cdn_nodes": 48,\n  "timestamp": "2026-07-01T14:32:00Z"\n}`,
    statusCode: 200,
    latencyMs: 215
  }
];

export function getDocBySlug(slugArray: string[]): DocArticle | undefined {
  const slugStr = slugArray.join('/');
  return DOC_ARTICLES.find(doc => doc.slug === slugStr);
}

export function getAllDocs(): DocArticle[] {
  return DOC_ARTICLES;
}

export function getAllEndpoints(): ApiEndpoint[] {
  return API_ENDPOINTS;
}

export function getEndpointById(id: string): ApiEndpoint | undefined {
  return API_ENDPOINTS.find(ep => ep.id === id);
}

export function searchAll(query: string) {
  if (!query.trim()) return { docs: [], endpoints: [] };
  const q = query.toLowerCase();
  const docs = DOC_ARTICLES.filter(doc => 
    doc.title.toLowerCase().includes(q) || 
    doc.description.toLowerCase().includes(q) ||
    doc.sections.some(s => s.content.toLowerCase().includes(q))
  );
  const endpoints = API_ENDPOINTS.filter(ep => 
    ep.title.toLowerCase().includes(q) || 
    ep.path.toLowerCase().includes(q) ||
    ep.description.toLowerCase().includes(q)
  );
  return { docs, endpoints };
}
