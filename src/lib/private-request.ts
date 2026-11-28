// Browser-side request for operations that contain
// credentials or a transaction PIN.

export async function privateRequest<T>(
    url: string,
    body: unknown
): Promise<T> {
    const res = await fetch(`/api${url}`, {
        method: "POST",
        credentials: "same-origin",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(body),
        cache: "no-store"
    });

    const data = await res.json();

    if (!res.ok) {
        throw new Error(
            data?.message ?? "Request failed"
        );
    }

    return data as T;
}