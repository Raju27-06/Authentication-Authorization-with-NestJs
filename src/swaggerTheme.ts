import type { SwaggerCustomOptions } from '@nestjs/swagger';

const svg = (markup: string) =>
  `data:image/svg+xml,${encodeURIComponent(markup)}`;

export const shield = svg(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <path d="M32 3 8 12v18c0 15 10 26 24 31 14-5 24-16 24-31V12z" fill="#0f2a24" stroke="#34d399" stroke-width="3"/>
    <rect x="21" y="29" width="22" height="17" rx="3" fill="#34d399"/>
    <path d="M25 29v-5a7 7 0 0 1 14 0v5" fill="none" stroke="#34d399" stroke-width="4"/>
    <circle cx="32" cy="36" r="3" fill="#0f2a24"/>
    <path d="M32 37v5" stroke="#0f2a24" stroke-width="3"/>
  </svg>`,
);

const css = `
  :root {
    --bg: #070b12;
    --panel: #0e1521;
    --raised: #141e2e;
    --line: #22304a;
    --text: #dbe5f3;
    --muted: #8b9bb4;
    --accent: #34d399;
    --mono: ui-monospace, 'JetBrains Mono', 'Fira Code', Menlo, Consolas, monospace;
    color-scheme: dark;
  }

  html, body {
    margin: 0;
    background:
      linear-gradient(rgba(52, 211, 153, .04) 1px, transparent 1px) 0 0 / 32px 32px,
      linear-gradient(90deg, rgba(52, 211, 153, .04) 1px, transparent 1px) 0 0 / 32px 32px,
      var(--bg);
    background-color: var(--bg);
  }

  .swagger-ui .topbar { display: none; }
  .swagger-ui .wrapper { max-width: 1100px; }

  .swagger-ui, .swagger-ui .opblock-tag, .swagger-ui table thead tr th,
  .swagger-ui table thead tr td, .swagger-ui .parameter__name,
  .swagger-ui .parameter__type, .swagger-ui .response-col_status,
  .swagger-ui .response-col_links, .swagger-ui .tab li,
  .swagger-ui label, .swagger-ui .opblock-description-wrapper p,
  .swagger-ui .opblock-section-header h4, .swagger-ui .responses-inner h4,
  .swagger-ui .responses-inner h5, .swagger-ui section.models h4,
  .swagger-ui .model, .swagger-ui .model-title,
  .swagger-ui .dialog-ux .modal-ux-header h3,
  .swagger-ui .dialog-ux .modal-ux-content h4,
  .swagger-ui .dialog-ux .modal-ux-content p { color: var(--text); }

  /* Header card */
  .swagger-ui .information-container { padding-top: 32px; }
  .swagger-ui .information-container .info {
    margin: 0;
    padding: 28px 32px 28px 132px;
    border: 1px solid var(--line);
    border-top: 3px solid var(--accent);
    border-radius: 12px;
    background: url("${shield}") 32px 32px / 72px no-repeat,
      linear-gradient(135deg, #10231f, var(--panel) 60%);
    box-shadow: 0 0 40px rgba(52, 211, 153, .08);
  }
  .swagger-ui .info .title { color: #fff; font-family: var(--mono); }
  .swagger-ui .info .title small { background: var(--raised); }
  .swagger-ui .info .title small.version-stamp { background: var(--accent); }
  .swagger-ui .info .title small.version-stamp pre.version { color: #04130d; }
  .swagger-ui .info p, .swagger-ui .info li { color: var(--muted); }
  .swagger-ui .info code, .swagger-ui .markdown code {
    background: var(--raised);
    color: var(--accent);
  }
  .swagger-ui .info a { color: var(--accent); }

  /* Authorize bar */
  .swagger-ui .scheme-container {
    margin: 0;
    padding: 20px 0;
    background: transparent;
    box-shadow: none;
  }
  .swagger-ui .btn { color: var(--text); border-color: var(--line); }
  .swagger-ui .btn.authorize {
    color: var(--accent);
    border-color: var(--accent);
    border-radius: 8px;
    font-family: var(--mono);
  }
  .swagger-ui .btn.authorize svg { fill: var(--accent); }
  .swagger-ui .btn.execute {
    background: var(--accent);
    border-color: var(--accent);
    color: #04130d;
  }

  /* Sections and endpoints */
  .swagger-ui .opblock-tag { border-bottom-color: var(--line); font-family: var(--mono); }
  .swagger-ui .opblock-tag small { color: var(--muted); }
  .swagger-ui .opblock { border-radius: 10px; box-shadow: none; }
  .swagger-ui .opblock .opblock-summary-method {
    border-radius: 6px;
    font-family: var(--mono);
    color: #04121f;
    text-shadow: none;
  }
  .swagger-ui .opblock .opblock-summary-path,
  .swagger-ui .opblock .opblock-summary-path__deprecated { color: var(--text); }
  .swagger-ui .opblock .opblock-summary-description { color: var(--muted); }
  .swagger-ui .opblock-get { background: rgba(56, 189, 248, .08); border-color: rgba(56, 189, 248, .4); }
  .swagger-ui .opblock-get .opblock-summary-method { background: #38bdf8; }
  .swagger-ui .opblock-post { background: rgba(52, 211, 153, .08); border-color: rgba(52, 211, 153, .4); }
  .swagger-ui .opblock-post .opblock-summary-method { background: var(--accent); }
  .swagger-ui .opblock-put, .swagger-ui .opblock-patch { background: rgba(251, 191, 36, .08); border-color: rgba(251, 191, 36, .4); }
  .swagger-ui .opblock-delete { background: rgba(248, 113, 113, .08); border-color: rgba(248, 113, 113, .4); }
  .swagger-ui .opblock .opblock-section-header { background: var(--raised); box-shadow: none; }
  .swagger-ui .authorization__btn svg, .swagger-ui .opblock-control-arrow svg,
  .swagger-ui .expand-operation svg, .swagger-ui .models-control svg { fill: var(--muted); }

  .swagger-ui .opblock .opblock-section-header h4,
  .swagger-ui .opblock .tab-header .tab-item h4,
  .swagger-ui .opblock .opblock-title_normal,
  .swagger-ui .opblock .opblock-title_normal h4,
  .swagger-ui .responses-wrapper .opblock-section-header h4 { color: var(--text); }
  .swagger-ui .opblock .tab-header .tab-item.active h4 span::after { background: var(--accent); }
  .swagger-ui .model-toggle::after { filter: invert(.7); }

  /* Forms, models and dialog */
  .swagger-ui input[type=text], .swagger-ui input[type=password],
  .swagger-ui textarea, .swagger-ui select {
    background: var(--bg);
    border: 1px solid var(--line);
    color: var(--text);
  }
  .swagger-ui input:focus, .swagger-ui textarea:focus, .swagger-ui select:focus {
    border-color: var(--accent);
    outline: none;
  }
  .swagger-ui section.models { border-color: var(--line); border-radius: 10px; }
  .swagger-ui section.models.is-open h4 { border-bottom-color: var(--line); }
  .swagger-ui section.models .model-container,
  .swagger-ui .model-box { background: var(--panel); }
  .swagger-ui .dialog-ux .modal-ux { background: var(--panel); border-color: var(--line); }
  .swagger-ui .dialog-ux .modal-ux-header { border-bottom-color: var(--line); }
`;

export const swaggerTheme: SwaggerCustomOptions = {
  customSiteTitle: 'Auth API | Secure Docs',
  customfavIcon: shield,
  customCss: css,
  swaggerOptions: {
    displayRequestDuration: true,
    defaultModelsExpandDepth: 0,
  },
};
