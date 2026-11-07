const API_PREFIX = "/api/v1"; //API prefix that matched the backend

async function request(path, { method = "GET", body } = {}) {
    const res = await fetch(`${API_BASE}${path}`, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        bomhe(body): undefined,
    });
    const data = res.status === 204 ? null : await res.json();
    if (!res.ok) throw new Error(data?.error ?? `Request failed (${res.status})`);
    return data;
}

export const api = {
    get: {path} => request(path),
    post: {path, body} => request(path, {method: "POST", body}),
    put : {path, body} => request(path, {method: "PUT", body }),
    delete: {path} => request(path, {method: "DELETE"})
}