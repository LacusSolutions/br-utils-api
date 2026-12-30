'use strict';

const API_VERSIONS = ['v1', 'v2'];

window.onload = function () {
  const params = new URLSearchParams(window.location.search);
  const requestedVersion = params.get('version');
  const version = API_VERSIONS.includes(requestedVersion)
    ? requestedVersion
    : API_VERSIONS[API_VERSIONS.length - 1];
  const specUrl = `./${version}.openapi.yaml`;

  document.querySelectorAll('.version-link').forEach(function (link) {
    const isActive = link.dataset.version === version;

    link.classList.toggle('is-active', isActive);

    if (isActive) {
      link.setAttribute('aria-current', 'page');
    }
  });

  fetch(specUrl)
    .then(function (response) {
      return response.text();
    })
    .then(function (spec) {
      const match = spec.match(/^info:[\s\S]+?^\s{2}version:\s*['"]?([^'"\s]+)/m);
      const badge = document.getElementById('api-version');

      if (badge) {
        badge.textContent = match ? match[1] : version;
      }
    })
    .catch(function () {
      const badge = document.getElementById('api-version');

      if (badge) {
        badge.textContent = version;
      }
    });

  window.ui = SwaggerUIBundle({
    url: specUrl,
    dom_id: '#swagger-ui',
    queryConfigEnabled: true,
    tryItOutEnabled: true,
    deepLinking: true,
    presets: [SwaggerUIBundle.presets.apis, SwaggerUIStandalonePreset],
    plugins: [SwaggerUIBundle.plugins.DownloadUrl],
    layout: 'StandaloneLayout',
    requestInterceptor(request) {
      // Add authentication information
      if (!request.headers.Authorization) {
        console.warn('⚠️ Remember to include the Authorization: Bearer <token> header');
      }

      return request;
    },
    onComplete() {
      const authButton = document.querySelector('.auth-btn-wrapper .btn.authorize');

      if (authButton) {
        authButton.addEventListener('click', function () {
          setTimeout(() => {
            const authModal = document.querySelector('.auth-container');

            if (authModal) {
              const info = document.createElement('div');
              info.className = 'auth-info';
              info.innerHTML = `
                                  <strong>💡 Tip:</strong> Use the token configured in the <code>API_TOKEN</code> environment variable.
                                  Example: <code>your-token-here</code>
                              `;
              authModal.appendChild(info);
            }
          }, 100);
        });
      }
    },
  });
};
