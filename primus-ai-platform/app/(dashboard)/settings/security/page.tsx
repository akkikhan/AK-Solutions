'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Shield,
    Lock,
    FileText,
    CheckCircle,
    Users,
    Globe,
    RefreshCw,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';

const auditLogs = [
    { id: 1, action: 'User Login', user: 'admin@primus.ai', ip: '192.168.1.1', time: '2 mins ago', status: 'Success' },
    { id: 2, action: 'API Key Created', user: 'dev@primus.ai', ip: '192.168.1.4', time: '15 mins ago', status: 'Success' },
    { id: 3, action: 'Model Deployed', user: 'ml-ops@primus.ai', ip: '10.0.0.5', time: '1 hour ago', status: 'Success' },
    { id: 4, action: 'Failed Login', user: 'unknown', ip: '45.33.22.11', time: '2 hours ago', status: 'Failed' },
];

export default function SecurityPage() {
    const [ssoEnabled, setSsoEnabled] = useState(false);
    const [mfaEnabled, setMfaEnabled] = useState(true);
    const [isScanning, setIsScanning] = useState(false);

    const handleRunScan = () => {
        setIsScanning(true);
        setTimeout(() => setIsScanning(false), 2000);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
        >
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Security & Governance</h1>
                    <p className="text-slate-400">Manage enterprise security settings, identity, and compliance.</p>
                </div>
                <Button
                    variant="outline"
                    onClick={handleRunScan}
                    disabled={isScanning}
                >
                    <RefreshCw className={`w-4 h-4 mr-2 ${isScanning ? 'animate-spin' : ''}`} />
                    {isScanning ? 'Scanning...' : 'Run Security Scan'}
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Security Score */}
                <Card variant="gradient" className="col-span-1 lg:col-span-3 border-teal-500/30">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-xl font-bold text-white mb-2">Security Score</h2>
                            <p className="text-slate-300">Your organization's security posture is strong.</p>
                        </div>
                        <div className="text-4xl font-bold text-teal-400">92/100</div>
                    </div>
                    <div className="mt-6 flex gap-4">
                        <div className={`flex items-center gap-2 text-sm transition-colors ${ssoEnabled ? 'text-slate-300' : 'text-slate-500'}`}>
                            <CheckCircle className={`w-4 h-4 ${ssoEnabled ? 'text-teal-400' : 'text-slate-600'}`} /> SSO Configured
                        </div>
                        <div className={`flex items-center gap-2 text-sm transition-colors ${mfaEnabled ? 'text-slate-300' : 'text-slate-500'}`}>
                            <CheckCircle className={`w-4 h-4 ${mfaEnabled ? 'text-teal-400' : 'text-slate-600'}`} /> MFA Enforced
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-300">
                            <CheckCircle className="w-4 h-4 text-teal-400" /> Audit Logging Active
                        </div>
                    </div>
                </Card>

                {/* Identity & Access */}
                <div className="col-span-1 lg:col-span-2 space-y-6">
                    <Card variant="glass">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <Users className="w-5 h-5 text-blue-400" />
                                Identity Management (SSO)
                            </h3>
                            <div className="flex items-center gap-3">
                                <span className={`text-sm ${ssoEnabled ? 'text-white' : 'text-slate-500'}`}>
                                    {ssoEnabled ? 'Active' : 'Disabled'}
                                </span>
                                <button
                                    onClick={() => setSsoEnabled(!ssoEnabled)}
                                    className={`w-12 h-6 rounded-full p-1 transition-colors ${ssoEnabled ? 'bg-teal-600' : 'bg-slate-700'}`}
                                >
                                    <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${ssoEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
                                </button>
                            </div>
                        </div>
                        <p className="text-sm text-slate-400 mb-6">
                            Connect your identity provider (IDP) via SAML or OIDC for single sign-on.
                        </p>
                        <div className={`space-y-4 transition-opacity duration-300 ${ssoEnabled ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
                            <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded bg-white flex items-center justify-center">
                                        <span className="font-bold text-slate-900">G</span>
                                    </div>
                                    <div>
                                        <div className="text-white font-medium">Google Workspace</div>
                                        <div className="text-xs text-slate-500">OIDC / SAML</div>
                                    </div>
                                </div>
                                <Button variant="secondary" size="sm">Configure</Button>
                            </div>
                            <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded bg-[#0078d4] flex items-center justify-center">
                                        <span className="font-bold text-white">Az</span>
                                    </div>
                                    <div>
                                        <div className="text-white font-medium">Microsoft Azure AD</div>
                                        <div className="text-xs text-slate-500">OIDC / SAML</div>
                                    </div>
                                </div>
                                <Button variant="secondary" size="sm">Configure</Button>
                            </div>
                            <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded bg-[#4A154B] flex items-center justify-center">
                                        <span className="font-bold text-white">Ok</span>
                                    </div>
                                    <div>
                                        <div className="text-white font-medium">Okta</div>
                                        <div className="text-xs text-slate-500">SAML 2.0</div>
                                    </div>
                                </div>
                                <Button variant="secondary" size="sm">Configure</Button>
                            </div>
                        </div>
                    </Card>

                    <Card variant="glass">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <FileText className="w-5 h-5 text-purple-400" />
                                Audit Logs
                            </h3>
                            <Button variant="ghost" size="sm">View All</Button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-slate-400">
                                <thead className="bg-slate-800/50 text-slate-200 uppercase text-xs">
                                    <tr>
                                        <th className="px-4 py-3">Action</th>
                                        <th className="px-4 py-3">User</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3 text-right">Time</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800">
                                    {auditLogs.map((log) => (
                                        <tr key={log.id}>
                                            <td className="px-4 py-3 text-white font-medium">{log.action}</td>
                                            <td className="px-4 py-3">{log.user}</td>
                                            <td className="px-4 py-3">
                                                <Badge
                                                    variant={log.status === 'Success' ? 'success' : 'error'}
                                                    size="sm"
                                                >
                                                    {log.status}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3 text-right">{log.time}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </div>

                {/* Configurations */}
                <div className="col-span-1 space-y-6">
                    <Card variant="glass">
                        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                            <Lock className="w-5 h-5 text-red-400" />
                            Authentication Policies
                        </h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-slate-300 text-sm">Enforce MFA</span>
                                <button
                                    onClick={() => setMfaEnabled(!mfaEnabled)}
                                    className={`w-10 h-6 rounded-full relative transition-colors ${mfaEnabled ? 'bg-teal-600' : 'bg-slate-700'}`}
                                >
                                    <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${mfaEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
                                </button>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-slate-300 text-sm">Password Complexity</span>
                                <Badge variant="default" size="sm">High</Badge>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-slate-300 text-sm">Session Timeout</span>
                                <span className="text-white text-sm">30 mins</span>
                            </div>
                        </div>
                    </Card>

                    <Card variant="glass">
                        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                            <Globe className="w-5 h-5 text-orange-400" />
                            Data Residency
                        </h3>
                        <p className="text-xs text-slate-400 mb-4">
                            Control where your AI data is processed and stored.
                        </p>
                        <div className="space-y-3">
                            <div className="p-3 border border-teal-500/50 bg-teal-500/10 rounded-lg">
                                <div className="text-white text-sm font-semibold">North America (US-East)</div>
                                <div className="text-teal-400 text-xs">Primary Region</div>
                            </div>
                            <div className="p-3 border border-slate-700 bg-slate-800/50 rounded-lg opacity-50">
                                <div className="text-white text-sm font-semibold">Europe (EU-Central)</div>
                                <div className="text-slate-500 text-xs">Secondary Region</div>
                            </div>
                        </div>
                    </Card>

                    <Card variant="glass">
                        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                            <Shield className="w-5 h-5 text-green-400" />
                            Compliance
                        </h3>
                        <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm text-slate-300">
                                <CheckCircle className="w-4 h-4 text-teal-400" /> SOC2 Type II
                            </div>
                            <div className="flex items-center gap-2 text-sm text-slate-300">
                                <CheckCircle className="w-4 h-4 text-teal-400" /> HIPAA Ready
                            </div>
                            <div className="flex items-center gap-2 text-sm text-slate-300">
                                <CheckCircle className="w-4 h-4 text-teal-400" /> GDPR Compliant
                            </div>
                        </div>
                        <Button variant="outline" size="sm" className="w-full mt-4">Download Reports</Button>
                    </Card>
                </div>
            </div>
        </motion.div>
    );
}
