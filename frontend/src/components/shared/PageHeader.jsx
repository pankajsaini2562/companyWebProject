import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

/**
 * Reusable page header component with breadcrumbs, title, and action buttons
 * @param {Object} props
 * @param {string} props.title - Page title
 * @param {string} props.description - Optional page description
 * @param {Array} props.breadcrumbs - Array of breadcrumb objects [{label, path}]
 * @param {React.ReactNode} props.actions - Action buttons (e.g., Add New, Export)
 */
const PageHeader = ({ title, description, breadcrumbs = [], actions }) => {
    return (
        <div className="mb-6">
            {/* Breadcrumbs */}
            {breadcrumbs.length > 0 && (
                <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-3">
                    <Link to="/" className="hover:text-blue-600 transition-colors">
                        <Home className="w-4 h-4" />
                    </Link>
                    {breadcrumbs.map((crumb, index) => (
                        <React.Fragment key={index}>
                            <ChevronRight className="w-4 h-4" />
                            {crumb.path ? (
                                <Link
                                    to={crumb.path}
                                    className="hover:text-blue-600 transition-colors"
                                >
                                    {crumb.label}
                                </Link>
                            ) : (
                                <span className="text-gray-900 font-medium">{crumb.label}</span>
                            )}
                        </React.Fragment>
                    ))}
                </nav>
            )}

            {/* Header Content */}
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
                    {description && (
                        <p className="mt-2 text-gray-600">{description}</p>
                    )}
                </div>

                {/* Action Buttons */}
                {actions && (
                    <div className="flex items-center space-x-3">
                        {actions}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PageHeader;
