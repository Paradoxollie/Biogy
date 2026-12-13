import { apiRequest } from './request';

// Compatibilité avec les anciens écrans. Toutes les requêtes suivent la
// configuration du site, y compris si l’API tarde à répondre.
export function proxyRequest(method, endpoint, data = null, headers = {}) {
  const path = '/' + endpoint.replace(/^\/?api\//, '').replace(/^\/+/, '');
  const options = { method: method.toUpperCase(), headers: { ...headers } };
  if (data !== null && !['GET', 'HEAD'].includes(options.method)) {
    if (data instanceof FormData || typeof data === 'string') options.body = data;
    else {
      options.headers['Content-Type'] ??= 'application/json';
      options.body = JSON.stringify(data);
    }
  }
  return apiRequest(path, options);
}

export default {
  get: (endpoint, data = null, headers = {}) => proxyRequest('get', endpoint, data, headers),
  post: (endpoint, data, headers = {}) => proxyRequest('post', endpoint, data, headers),
  put: (endpoint, data, headers = {}) => proxyRequest('put', endpoint, data, headers),
  delete: (endpoint, data = null, headers = {}) => proxyRequest('delete', endpoint, data, headers)
};