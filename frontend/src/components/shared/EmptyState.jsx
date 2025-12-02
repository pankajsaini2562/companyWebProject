import React from 'react';

/**
 * Empty state component for pages with no data
 * @param {Object} props
 * @param {React.ReactNode} props.icon - Icon component
 * @param {string} props.title - Empty state title
 * @param {string} props.description - Empty state description
 * @param {React.ReactNode} props.action - Optional action button
 */
const EmptyState = ({ icon: Icon, title, description, action }) => {
    return (
        <div className="flex flex-col items-center justify-center py-12 px-4">
            {/* Icon */}
            {Icon && (
                <div className="w-16 h-16 mb-4 text-gray-400">
                    <Icon className="w-full h-full" strokeWidth={1.5} />
                </div>
            )}

            {/* Title */}
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {title}
            </h3>

            {/* Description */}
            <p className="text-gray-600 text-center max-w-md mb-6">
                {description}
            </p>

            {/* Action Button */}
            {action && (
                <div>
                    {action}
                </div>
            )}
        </div>
    );
};

export default EmptyState;
