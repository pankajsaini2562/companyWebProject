## App.jsx Routes - Manual Addition Required

The App.jsx file needs the following routes added. Due to file editing complexity, please manually add these routes after the existing `admin/audit-logs` route (around line 375-379).

### Location to Insert
Find this section in `frontend/src/App.jsx`:

```javascript
<Route path="admin/audit-logs" element={
    <PrivateRoute allowedRoles={['ADMIN']}>
        <AuditLogsPage />
    </PrivateRoute>
} />
```

### Add These Routes After It

```javascript
<Route path="admin/settings" element={
    <PrivateRoute allowedRoles={['ADMIN']}>
        <SettingsPage />
    </PrivateRoute>
} />

<Route path="admin/system-settings" element={
    <PrivateRoute allowedRoles={['ADMIN']}>
        <SystemSettings />
    </PrivateRoute>
} />

<Route path="admin/appreciation-certificates" element={
    <PrivateRoute allowedRoles={['ADMIN', 'HR']}>
        <AppreciationCertificatePage />
    </PrivateRoute>
} />

<Route path="admin/activity-logs" element={
    <PrivateRoute allowedRoles={['ADMIN']}>
        <ActivityLogsPage />
    </PrivateRoute>
} />

<Route path="admin/suggestions" element={
    <PrivateRoute allowedRoles={['ADMIN']}>
        <SuggestionsPage />
    </PrivateRoute>
} />

<Route path="admin/api-integrations" element={
    <PrivateRoute allowedRoles={['ADMIN']}>
        <APIIntegrationSettings />
    </PrivateRoute>
} />

<Route path="admin/backup-restore" element={
    <PrivateRoute allowedRoles={['ADMIN']}>
        <BackupRestorePage />
    </PrivateRoute>
} />

{/* Default redirect */}
<Route path="/" element={<Navigate to="/dashboard/employee" replace />} />
```

### Then Close the Main Route
Make sure you close the main `</Route>` and add the unauthorized/404 pages:

```javascript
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
```

### Note
The component imports have already been added at the top of the file. You only need to add the routes.
