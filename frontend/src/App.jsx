import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { PrivateRoute } from './components/guards/PrivateRoute';
import MainLayout from './components/layout/MainLayout';

// Auth pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import ChangePassword from './pages/auth/ChangePassword';

// Dashboard pages
import AdminDashboard from './pages/dashboard/AdminDashboard';
import HRDashboard from './pages/dashboard/HRDashboard';
import EmployeeDashboard from './pages/dashboard/EmployeeDashboard';
import AccountsDashboard from './pages/dashboard/AccountsDashboard';
import SalesDashboard from './pages/dashboard/SalesDashboard';
import MarketingDashboard from './pages/dashboard/MarketingDashboard';
import NotificationsCenter from './pages/dashboard/NotificationsCenter';
import AlertsPage from './pages/dashboard/AlertsPage';

// CRM pages
import LeadsPage from './pages/crm/LeadsPage';
import TasksPage from './pages/crm/TasksPage';
import FollowupsPage from './pages/crm/FollowupsPage';
import LeadDetails from './pages/crm/LeadDetails';
import ApplicationForm from './pages/crm/ApplicationForm';
import DocumentsManager from './pages/crm/DocumentsManager';
import NotesManager from './pages/crm/NotesManager';
import ClientsPage from './pages/crm/ClientsPage';
import PipelinePage from './pages/crm/PipelinePage';

// HR pages
import EmployeesPage from './pages/hr/EmployeesPage';
import LeavesPage from './pages/hr/LeavesPage';
import PerformanceTracker from './pages/hr/PerformanceTracker';
import PayrollCalculator from './pages/hr/PayrollCalculator';
import EmployeeProfile from './pages/hr/EmployeeProfile';
import AttendanceDashboard from './pages/hr/AttendanceDashboard';
import LeaveApplication from './pages/hr/LeaveApplication';
import AssessmentsPage from './pages/hr/AssessmentsPage';
import RecruitmentPage from './pages/hr/RecruitmentPage';
import TrainingPage from './pages/hr/TrainingPage';

// Accounting pages
import InvoicesPage from './pages/accounting/InvoicesPage';
import ExpensesPage from './pages/accounting/ExpensesPage';
import CommissionCalculator from './pages/accounting/CommissionCalculator';
import GSTReportsPage from './pages/accounting/GSTReportsPage';
import QuotationsPage from './pages/accounting/QuotationsPage';

// WFH pages
import RemoteAttendance from './pages/wfh/RemoteAttendance';

// Communications
import InternalChat from './pages/communications/InternalChat';

// Reports
import ReportsDashboard from './pages/reports/ReportsDashboard';
import SalesAnalytics from './pages/reports/SalesAnalytics';

