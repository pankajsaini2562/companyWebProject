import React from 'react';

/**
 * Reusable card component for consistent data display
 * @param {Object} props
 * @param {React.ReactNode} props.children - Card content
 * @param {string} props.className - Additional CSS classes
 * @param {string} props.title - Optional card title
 * @param {React.ReactNode} props.actions - Optional action buttons in header
 * @param {boolean} props.padding - Whether to add padding (default: true)
 */
const Card = ({ children, className = '', title, actions, padding = true }) => {
    return (
        <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}>
            {/* Card Header */}
            {(title || actions) && (
                <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                    {title && (
                        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                    )}
                    {actions && (
                        <div className="flex items-center space-x-2">
                            {actions}
                        </div>
                    )}
                </div>
            )}

            {/* Card Content */}
            <div className={padding ? 'p-6' : ''}>
                {children}
            </div>
        </div>
    );
};

export default Card;
