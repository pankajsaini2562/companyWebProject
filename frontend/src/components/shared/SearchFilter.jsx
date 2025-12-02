import React from 'react';
import { Search, X } from 'lucide-react';

/**
 * Reusable search and filter component
 * @param {Object} props
 * @param {string} props.value - Search value
 * @param {Function} props.onChange - Change handler
 * @param {string} props.placeholder - Search placeholder
 * @param {React.ReactNode} props.filters - Additional filter components
 */
const SearchFilter = ({ value, onChange, placeholder = 'Search...', filters }) => {
    return (
        <div className="flex items-center space-x-4 mb-6">
            {/* Search Input */}
            <div className="flex-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                    type="text"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className="block w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder={placeholder}
                />
                {value && (
                    <button
                        onClick={() => onChange('')}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    >
                        <X className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                    </button>
                )}
            </div>

            {/* Additional Filters */}
            {filters && (
                <div className="flex items-center space-x-2">
                    {filters}
                </div>
            )}
        </div>
    );
};

export default SearchFilter;
