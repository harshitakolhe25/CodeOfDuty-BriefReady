const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

const buildUrl = (path) => (API_BASE_URL ? `${API_BASE_URL}${path}` : path);

async function parseResponseJson(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export class ApiClientError extends Error {
  constructor(message, { code = 'REQUEST_FAILED', status = 0, retryable = true, details = null } = {}) {
    super(message);
    this.name = 'ApiClientError';
    this.code = code;
    this.status = status;
    this.retryable = retryable;
    this.details = details;
  }
}

export async function checkBackendHealth() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 35000);
  try {
    const res = await fetch(buildUrl('/api/health'), {
      method: 'GET',
      signal: controller.signal,
    });
    const data = await parseResponseJson(res);
    if (!res.ok || !data?.success) {
      throw new ApiClientError('Backend health check returned an unexpected response.', {
        status: res.status,
      });
    }
    return data;
  } catch (err) {
    if (err instanceof ApiClientError) throw err;
    throw new ApiClientError('Cannot reach the BriefReady backend server.', {
      code: 'BACKEND_UNREACHABLE',
      retryable: true,
    });
  } finally {
    clearTimeout(timeout);
  }
}

export async function analyzeClientRequest({ clientRequest, projectHint = '' }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 90000);
  try {
    const res = await fetch(buildUrl('/api/analyze'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        clientRequest,
        projectHint,
      }),
      signal: controller.signal,
    });

    const data = await parseResponseJson(res);
    if (!res.ok || !data?.success) {
      const apiErr = data?.error || {};
      throw new ApiClientError(
        apiErr.message || `Analysis failed with status ${res.status}. Please try again.`,
        {
          code: apiErr.code || 'ANALYSIS_FAILED',
          status: res.status,
          retryable: apiErr.retryable !== false,
          details: apiErr.details || null,
        }
      );
    }

    return data;
  } catch (err) {
    if (err instanceof ApiClientError) throw err;
    if (err?.name === 'AbortError') {
      throw new ApiClientError('The request timed out while waiting for analysis. Please retry.', {
        code: 'CLIENT_TIMEOUT',
        retryable: true,
      });
    }
    throw new ApiClientError(
      'Unable to connect to the BriefReady API. Verify the backend server is running and try again.',
      {
        code: 'NETWORK_ERROR',
        retryable: true,
      }
    );
  } finally {
    clearTimeout(timeout);
  }
}

export async function regenerateBriefSection({ clientRequest, section, currentContext }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);
  try {
    const res = await fetch(buildUrl('/api/analyze'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'regenerate_section',
        clientRequest,
        section,
        currentContext,
      }),
      signal: controller.signal,
    });

    const data = await parseResponseJson(res);
    if (!res.ok || !data?.success) {
      const apiErr = data?.error || {};
      throw new ApiClientError(
        apiErr.message || `Failed to regenerate section "${section}".`,
        {
          code: apiErr.code || 'REGENERATE_FAILED',
          status: res.status,
          retryable: apiErr.retryable !== false,
        }
      );
    }

    return data.data;
  } catch (err) {
    if (err instanceof ApiClientError) throw err;
    throw new ApiClientError('Network error while regenerating section. Please retry.', {
      code: 'NETWORK_ERROR',
      retryable: true,
    });
  } finally {
    clearTimeout(timeout);
  }
}
