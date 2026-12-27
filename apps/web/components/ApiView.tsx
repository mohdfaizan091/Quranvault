"use client";
import { useAuth } from '@clerk/nextjs'; import { useEffect, useState } from 'react'; import { api } from '../lib/api';
export function useApi<T>(path: string) { const { getToken } = useAuth(); const [data, setData] = useState<T | null>(null); const [error, setError] = useState(''); useEffect(() => { getToken().then((token) => { if (!token) return; return api<T>(path, token).then(setData).catch((e: Error) => setError(e.message)); }); }, [getToken, path]); return { data, error, getToken, setData }; }
