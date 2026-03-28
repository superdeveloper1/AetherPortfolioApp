(function(global) {
  function normalizeSession(payload) {
    return {
      configured: !!(payload && payload.configured),
      authenticated: !!(payload && payload.authenticated),
      email: String(payload && payload.email || ''),
      role: String(payload && payload.role || '')
    };
  }

  async function requestSession(url, options) {
    var response = await fetch(url, Object.assign({
      cache: 'no-store',
      credentials: 'same-origin'
    }, options || {}));
    var payload = null;
    try {
      payload = await response.json();
    } catch (error) {
      payload = null;
    }
    if (!response.ok) {
      var requestError = new Error(payload && payload.error ? payload.error : 'Admin request failed with status ' + response.status);
      requestError.status = response.status;
      requestError.payload = payload;
      throw requestError;
    }
    return normalizeSession(payload);
  }

  global.AetherAdminApi = {
    fetchSession: function() {
      return requestSession('/api/admin/session');
    },
    signIn: function(email, password, options) {
      return requestSession('/api/admin/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: String(email || '').trim(),
          password: String(password || ''),
          persist: !!(options && options.persist)
        })
      });
    },
    signOut: function() {
      return requestSession('/api/admin/session', {
        method: 'DELETE'
      });
    }
  };
})(window);
