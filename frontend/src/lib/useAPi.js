import { useEffect, useState } from "react";
import { api } from "./api.js";

// const { data, loading, error, reload } = useApi("/transactions?month=2026-09");
export function useApi(path) {
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [version, setVersion] = useState(0);

    useEffect(() => {
        let ignore = false; // drops a slow old response if the path changed meanwhile
        setLoading(true);
        api.get(path)
            .then((d) => { if (!ignore) { setData(d); setError(null); } })
            .catch((e) => { if (!ignore) setError(e.message); })
            .finally(() => { if (!ignore) setLoading(false); });
        return () => { ignore = true; };
    }, [path, version]);

    return { data, error, loading, reload: () => setVersion((v) => v + 1) };
}