/** Bootstrap con diagnóstico: si algo falla, mostramos el error en pantalla */
const rootElement = document.getElementById('root');
if (!rootElement) {
  document.body.innerHTML = '<div style="padding:20px;font-family:sans-serif;color:red;">Error: No se encontró #root</div>';
  throw new Error('No root element');
}

function showError(title: string, err: unknown) {
  const msg = err instanceof Error ? err.message : String(err);
  const stack = err instanceof Error ? err.stack : '';
  rootElement.innerHTML = `
    <div style="padding:24px;font-family:Inter,sans-serif;max-width:600px;margin:20px auto;background:#fef2f2;border:1px solid #fecaca;border-radius:8px;">
      <h1 style="color:#b91c1c;margin:0 0 12px;">${title}</h1>
      <pre style="background:#fff;padding:12px;overflow:auto;font-size:12px;color:#374151;">${msg}</pre>
      ${stack ? `<details><summary>Stack</summary><pre style="font-size:11px;margin-top:8px;">${stack}</pre></details>` : ''}
    </div>
  `;
}

(async function bootstrap() {
  try {
    const React = await import('react');
    const ReactDOM = await import('react-dom/client');
    const App = (await import('./app/App')).default;
    const { ErrorBoundary } = await import('./components/ErrorBoundary');

    const root = ReactDOM.createRoot(rootElement);
    // StrictMode deshabilitado: Leaflet/MapContainer no soporta double-mount y lanza "Map container is already initialized"
    root.render(
      React.createElement(ErrorBoundary, null,
        React.createElement(App)
      )
    );
  } catch (err) {
    showError('Error al cargar la aplicación', err);
    console.error(err);
  }
})();
