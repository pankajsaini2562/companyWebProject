import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';

/**
 * Custom hook for data fetching with loading and error states
 * @param {Function} fetchFunction - Async function to fetch data
 * @param {Array} dependencies - Dependencies array for useEffect
 * @param {Object} options - Options object
 * @param {boolean} options.immediate - Whether to fetch immediately (default: true)
 * @param {Function} options.onSuccess - Success callback
 * @param {Function} options.onError - Error callback
 * @returns {Object} { data, loading, error, refetch }
 */
const usePageData = (fetchFunction, dependencies = [], options = {}) => {
    const { immediate = true, onSuccess, onError } = options;
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const result = await fetchFunction();
            setData(result);
            
            if (onSuccess) {
                onSuccess(result);
            }
        } catch (err) {
            const errorMessage = err.response?.data?.message || err.message || 'An error occurred';
            setError(errorMessage);
            toast.error(errorMessage);
            
            if (onError) {
                onError(err);
            }
        } finally {
            setLoading(false);
        }
    }, [fetchFunction, onSuccess, onError]);

    useEffect(() => {
        if (immediate) {
            fetchData();
        }
    }, [...dependencies, immediate]);

    return {
        data,
        loading,
        error,
        refetch: fetchData,
    };
};

export default usePageData;
