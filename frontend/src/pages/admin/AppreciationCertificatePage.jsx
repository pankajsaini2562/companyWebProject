import { useState, useEffect, useRef } from 'react';
import { FiDownload, FiPrinter, FiRefreshCw } from 'react-icons/fi';
import { hrAPI } from '../../services/apiService';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function AppreciationCertificatePage() {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const certificateRef = useRef(null);

    const [formData, setFormData] = useState({
        employeeId: '',
        certificateType: 'PERFORMANCE',
        customText: '',
        awardDate: new Date().toISOString().split('T')[0]
    });

    const [selectedEmployee, setSelectedEmployee] = useState(null);

    useEffect(() => {
        fetchEmployees();
    }, []);

    const fetchEmployees = async () => {
        try {
            const response = await hrAPI.getEmployees();
            setEmployees(response.data.employees || []);
        } catch (error) {
            console.error('Failed to fetch employees:', error);
            toast.error('Failed to load employees');
        } finally {
            setLoading(false);
        }
    };

    const handleEmployeeChange = (e) => {
        const employeeId = e.target.value;
        setFormData({ ...formData, employeeId });

        const employee = employees.find(emp => emp.id === employeeId);
        setSelectedEmployee(employee);
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const getCertificateTitle = () => {
        const titles = {
            PERFORMANCE: 'Certificate of Excellence',
            SERVICE: 'Certificate of Service',
            ACHIEVEMENT: 'Certificate of Achievement',
            APPRECIATION: 'Certificate of Appreciation',
            DEDICATION: 'Certificate of Dedication'
        };
        return titles[formData.certificateType] || 'Certificate of Recognition';
    };

    const getCertificateText = () => {
        if (formData.customText) return formData.customText;

        const texts = {
            PERFORMANCE: `for outstanding performance and exceptional dedication to excellence in their role`,
            SERVICE: `in recognition of dedicated service and valuable contributions to the organization`,
            ACHIEVEMENT: `for remarkable achievement and significant contributions to the team's success`,
            APPRECIATION: `in appreciation of hard work, commitment, and positive attitude`,
            DEDICATION: `for unwavering dedication and commitment to organizational goals`
        };
        return texts[formData.certificateType] || 'for exceptional contributions';
    };

    const downloadPDF = async () => {
        if (!selectedEmployee) {
            toast.error('Please select an employee');
            return;
        }

        setGenerating(true);
        try {
            const certificate = certificateRef.current;

            // Capture the certificate as canvas
            const canvas = await html2canvas(certificate, {
                scale: 2,
                backgroundColor: '#ffffff',
                logging: false
            });

            // Convert to PDF
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'landscape',
                unit: 'mm',
                format: 'a4'
            });

            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();

            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`Certificate_${selectedEmployee.user.firstName}_${selectedEmployee.user.lastName}.pdf`);

            toast.success('Certificate downloaded successfully!');
        } catch (error) {
            console.error('Failed to generate PDF:', error);
            toast.error('Failed to generate certificate');
        } finally {
            setGenerating(false);
        }
    };

    const printCertificate = () => {
        if (!selectedEmployee) {
            toast.error('Please select an employee');
            return;
        }

        window.print();
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Appreciation Certificate Generator</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Configuration Panel */}
                <div className="lg:col-span-1">
                    <div className="card sticky top-8">
                        <h2 className="text-xl font-semibold mb-4">Certificate Details</h2>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Select Employee <span className="text-red-500">*</span>
                                </label>
                                <select
                                    value={formData.employeeId}
                                    onChange={handleEmployeeChange}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                >
                                    <option value="">Choose an employee</option>
                                    {employees.map((emp) => (
                                        <option key={emp.id} value={emp.id}>
                                            {emp.user.firstName} {emp.user.lastName} - {emp.designation}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Certificate Type <span className="text-red-500">*</span>
                                </label>
                                <select
                                    name="certificateType"
                                    value={formData.certificateType}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                >
                                    <option value="PERFORMANCE">Performance Excellence</option>
                                    <option value="SERVICE">Service Recognition</option>
                                    <option value="ACHIEVEMENT">Achievement Award</option>
                                    <option value="APPRECIATION">Appreciation</option>
                                    <option value="DEDICATION">Dedication Award</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Award Date
                                </label>
                                <input
                                    type="date"
                                    name="awardDate"
                                    value={formData.awardDate}
                                    onChange={handleChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Custom Text (Optional)
                                </label>
                                <textarea
                                    name="customText"
                                    value={formData.customText}
                                    onChange={handleChange}
                                    rows="3"
                                    placeholder="Leave empty for default text..."
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                />
                            </div>

                            <div className="pt-4 space-y-2">
                                <button
                                    onClick={downloadPDF}
                                    disabled={!selectedEmployee || generating}
                                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {generating ? (
                                        <>
                                            <FiRefreshCw className="w-5 h-5 animate-spin" />
                                            Generating...
                                        </>
                                    ) : (
                                        <>
                                            <FiDownload className="w-5 h-5" />
                                            Download PDF
                                        </>
                                    )}
                                </button>

                                <button
                                    onClick={printCertificate}
                                    disabled={!selectedEmployee}
                                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <FiPrinter className="w-5 h-5" />
                                    Print Certificate
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Certificate Preview */}
                <div className="lg:col-span-2">
                    <div className="card">
                        <h2 className="text-xl font-semibold mb-4">Live Preview</h2>

                        <div className="certificate-container print:p-0">
                            <CertificateTemplate
                                ref={certificateRef}
                                employee={selectedEmployee}
                                title={getCertificateTitle()}
                                text={getCertificateText()}
                                date={formData.awardDate}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    .certificate-container, .certificate-container * {
                        visibility: visible;
                    }
                    .certificate-container {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                    }
                }
            `}</style>
        </div>
    );
}

// Certificate Template Component
const CertificateTemplate = ({ employee, title, text, date }, ref) => {
    return (
        <div
            ref={ref}
            className="relative bg-white p-12 border-8 border-double border-amber-600 rounded-lg shadow-xl"
            style={{
                width: '100%',
                minHeight: '500px',
                backgroundImage: 'linear-gradient(to bottom, #fefce8, #ffffff)',
            }}
        >
            {/* Decorative corners */}
            <div className="absolute top-4 left-4 w-16 h-16 border-t-4 border-l-4 border-amber-600"></div>
            <div className="absolute top-4 right-4 w-16 h-16 border-t-4 border-r-4 border-amber-600"></div>
            <div className="absolute bottom-4 left-4 w-16 h-16 border-b-4 border-l-4 border-amber-600"></div>
            <div className="absolute bottom-4 right-4 w-16 h-16 border-b-4 border-r-4 border-amber-600"></div>

            {/* Content */}
            <div className="text-center space-y-6">
                {/* Header */}
                <div className="mb-8">
                    <div className="text-amber-600 text-sm font-semibold tracking-widest mb-2">
                        COMPANY NAME
                    </div>
                    <div className="text-gray-500 text-xs">
                        Recognizing Excellence and Dedication
                    </div>
                </div>

                {/* Title */}
                <h1 className="text-4xl font-serif font-bold text-amber-700 mb-6">
                    {title}
                </h1>

                {/* Divider */}
                <div className="flex items-center justify-center gap-4 mb-6">
                    <div className="w-24 h-px bg-amber-600"></div>
                    <div className="w-3 h-3 bg-amber-600 rotate-45"></div>
                    <div className="w-24 h-px bg-amber-600"></div>
                </div>

                {/* Presented To */}
                <div className="mb-4">
                    <p className="text-gray-600 text-lg mb-2">This certificate is proudly presented to</p>
                    <h2 className="text-3xl font-serif font-bold text-gray-900">
                        {employee ? `${employee.user.firstName} ${employee.user.lastName}` : 'Employee Name'}
                    </h2>
                    {employee && (
                        <p className="text-gray-500 mt-2">
                            {employee.designation} | {employee.employeeCode}
                        </p>
                    )}
                </div>

                {/* Recognition Text */}
                <div className="my-8 px-12">
                    <p className="text-gray-700 text-lg leading-relaxed">
                        {text}
                    </p>
                </div>

                {/* Date */}
                <div className="mt-8">
                    <p className="text-gray-600">
                        Awarded on <span className="font-semibold">{new Date(date).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                        })}</span>
                    </p>
                </div>

                {/* Signatures */}
                <div className="grid grid-cols-2 gap-8 mt-12 pt-8">
                    <div>
                        <div className="w-48 h-px bg-gray-400 mx-auto mb-2"></div>
                        <p className="text-sm text-gray-600 font-semibold">CEO Signature</p>
                        <p className="text-xs text-gray-500">Chief Executive Officer</p>
                    </div>
                    <div>
                        <div className="w-48 h-px bg-gray-400 mx-auto mb-2"></div>
                        <p className="text-sm text-gray-600 font-semibold">HR Manager Signature</p>
                        <p className="text-xs text-gray-500">Human Resources</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

const ForwardedCertificateTemplate = ({ employee, title, text, date }, ref) => (
    <CertificateTemplate
        ref={ref}
        employee={employee}
        title={title}
        text={text}
        date={date}
    />
);
