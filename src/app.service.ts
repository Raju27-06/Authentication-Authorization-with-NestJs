import { Injectable } from '@nestjs/common';
import { shield } from './swaggerTheme';

const page = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Welcome to Auth Backend</title>
    <link rel="icon" href="${shield}" />
    <style>
      * { box-sizing: border-box; }
      body {
        display: grid;
        place-items: center;
        min-height: 100vh;
        margin: 0;
        padding: 24px;
        font-family: system-ui, sans-serif;
        color: #8b9bb4;
        background:
          radial-gradient(circle at 50% 0, rgba(52, 211, 153, .16), transparent 55%),
          linear-gradient(rgba(52, 211, 153, .04) 1px, transparent 1px) 0 0 / 32px 32px,
          linear-gradient(90deg, rgba(52, 211, 153, .04) 1px, transparent 1px) 0 0 / 32px 32px,
          #070b12;
      }
      main { width: 100%; max-width: 760px; text-align: center; }
      .shield { width: 112px; filter: drop-shadow(0 0 24px rgba(52, 211, 153, .45)); }
      h1 {
        margin: 24px 0 8px;
        color: #fff;
        font: 700 clamp(2rem, 6vw, 3rem) ui-monospace, Menlo, Consolas, monospace;
      }
      .status { color: #34d399; font-family: ui-monospace, Menlo, Consolas, monospace; }
      .status::before {
        content: '';
        display: inline-block;
        width: 8px;
        height: 8px;
        margin-right: 8px;
        border-radius: 50%;
        background: #34d399;
        animation: pulse 2s infinite;
      }
      ul {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 16px;
        margin: 40px 0;
        padding: 0;
        list-style: none;
        text-align: left;
      }
      li {
        padding: 20px;
        border: 1px solid #22304a;
        border-radius: 12px;
        background: #0e1521;
        line-height: 1.5;
      }
      li strong { display: block; margin-bottom: 6px; color: #dbe5f3; }
      a {
        display: inline-block;
        padding: 14px 32px;
        border-radius: 8px;
        background: #34d399;
        color: #04130d;
        font-weight: 700;
        text-decoration: none;
      }
      a:hover, a:focus-visible { box-shadow: 0 0 28px rgba(52, 211, 153, .55); }
      @keyframes pulse { 50% { opacity: .3; } }
      @media (prefers-reduced-motion: reduce) { .status::before { animation: none; } }
    </style>
  </head>
  <body>
    <main>
      <img class="shield" src="${shield}" alt="" />
      <h1>Welcome to Auth</h1>
      <p class="status">API is running</p>
      <ul>
        <li><strong>Authentication</strong>Log in once and send your JWT with each request.</li>
        <li><strong>Roles</strong>Limit routes to the kinds of user that need them.</li>
        <li><strong>Permissions</strong>Grant create, read, update and delete per module.</li>
      </ul>
      <a href="/docs">Open API docs &rarr;</a>
    </main>
  </body>
</html>`;

@Injectable()
export class AppService {
  getHello(): string {
    return page;
  }
}