// Admin pages
import SettingsPage from './pages/admin/SettingsPage';
import UsersPage from './pages/admin/UsersPage';
import AuditLogsPage from './pages/admin/AuditLogsPage';
import RoleManager from './pages/admin/RoleManager';
import SystemSettings from './pages/admin/SystemSettings';
import AppreciationCertificatePage from './pages/admin/AppreciationCertificatePage';
import ActivityLogsPage from './pages/admin/ActivityLogsPage';
import SuggestionsPage from './pages/admin/SuggestionsPage';
import APIIntegrationSettings from './pages/admin/APIIntegrationSettings';
import BackupRestorePage from './pages/admin/BackupRestorePage';

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Toaster
                    position="top-right"
                    toastOptions={{
                        duration: 3000,
                        style: {
                            background: '#363636',
                            color: '#fff',
                        },
                        success: {
                            duration: 3000,
                            iconTheme: {
                                primary: '#10b981',
                                secondary: '#fff',
                            },
                        },
                        error: {
                            duration: 4000,
                            iconTheme: {
                                primary: '#ef4444',
                                secondary: '#fff',
                            },
                        },
                    }}
                />
                <Routes>
                    {/* Public routes */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/reset-password/:token" element={<ResetPassword />} />

                    {/* Protected routes with layout */}
                    <Route element={<MainLayout />}>
                        {/* Dashboard routes */}
                        <Route path="/dashboard/admin" element={
                            <PrivateRoute allowedRoles={['ADMIN']}>
                                <AdminDashboard />
                            </PrivateRoute>
                        } />

                        <Route path="/dashboard/hr" element={
                            <PrivateRoute allowedRoles={['ADMIN', 'HR']}>
                                <HRDashboard />
                            </PrivateRoute>
                        } />

                        <Route path="/dashboard/employee" element={
                            <PrivateRoute>
                                <EmployeeDashboard />
                            </PrivateRoute>
                        } />

                        <Route path="/dashboard/accounts" element={
                            <PrivateRoute allowedRoles={['ADMIN', 'ACCOUNTS']}>
                                <AccountsDashboard />
                            </PrivateRoute>
                        } />

                        <Route path="/dashboard/sales" element={
                            <PrivateRoute allowedRoles={['ADMIN', 'SALES']}>
                                <SalesDashboard />
                            </PrivateRoute>
                        } />

                        <Route path="/dashboard/marketing" element={
                            <PrivateRoute allowedRoles={['ADMIN', 'MARKETING']}>
                                <MarketingDashboard />
                            </PrivateRoute>
                        } />

                        <Route path="/dashboard/notifications" element={
                            <PrivateRoute>
                                <NotificationsCenter />
                            </PrivateRoute>
                        } />

                        <Route path="/dashboard/alerts" element={
                            <PrivateRoute>
                                <AlertsPage />
                            </PrivateRoute>
                        } />

                        {/* CRM routes */}
                        <Route path="/crm/leads" element={
                            <PrivateRoute>
                                <LeadsPage />
                            </PrivateRoute>
                        } />

                        <Route path="/crm/tasks" element={
                            <PrivateRoute>
                                <TasksPage />
                            </PrivateRoute>
                        } />

                        <Route path="/crm/followups" element={
                            <PrivateRoute>
                                <FollowupsPage />
                            </PrivateRoute>
                        } />

                        <Route path="/crm/leads/:id" element={
                            <PrivateRoute>
                                <LeadDetails />
                            </PrivateRoute>
                        } />

                        <Route path="/crm/application" element={
                            <PrivateRoute>
                                <ApplicationForm />
                            </PrivateRoute>
                        } />

                        <Route path="/crm/documents" element={
                            <PrivateRoute>
                                <DocumentsManager />
                            </PrivateRoute>
                        } />

                        <Route path="/crm/notes" element={
                            <PrivateRoute>
                                <NotesManager />
                            </PrivateRoute>
                        } />

                        <Route path="/crm/clients" element={
                            <PrivateRoute>
                                <ClientsPage />
                            </PrivateRoute>
                        } />

                        <Route path="/crm/pipeline" element={
                            <PrivateRoute>
                                <PipelinePage />
                            </PrivateRoute>
                        } />

                        {/* HR routes */}
                        <Route path="/hr/employees" element={
                            <PrivateRoute allowedRoles={['ADMIN', 'HR']}>
                                <EmployeesPage />
                            </PrivateRoute>
                        } />

                        <Route path="/hr/leaves" element={
                            <PrivateRoute>
                                <LeavesPage />
                            </PrivateRoute>
                        } />

                        <Route path="/hr/performance" element={
                            <PrivateRoute allowedRoles={['ADMIN', 'HR']}>
                                <PerformanceTracker />
                            </PrivateRoute>
                        } />

                        <Route path="/hr/payroll" element={
                            <PrivateRoute allowedRoles={['ADMIN', 'HR']}>
                                <PayrollCalculator />
                            </PrivateRoute>
                        } />

                        <Route path="/hr/employees/:id" element={
                            <PrivateRoute allowedRoles={['ADMIN', 'HR']}>
                                <EmployeeProfile />
                            </PrivateRoute>
                        } />

                        <Route path="/hr/attendance" element={
                            <PrivateRoute allowedRoles={['ADMIN', 'HR']}>
                                <AttendanceDashboard />
                            </PrivateRoute>
                        } />

                        <Route path="/hr/leave-application" element={
                            <PrivateRoute>
                                <LeaveApplication />
                            </PrivateRoute>
                        } />

                        <Route path="/hr/assessments" element={
                            <PrivateRoute allowedRoles={['ADMIN', 'HR']}>
                                <AssessmentsPage />
                            </PrivateRoute>
                        } />

                        <Route path="/hr/recruitment" element={
                            <PrivateRoute allowedRoles={['ADMIN', 'HR']}>
                                <RecruitmentPage />
                            </PrivateRoute>
                        } />

                        <Route path="/hr/training" element={
                            <PrivateRoute allowedRoles={['ADMIN', 'HR']}>
                                <TrainingPage />
                            </PrivateRoute>
                        } />

                        {/* Accounting routes */}
                        <Route path="/accounting/invoices" element={
                            <PrivateRoute allowedRoles={['ADMIN', 'ACCOUNTS']}>
                                <InvoicesPage />
                            </PrivateRoute>
                        } />

                        <Route path="/accounting/expenses" element={
                            <PrivateRoute>
                                <ExpensesPage />
                            </PrivateRoute>
                        } />

                        <Route path="/accounting/commission" element={
                            <PrivateRoute allowedRoles={['ADMIN', 'ACCOUNTS']}>
                                <CommissionCalculator />
                            </PrivateRoute>
                        } />

                        <Route path="/accounting/gst-reports" element={
                            <PrivateRoute allowedRoles={['ADMIN', 'ACCOUNTS']}>
                                <GSTReportsPage />
                            </PrivateRoute>
                        } />

                        <Route path="/accounting/quotations" element={
                            <PrivateRoute allowedRoles={['ADMIN', 'ACCOUNTS']}>
                                <QuotationsPage />
                            </PrivateRoute>
                        } />

                        {/* WFH routes */}
                        <Route path="/wfh/attendance" element={
                            <PrivateRoute>
                                <RemoteAttendance />
                            </PrivateRoute>
                        } />

                        {/* Communication routes */}
                        <Route path="/communications/chat" element={
                            <PrivateRoute>
                                <InternalChat />
                            </PrivateRoute>
                        } />

                        {/* Reports routes */}
                        <Route path="/reports/dashboard" element={
                            <PrivateRoute>
                                <ReportsDashboard />
                            </PrivateRoute>
                        } />

                        <Route path="/reports/sales" element={
                            <PrivateRoute>
                                <SalesAnalytics />
                            </PrivateRoute>
                        } />

                        {/* Settings routes */}
                        <Route path="/settings/change-password" element={
                            <PrivateRoute>
                                <ChangePassword />
                            </PrivateRoute>
                        } />

                        {/* Admin routes */}
                        <Route path="/admin/users" element={
                            <PrivateRoute allowedRoles={['ADMIN']}>
                                <UsersPage />
                            </PrivateRoute>
                        } />

                        <Route path="/admin/roles" element={
                            <PrivateRoute allowedRoles={['ADMIN']}>
                                <RoleManager />
                            </PrivateRoute>
                        } />

                        <Route path="/admin/audit-logs" element={
                            <PrivateRoute allowedRoles={['ADMIN']}>
                                <AuditLogsPage />
                            </PrivateRoute>
                        } />

                        <Route path="/admin/settings" element={
                            <PrivateRoute allowedRoles={['ADMIN']}>
                                <SettingsPage />
                            </PrivateRoute>
                        } />

                        <Route path="/admin/system-settings" element={
                            <PrivateRoute allowedRoles={['ADMIN']}>
                                <SystemSettings />
                            </PrivateRoute>
                        } />

                        {/* New Admin Routes */}
                        <Route path="/admin/appreciation-certificates" element={
                            <PrivateRoute allowedRoles={['ADMIN', 'HR']}>
                                <AppreciationCertificatePage />
                            </PrivateRoute>
                        } />

                        <Route path="/admin/activity-logs" element={
                            <PrivateRoute allowedRoles={['ADMIN']}>
                                <ActivityLogsPage />
                            </PrivateRoute>
                        } />

                        <Route path="/admin/suggestions" element={
                            <PrivateRoute allowedRoles={['ADMIN']}>
                                <SuggestionsPage />
                            </PrivateRoute>
                        } />

                        <Route path="/admin/api-integrations" element={
                            <PrivateRoute allowedRoles={['ADMIN']}>
                                <APIIntegrationSettings />
                            </PrivateRoute>
                        } />

                        <Route path="/admin/backup-restore" element={
                            <PrivateRoute allowedRoles={['ADMIN']}>
                                <BackupRestorePage />
                            </PrivateRoute>
                        } />

                        {/* Default redirect */}
                        <Route path="/" element={<Navigate to="/dashboard/employee" replace />} />
                    </Route>

                    {/* Unauthorized page */}
                    <Route path="/unauthorized" element={
                        <div className="min-h-screen flex items-center justify-center">
                            <div className="text-center">
                                <h1 className="text-4xl font-bold text-gray-900 mb-4">403</h1>
                                <p className="text-gray-600">You don't have permission to access this page.</p>
                            </div>
                        </div>
                    } />

                    {/* 404 page */}
                    <Route path="*" element={
                        <div className="min-h-screen flex items-center justify-center">
                            <div className="text-center">
                                <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
                                <p className="text-gray-600">Page not found.</p>
                            </div>
                        </div>
                    } />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
